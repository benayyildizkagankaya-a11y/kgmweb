const express = require('express');
const db = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Tüm varlıkları getir
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { asset_type, status, il, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = [];
    let queryParams = [];
    let paramIndex = 1;

    if (asset_type) {
      whereConditions.push(`asset_type = $${paramIndex++}`);
      queryParams.push(asset_type);
    }

    if (status) {
      whereConditions.push(`status = $${paramIndex++}`);
      queryParams.push(status);
    }

    if (il) {
      whereConditions.push(`il = $${paramIndex++}`);
      queryParams.push(il);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const result = await db.query(`
      SELECT * FROM assets
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramIndex++} OFFSET $${paramIndex++}
    `, [...queryParams, limit, offset]);

    res.json({ assets: result.rows });

  } catch (error) {
    console.error('Varlık listesi hatası:', error);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

// Yeni varlık ekle
router.post('/', 
  authenticateToken, 
  requireRole(['yonetici', 'admin']),
  async (req, res) => {
    try {
      const {
        name,
        asset_type,
        il,
        ilce,
        mahalle,
        latitude,
        longitude,
        technical_specs,
        next_maintenance_date
      } = req.body;

      const result = await db.query(`
        INSERT INTO assets (
          name, asset_type, il, ilce, mahalle, latitude, longitude,
          technical_specs, next_maintenance_date
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
      `, [
        name, asset_type, il, ilce, mahalle, 
        latitude || null, longitude || null,
        technical_specs || null, next_maintenance_date || null
      ]);

      res.status(201).json({
        message: 'Varlık başarıyla eklendi',
        asset: result.rows[0]
      });

    } catch (error) {
      console.error('Varlık ekleme hatası:', error);
      res.status(500).json({ error: 'Sunucu hatası' });
    }
  }
);

// Varlık güncelle
router.put('/:id', 
  authenticateToken, 
  requireRole(['yonetici', 'admin']),
  async (req, res) => {
    try {
      const { id } = req.params;
      const {
        name,
        status,
        technical_specs,
        last_maintenance_date,
        next_maintenance_date
      } = req.body;

      const result = await db.query(`
        UPDATE assets 
        SET 
          name = COALESCE($1, name),
          status = COALESCE($2, status),
          technical_specs = COALESCE($3, technical_specs),
          last_maintenance_date = COALESCE($4, last_maintenance_date),
          next_maintenance_date = COALESCE($5, next_maintenance_date),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $6
        RETURNING *
      `, [name, status, technical_specs, last_maintenance_date, next_maintenance_date, id]);

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Varlık bulunamadı' });
      }

      res.json({
        message: 'Varlık güncellendi',
        asset: result.rows[0]
      });

    } catch (error) {
      console.error('Varlık güncelleme hatası:', error);
      res.status(500).json({ error: 'Sunucu hatası' });
    }
  }
);

// Varlık detayı
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      'SELECT * FROM assets WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Varlık bulunamadı' });
    }

    res.json({ asset: result.rows[0] });

  } catch (error) {
    console.error('Varlık detay hatası:', error);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

// Bakım geçmişi ekle
router.post('/:id/maintenance', 
  authenticateToken, 
  requireRole(['ekip_lideri', 'yonetici', 'admin']),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { maintenance_type, description, cost, performed_by } = req.body;

      // Varlığın var olduğunu kontrol et
      const assetCheck = await db.query(
        'SELECT id FROM assets WHERE id = $1',
        [id]
      );

      if (assetCheck.rows.length === 0) {
        return res.status(404).json({ error: 'Varlık bulunamadı' });
      }

      // Mevcut bakım geçmişini al
      const currentAsset = await db.query(
        'SELECT maintenance_history FROM assets WHERE id = $1',
        [id]
      );

      let maintenanceHistory = currentAsset.rows[0].maintenance_history || [];
      
      // Yeni bakım kaydı ekle
      const newMaintenance = {
        id: Date.now(),
        type: maintenance_type,
        description,
        cost: cost || null,
        performed_by,
        performed_at: new Date().toISOString(),
        performed_by_user: req.user.full_name
      };

      maintenanceHistory.push(newMaintenance);

      // Varlığı güncelle
      await db.query(`
        UPDATE assets 
        SET 
          maintenance_history = $1,
          last_maintenance_date = CURRENT_DATE,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
      `, [JSON.stringify(maintenanceHistory), id]);

      res.json({
        message: 'Bakım geçmişi eklendi',
        maintenance: newMaintenance
      });

    } catch (error) {
      console.error('Bakım geçmişi ekleme hatası:', error);
      res.status(500).json({ error: 'Sunucu hatası' });
    }
  }
);

module.exports = router;
