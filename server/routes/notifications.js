const express = require('express');
const db = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { upload, handleUploadError } = require('../middleware/upload');
const { notificationValidationRules, validate } = require('../utils/validation');

const router = express.Router();

// Tüm bildirimleri getir
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { status, hazard_type, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = [];
    let queryParams = [];
    let paramIndex = 1;

    if (status) {
      whereConditions.push(`n.status = $${paramIndex++}`);
      queryParams.push(status);
    }

    if (hazard_type) {
      whereConditions.push(`n.hazard_type = $${paramIndex++}`);
      queryParams.push(hazard_type);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const result = await db.query(`
      SELECT n.*, u.full_name as user_name
      FROM notifications n
      LEFT JOIN users u ON n.user_id = u.id
      ${whereClause}
      ORDER BY n.created_at DESC
      LIMIT $${paramIndex++} OFFSET $${paramIndex++}
    `, [...queryParams, limit, offset]);

    res.json({ notifications: result.rows });

  } catch (error) {
    console.error('Bildirim listesi hatası:', error);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

// Tek bildirim getir
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(`
      SELECT 
        n.*,
        u.full_name as user_name,
        u.username as user_username,
        u.phone as user_phone
      FROM notifications n
      LEFT JOIN users u ON n.user_id = u.id
      WHERE n.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Bildirim bulunamadı' });
    }

    res.json({ notification: result.rows[0] });

  } catch (error) {
    console.error('Bildirim getirme hatası:', error);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

// Yeni bildirim oluştur
router.post('/', 
  authenticateToken, 
  upload.single('photo'), 
  handleUploadError,
  notificationValidationRules, 
  validate, 
  async (req, res) => {
    try {
      const {
        title,
        description,
        hazard_type,
        severity,
        il,
        ilce,
        mahalle,
        latitude,
        longitude
      } = req.body;

      let photoUrl = null;
      if (req.file) {
        photoUrl = `/uploads/${req.file.filename}`;
      }

      const result = await db.query(`
        INSERT INTO notifications (
          user_id, title, description, hazard_type, severity,
          il, ilce, mahalle, latitude, longitude, photo_url
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *
      `, [
        req.user.id, title, description, hazard_type, severity,
        il, ilce, mahalle, latitude || null, longitude || null, photoUrl
      ]);

      const notification = result.rows[0];

      // Socket.IO bildirimi
      const io = req.app.get('io');
      io.emit('new-notification', { notification });

      res.status(201).json({
        message: 'Bildirim başarıyla oluşturuldu',
        notification
      });

    } catch (error) {
      console.error('Bildirim oluşturma hatası:', error);
      res.status(500).json({ error: 'Sunucu hatası' });
    }
  }
);

// Bildirim durumunu güncelle
router.put('/:id/status', 
  authenticateToken, 
  requireRole(['ekip_lideri', 'yonetici', 'admin']), 
  async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const result = await db.query(`
        UPDATE notifications 
        SET status = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
      `, [status, id]);

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Bildirim bulunamadı' });
      }

      res.json({
        message: 'Bildirim durumu güncellendi',
        notification: result.rows[0]
      });

    } catch (error) {
      console.error('Bildirim güncelleme hatası:', error);
      res.status(500).json({ error: 'Sunucu hatası' });
    }
  }
);

// Bildirim istatistikleri
router.get('/stats/overview', authenticateToken, async (req, res) => {
  try {
    const { il, ilce } = req.query;

    let whereClause = '';
    let queryParams = [];
    let paramIndex = 1;

    if (il) {
      whereClause = `WHERE il = $${paramIndex++}`;
      queryParams.push(il);
    }

    if (ilce) {
      whereClause = whereClause ? `${whereClause} AND ilce = $${paramIndex++}` : `WHERE ilce = $${paramIndex++}`;
      queryParams.push(ilce);
    }

    // Genel istatistikler
    const statsQuery = `
      SELECT 
        COUNT(*) as total_notifications,
        COUNT(CASE WHEN status = 'beklemede' THEN 1 END) as pending,
        COUNT(CASE WHEN status = 'inceleniyor' THEN 1 END) as reviewing,
        COUNT(CASE WHEN status = 'gorev_atandi' THEN 1 END) as assigned,
        COUNT(CASE WHEN status = 'tamamlandi' THEN 1 END) as completed,
        COUNT(CASE WHEN severity = 'kritik' THEN 1 END) as critical,
        COUNT(CASE WHEN severity = 'yuksek' THEN 1 END) as high,
        COUNT(CASE WHEN severity = 'orta' THEN 1 END) as medium,
        COUNT(CASE WHEN severity = 'dusuk' THEN 1 END) as low
      FROM notifications
      ${whereClause}
    `;

    const statsResult = await db.query(statsQuery, queryParams);

    // Tehlike türü dağılımı
    const hazardStatsQuery = `
      SELECT 
        hazard_type,
        COUNT(*) as count
      FROM notifications
      ${whereClause}
      GROUP BY hazard_type
      ORDER BY count DESC
    `;

    const hazardStatsResult = await db.query(hazardStatsQuery, queryParams);

    // Son 7 günlük bildirim sayısı
    const weeklyStatsQuery = `
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as count
      FROM notifications
      ${whereClause}
      AND created_at >= CURRENT_DATE - INTERVAL '7 days'
      GROUP BY DATE(created_at)
      ORDER BY date
    `;

    const weeklyStatsResult = await db.query(weeklyStatsQuery, queryParams);

    res.json({
      overview: statsResult.rows[0],
      hazard_distribution: hazardStatsResult.rows,
      weekly_trend: weeklyStatsResult.rows
    });

  } catch (error) {
    console.error('İstatistik hatası:', error);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

// Kullanıcının kendi bildirimlerini getir
router.get('/my/notifications', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    // Toplam sayı
    const countResult = await db.query(
      'SELECT COUNT(*) as total FROM notifications WHERE user_id = $1',
      [req.user.id]
    );
    const total = parseInt(countResult.rows[0].total);

    // Bildirimler
    const result = await db.query(`
      SELECT * FROM notifications 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2 OFFSET $3
    `, [req.user.id, limit, offset]);

    res.json({
      notifications: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Kullanıcı bildirimleri hatası:', error);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

module.exports = router;
