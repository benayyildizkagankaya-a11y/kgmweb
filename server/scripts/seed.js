require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

const seedDatabase = async () => {
  try {
    console.log('🌱 Veritabanına örnek veriler ekleniyor...');
    
    // Admin kullanıcısı oluştur
    const adminPassword = await bcrypt.hash('admin123', 10);
    await pool.query(`
      INSERT INTO users (username, email, password_hash, full_name, phone, user_type)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (username) DO NOTHING
    `, ['admin', 'admin@kgm.gov.tr', adminPassword, 'Sistem Yöneticisi', '5551234567', 'admin']);

    // Vatandaş kullanıcısı oluştur
    const citizenPassword = await bcrypt.hash('123456', 10);
    await pool.query(`
      INSERT INTO users (username, email, password_hash, full_name, phone, user_type)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (username) DO NOTHING
    `, ['vatandas', 'vatandas@example.com', citizenPassword, 'Ahmet Yılmaz', '5559876543', 'vatandas']);

    // Teknik personel oluştur
    const techPassword = await bcrypt.hash('123456', 10);
    await pool.query(`
      INSERT INTO users (username, email, password_hash, full_name, phone, user_type)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (username) DO NOTHING
    `, ['teknik', 'teknik@kgm.gov.tr', techPassword, 'Mehmet Teknik', '5551112233', 'ekip_lideri']);

    console.log('✅ Örnek veriler başarıyla eklendi!');
    console.log('📋 Kullanıcı bilgileri:');
    console.log('   Admin: admin / admin123');
    console.log('   Vatandaş: vatandas / 123456');
    console.log('   Teknik: teknik / 123456');

  } catch (error) {
    console.error('❌ Seed hatası:', error.message);
  } finally {
    await pool.end();
  }
};

seedDatabase();
