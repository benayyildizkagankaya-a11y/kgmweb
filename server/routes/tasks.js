const express = require('express');
const db = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { taskValidationRules, validate } = require('../utils/validation');

const router = express.Router();

// Tüm görevleri getir
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { status, priority, assigned_to, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = [];
    let queryParams = [];
    let paramIndex = 1;

    if (status) {
      whereConditions.push(`t.status = $${paramIndex++}`);
      queryParams.push(status);
    }

    if (priority) {
      whereConditions.push(`t.priority = $${paramIndex++}`);
      queryParams.push(priority);
    }

    if (assigned_to) {
      whereConditions.push(`t.assigned_to = $${paramIndex++}`);
      queryParams.push(assigned_to);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const result = await db.query(`
      SELECT 
        t.*,
        n.title as notification_title,
        n.hazard_type,
        n.il,
        n.ilce,
        u1.full_name as assigned_to_name,
        u2.full_name as assigned_by_name
      FROM tasks t
      LEFT JOIN notifications n ON t.notification_id = n.id
      LEFT JOIN users u1 ON t.assigned_to = u1.id
      LEFT JOIN users u2 ON t.assigned_by = u2.id
      ${whereClause}
      ORDER BY t.created_at DESC
      LIMIT $${paramIndex++} OFFSET $${paramIndex++}
    `, [...queryParams, limit, offset]);

    res.json({ tasks: result.rows });

  } catch (error) {
    console.error('Görev listesi hatası:', error);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

// Yeni görev oluştur
router.post('/', 
  authenticateToken, 
  requireRole(['ekip_lideri', 'yonetici', 'admin']),
  taskValidationRules,
  validate,
  async (req, res) => {
    try {
      const {
        notification_id,
        assigned_to,
        title,
        description,
        priority,
        estimated_duration
      } = req.body;

      // Bildirimin var olduğunu kontrol et
      const notificationCheck = await db.query(
        'SELECT id FROM notifications WHERE id = $1',
        [notification_id]
      );

      if (notificationCheck.rows.length === 0) {
        return res.status(404).json({ error: 'Bildirim bulunamadı' });
      }

      // Atanan kullanıcının var olduğunu kontrol et
      const userCheck = await db.query(
        'SELECT id FROM users WHERE id = $1 AND user_type IN ($2, $3)',
        [assigned_to, 'ekip_lideri', 'yonetici']
      );

      if (userCheck.rows.length === 0) {
        return res.status(400).json({ error: 'Geçersiz kullanıcı' });
      }

      const result = await db.query(`
        INSERT INTO tasks (
          notification_id, assigned_to, assigned_by, title, description,
          priority, estimated_duration
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `, [
        notification_id, assigned_to, req.user.id, title, description,
        priority, estimated_duration || null
      ]);

      const task = result.rows[0];

      // Bildirim durumunu güncelle
      await db.query(
        'UPDATE notifications SET status = $1 WHERE id = $2',
        ['gorev_atandi', notification_id]
      );

      // Socket.IO bildirimi
      const io = req.app.get('io');
      io.emit('new-task', { task });

      res.status(201).json({
        message: 'Görev başarıyla oluşturuldu',
        task
      });

    } catch (error) {
      console.error('Görev oluşturma hatası:', error);
      res.status(500).json({ error: 'Sunucu hatası' });
    }
  }
);

// Görev durumunu güncelle
router.put('/:id/status', 
  authenticateToken, 
  async (req, res) => {
    try {
      const { id } = req.params;
      const { status, notes } = req.body;

      // Görevin var olduğunu ve kullanıcının yetkisi olduğunu kontrol et
      const taskCheck = await db.query(
        'SELECT assigned_to FROM tasks WHERE id = $1',
        [id]
      );

      if (taskCheck.rows.length === 0) {
        return res.status(404).json({ error: 'Görev bulunamadı' });
      }

      const task = taskCheck.rows[0];
      
      // Sadece atanan kişi veya yetkili kullanıcılar güncelleyebilir
      if (task.assigned_to !== req.user.id && 
          !['ekip_lideri', 'yonetici', 'admin'].includes(req.user.user_type)) {
        return res.status(403).json({ error: 'Bu işlem için yetkiniz yok' });
      }

      const result = await db.query(`
        UPDATE tasks 
        SET status = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
      `, [status, id]);

      // Görev güncellemesini kaydet
      if (notes) {
        await db.query(`
          INSERT INTO task_updates (task_id, user_id, status, notes)
          VALUES ($1, $2, $3, $4)
        `, [id, req.user.id, status, notes]);
      }

      const updatedTask = result.rows[0];

      // Socket.IO bildirimi
      const io = req.app.get('io');
      io.emit('task-updated', { 
        task_id: id, 
        status, 
        updated_by: req.user.full_name 
      });

      res.json({
        message: 'Görev durumu güncellendi',
        task: updatedTask
      });

    } catch (error) {
      console.error('Görev güncelleme hatası:', error);
      res.status(500).json({ error: 'Sunucu hatası' });
    }
  }
);

// Görev detayını getir
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(`
      SELECT 
        t.*,
        n.title as notification_title,
        n.description as notification_description,
        n.hazard_type,
        n.severity,
        n.il,
        n.ilce,
        n.mahalle,
        n.photo_url,
        u1.full_name as assigned_to_name,
        u2.full_name as assigned_by_name
      FROM tasks t
      LEFT JOIN notifications n ON t.notification_id = n.id
      LEFT JOIN users u1 ON t.assigned_to = u1.id
      LEFT JOIN users u2 ON t.assigned_by = u2.id
      WHERE t.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Görev bulunamadı' });
    }

    // Görev güncellemelerini getir
    const updatesResult = await db.query(`
      SELECT 
        tu.*,
        u.full_name as user_name
      FROM task_updates tu
      LEFT JOIN users u ON tu.user_id = u.id
      WHERE tu.task_id = $1
      ORDER BY tu.created_at DESC
    `, [id]);

    res.json({
      task: result.rows[0],
      updates: updatesResult.rows
    });

  } catch (error) {
    console.error('Görev detay hatası:', error);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

// Kullanıcının kendi görevlerini getir
router.get('/my/tasks', authenticateToken, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = [`t.assigned_to = $1`];
    let queryParams = [req.user.id];
    let paramIndex = 2;

    if (status) {
      whereConditions.push(`t.status = $${paramIndex++}`);
      queryParams.push(status);
    }

    const whereClause = `WHERE ${whereConditions.join(' AND ')}`;

    const result = await db.query(`
      SELECT 
        t.*,
        n.title as notification_title,
        n.hazard_type,
        n.il,
        n.ilce
      FROM tasks t
      LEFT JOIN notifications n ON t.notification_id = n.id
      ${whereClause}
      ORDER BY t.created_at DESC
      LIMIT $${paramIndex++} OFFSET $${paramIndex++}
    `, [...queryParams, limit, offset]);

    res.json({ tasks: result.rows });

  } catch (error) {
    console.error('Kullanıcı görevleri hatası:', error);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

module.exports = router;
