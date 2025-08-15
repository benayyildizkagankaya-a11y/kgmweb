const db = require('../config/database');

const createTables = async () => {
  try {
    console.log('🔄 Veritabanı tabloları oluşturuluyor...');

    // Users tablosu
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('vatandas', 'ekip_lideri', 'yonetici', 'admin')),
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Locations tablosu (il, ilçe, mahalle bilgileri)
    await db.query(`
      CREATE TABLE IF NOT EXISTS locations (
        id SERIAL PRIMARY KEY,
        il VARCHAR(50) NOT NULL,
        ilce VARCHAR(50) NOT NULL,
        mahalle VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Notifications tablosu (vatandaş bildirimleri)
    await db.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        title VARCHAR(200) NOT NULL,
        description TEXT,
        hazard_type VARCHAR(50) NOT NULL CHECK (hazard_type IN ('cukur', 'trafik_kazasi', 'yol_kapanmasi', 'kopru_hasari', 'diger')),
        severity VARCHAR(20) NOT NULL CHECK (severity IN ('dusuk', 'orta', 'yuksek', 'kritik')),
        il VARCHAR(50) NOT NULL,
        ilce VARCHAR(50) NOT NULL,
        mahalle VARCHAR(100) NOT NULL,
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        photo_url VARCHAR(500),
        status VARCHAR(20) DEFAULT 'beklemede' CHECK (status IN ('beklemede', 'inceleniyor', 'gorev_atandi', 'tamamlandi')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Tasks tablosu (bakım görevleri)
    await db.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        notification_id INTEGER REFERENCES notifications(id),
        assigned_to INTEGER REFERENCES users(id),
        assigned_by INTEGER REFERENCES users(id),
        title VARCHAR(200) NOT NULL,
        description TEXT,
        priority VARCHAR(20) NOT NULL CHECK (priority IN ('dusuk', 'orta', 'yuksek', 'acil')),
        status VARCHAR(20) DEFAULT 'beklemede' CHECK (status IN ('beklemede', 'devam_ediyor', 'tamamlandi', 'iptal')),
        estimated_duration INTEGER, -- saat cinsinden
        actual_duration INTEGER, -- saat cinsinden
        start_date TIMESTAMP,
        end_date TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Assets tablosu (altyapı varlıkları)
    await db.query(`
      CREATE TABLE IF NOT EXISTS assets (
        id SERIAL PRIMARY KEY,
        name VARCHAR(200) NOT NULL,
        asset_type VARCHAR(50) NOT NULL CHECK (asset_type IN ('yol', 'kopru', 'tunel', 'trafik_isigi', 'diger')),
        il VARCHAR(50) NOT NULL,
        ilce VARCHAR(50) NOT NULL,
        mahalle VARCHAR(100) NOT NULL,
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        technical_specs JSONB,
        maintenance_history JSONB,
        last_maintenance_date DATE,
        next_maintenance_date DATE,
        status VARCHAR(20) DEFAULT 'aktif' CHECK (status IN ('aktif', 'bakimda', 'kapali', 'yikik')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Vehicles tablosu (bakım araçları)
    await db.query(`
      CREATE TABLE IF NOT EXISTS vehicles (
        id SERIAL PRIMARY KEY,
        plate_number VARCHAR(20) UNIQUE NOT NULL,
        vehicle_type VARCHAR(50) NOT NULL,
        model VARCHAR(100),
        year INTEGER,
        capacity INTEGER,
        current_location_lat DECIMAL(10, 8),
        current_location_lng DECIMAL(11, 8),
        last_location_update TIMESTAMP,
        is_available BOOLEAN DEFAULT true,
        assigned_team_id INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Teams tablosu (bakım ekipleri)
    await db.query(`
      CREATE TABLE IF NOT EXISTS teams (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        leader_id INTEGER REFERENCES users(id),
        vehicle_id INTEGER REFERENCES vehicles(id),
        specialization VARCHAR(100),
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Task Updates tablosu (görev güncellemeleri)
    await db.query(`
      CREATE TABLE IF NOT EXISTS task_updates (
        id SERIAL PRIMARY KEY,
        task_id INTEGER REFERENCES tasks(id),
        user_id INTEGER REFERENCES users(id),
        status VARCHAR(20) NOT NULL,
        notes TEXT,
        photo_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Risk Areas tablosu (riskli bölgeler)
    await db.query(`
      CREATE TABLE IF NOT EXISTS risk_areas (
        id SERIAL PRIMARY KEY,
        name VARCHAR(200) NOT NULL,
        risk_type VARCHAR(50) NOT NULL,
        il VARCHAR(50) NOT NULL,
        ilce VARCHAR(50) NOT NULL,
        mahalle VARCHAR(100) NOT NULL,
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        risk_level VARCHAR(20) NOT NULL CHECK (risk_level IN ('dusuk', 'orta', 'yuksek', 'kritik')),
        description TEXT,
        mitigation_measures TEXT,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Indexes oluştur
    await db.query('CREATE INDEX IF NOT EXISTS idx_notifications_status ON notifications(status)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_notifications_hazard_type ON notifications(hazard_type)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON tasks(assigned_to)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_assets_asset_type ON assets(asset_type)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_vehicles_plate ON vehicles(plate_number)');

    console.log('✅ Veritabanı tabloları başarıyla oluşturuldu!');
  } catch (error) {
    console.error('❌ Migration hatası:', error);
    process.exit(1);
  }
};

// Migration'ı çalıştır
createTables().then(() => {
  console.log('🎉 Migration tamamlandı!');
  process.exit(0);
}).catch((error) => {
  console.error('💥 Migration başarısız:', error);
  process.exit(1);
});
