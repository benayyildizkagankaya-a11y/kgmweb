require('dotenv').config();
const { Pool } = require('pg');

console.log('🔍 Veritabanı bağlantı testi başlatılıyor...');
console.log('📋 Mevcut konfigürasyon:');
console.log(`   Host: ${process.env.DB_HOST}`);
console.log(`   Port: ${process.env.DB_PORT}`);
console.log(`   Database: ${process.env.DB_NAME}`);
console.log(`   User: ${process.env.DB_USER}`);
console.log(`   Password: ${process.env.DB_PASSWORD ? '***' : 'AYARLANMAMIŞ!'}`);

if (!process.env.DB_PASSWORD || process.env.DB_PASSWORD === 'your_postgres_password_here') {
  console.error('❌ HATA: DB_PASSWORD .env dosyasında ayarlanmamış!');
  console.error('   Lütfen server/.env dosyasında DB_PASSWORD değerini gerçek PostgreSQL şifrenizle değiştirin.');
  process.exit(1);
}

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

const testConnection = async () => {
  try {
    console.log('\n🔄 Veritabanına bağlanmaya çalışılıyor...');
    const client = await pool.connect();
    
    console.log('✅ Bağlantı başarılı!');
    
    // Basit sorgu testi
    const result = await client.query('SELECT NOW() as current_time, version() as db_version');
    console.log('📊 Sorgu testi başarılı:');
    console.log(`   Zaman: ${result.rows[0].current_time}`);
    console.log(`   PostgreSQL Sürümü: ${result.rows[0].db_version.split(' ')[0]}`);
    
    client.release();
    await pool.end();
    
    console.log('\n🎉 Veritabanı bağlantısı tamamen başarılı!');
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Veritabanı bağlantı hatası:');
    console.error(`   Hata Kodu: ${error.code}`);
    console.error(`   Hata Mesajı: ${error.message}`);
    
    if (error.code === '28P01') {
      console.error('\n🔑 Şifre hatası çözümleri:');
      console.error('   1. PostgreSQL şifrenizi doğru yazdığınızdan emin olun');
      console.error('   2. pgAdmin\'de şifrenizi test edin');
      console.error('   3. PostgreSQL servisini yeniden başlatın');
      console.error('   4. server/.env dosyasında DB_PASSWORD değerini kontrol edin');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('\n🌐 Bağlantı hatası çözümleri:');
      console.error('   1. PostgreSQL servisinin çalıştığından emin olun');
      console.error('   2. Port 5432\'nin açık olduğunu kontrol edin');
      console.error('   3. Windows Güvenlik Duvarı ayarlarını kontrol edin');
    } else if (error.code === '3D000') {
      console.error('\n🗄️ Veritabanı hatası çözümleri:');
      console.error('   1. kgm_db veritabanının var olduğundan emin olun');
      console.error('   2. pgAdmin\'de veritabanı oluşturun');
      console.error('   3. Veya CREATE DATABASE kgm_db; komutunu çalıştırın');
    }
    
    await pool.end();
    process.exit(1);
  }
};

testConnection();
