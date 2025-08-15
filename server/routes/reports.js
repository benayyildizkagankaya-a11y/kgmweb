const express = require('express');
const db = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Genel istatistik raporu
router.get('/overview', 
  authenticateToken, 
  requireRole(['yonetici', 'admin']),
  async (req, res) => {
    try {
      const { start_date, end_date, il } = req.query;

      let whereConditions = [];
      let queryParams = [];
      let paramIndex = 1;

      if (start_date) {
        whereConditions.push(`created_at >= $${paramIndex++}`);
        queryParams.push(start_date);
      }

      if (end_date) {
        whereConditions.push(`created_at <= $${paramIndex++}`);
        queryParams.push(end_date + ' 23:59:59');
      }

      if (il) {
        whereConditions.push(`il = $${paramIndex++}`);
        queryParams.push(il);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Bildirim istatistikleri
      const notificationStats = await db.query(`
        SELECT 
          COUNT(*) as total_notifications,
          COUNT(CASE WHEN status = 'beklemede' THEN 1 END) as pending,
          COUNT(CASE WHEN status = 'tamamlandi' THEN 1 END) as completed
        FROM notifications
        ${whereClause}
      `, queryParams);

      // Görev istatistikleri
      const taskStats = await db.query(`
        SELECT 
          COUNT(*) as total_tasks,
          COUNT(CASE WHEN status = 'tamamlandi' THEN 1 END) as completed_tasks
        FROM tasks
        ${whereClause}
      `, queryParams);

      res.json({
        notification_stats: notificationStats.rows[0],
        task_stats: taskStats.rows[0]
      });

    } catch (error) {
      console.error('Genel rapor hatası:', error);
      res.status(500).json({ error: 'Sunucu hatası' });
    }
  }
);

// Risk haritası verileri
router.get('/risk-map', 
  authenticateToken, 
  async (req, res) => {
    try {
      const { il, ilce } = req.query;

      let whereConditions = [];
      let queryParams = [];
      let paramIndex = 1;

      if (il) {
        whereConditions.push(`il = $${paramIndex++}`);
        queryParams.push(il);
      }

      if (ilce) {
        whereConditions.push(`ilce = $${paramIndex++}`);
        queryParams.push(ilce);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Riskli bölgeler
      const riskAreas = await db.query(`
        SELECT 
          il,
          ilce,
          mahalle,
          latitude,
          longitude,
          COUNT(*) as notification_count
        FROM notifications
        ${whereClause}
        AND latitude IS NOT NULL 
        AND longitude IS NOT NULL
        GROUP BY il, ilce, mahalle, latitude, longitude
        HAVING COUNT(*) >= 3
        ORDER BY notification_count DESC
      `, queryParams);

      res.json({
        risk_areas: riskAreas.rows
      });

    } catch (error) {
      console.error('Risk haritası hatası:', error);
      res.status(500).json({ error: 'Sunucu hatası' });
    }
  }
);

module.exports = router;
