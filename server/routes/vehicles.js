const express = require('express');
const db = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Tüm araçları getir
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { vehicle_type, is_available, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = [];
    let queryParams = [];
    let paramIndex = 1;

    if (vehicle_type) {
      whereConditions.push(`vehicle_type = $${paramIndex++}`);
      queryParams.push(vehicle_type);
    }

    if (is_available !== undefined) {
      whereConditions.push(`is_available = $${paramIndex++}`);
      queryParams.push(is_available === 'true');
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const result = await db.query(`
      SELECT * FROM vehicles
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramIndex++} OFFSET $${paramIndex++}
    `, [...queryParams, limit, offset]);

    res.json({ vehicles: result.rows });

  } catch (error) {
    console.error('Araç listesi hatası:', error);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

// Yeni araç ekle
router.post('/', 
  authenticateToken, 
  requireRole(['yonetici', 'admin']),
  async (req, res) => {
    try {
      const {
        plate_number,
        vehicle_type,
        model,
        year,
        capacity
      } = req.body;

      // Plaka numarası kontrolü
      const existingVehicle = await db.query(
        'SELECT id FROM vehicles WHERE plate_number = $1',
        [plate_number]
      );

      if (existingVehicle.rows.length > 0) {
        return res.status(400).json({ error: 'Bu plaka numarası zaten kayıtlı' });
      }

      const result = await db.query(`
        INSERT INTO vehicles (plate_number, vehicle_type, model, year, capacity)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `, [plate_number, vehicle_type, model, year, capacity]);

      res.status(201).json({
        message: 'Araç başarıyla eklendi',
        vehicle: result.rows[0]
      });

    } catch (error) {
      console.error('Araç ekleme hatası:', error);
      res.status(500).json({ error: 'Sunucu hatası' });
    }
  }
);

// Araç konumunu güncelle
router.put('/:id/location', 
  authenticateToken, 
  requireRole(['ekip_lideri', 'yonetici', 'admin']),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { latitude, longitude } = req.body;

      if (!latitude || !longitude) {
        return res.status(400).json({ error: 'Enlem ve boylam gerekli' });
      }

      const result = await db.query(`
        UPDATE vehicles 
        SET 
          current_location_lat = $1,
          current_location_lng = $2,
          last_location_update = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $3
        RETURNING *
      `, [latitude, longitude, id]);

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Araç bulunamadı' });
      }

      // Socket.IO ile gerçek zamanlı konum güncellemesi
      const io = req.app.get('io');
      io.emit('vehicle-location-updated', {
        vehicle_id: id,
        latitude,
        longitude,
        updated_at: new Date().toISOString()
      });

      res.json({
        message: 'Araç konumu güncellendi',
        vehicle: result.rows[0]
      });

    } catch (error) {
      console.error('Araç konum güncelleme hatası:', error);
      res.status(500).json({ error: 'Sunucu hatası' });
    }
  }
);

// Araç durumunu güncelle
router.put('/:id/status', 
  authenticateToken, 
  requireRole(['ekip_lideri', 'yonetici', 'admin']),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { is_available } = req.body;

      const result = await db.query(`
        UPDATE vehicles 
        SET 
          is_available = $1,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
      `, [is_available, id]);

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Araç bulunamadı' });
      }

      res.json({
        message: 'Araç durumu güncellendi',
        vehicle: result.rows[0]
      });

    } catch (error) {
      console.error('Araç durum güncelleme hatası:', error);
      res.status(500).json({ error: 'Sunucu hatası' });
    }
  }
);

// Araç detayı
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(`
      SELECT v.*, t.name as team_name
      FROM vehicles v
      LEFT JOIN teams t ON v.assigned_team_id = t.id
      WHERE v.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Araç bulunamadı' });
    }

    res.json({ vehicle: result.rows[0] });

  } catch (error) {
    console.error('Araç detay hatası:', error);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

// Aktif araçları harita için getir
router.get('/map/active', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        id,
        plate_number,
        vehicle_type,
        current_location_lat,
        current_location_lng,
        last_location_update,
        is_available
      FROM vehicles
      WHERE current_location_lat IS NOT NULL 
        AND current_location_lng IS NOT NULL
        AND is_available = true
    `);

    res.json({ vehicles: result.rows });

  } catch (error) {
    console.error('Harita araçları hatası:', error);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

module.exports = router;
