const { Client } = require('pg');
require('dotenv').config();

const main = async () => {
  const config = {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectionTimeoutMillis: 3000,
  };

  console.log('Trying to connect with config:', {
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    passwordLength: config.password ? String(config.password).length : 0,
  });

  const client = new Client(config);
  try {
    await client.connect();
    const { rows } = await client.query('SELECT current_user, current_database(), inet_server_addr(), inet_server_port();');
    console.log('Connected. Info:', rows[0]);
  } catch (err) {
    console.error('Direct connection failed:', err.message);
  } finally {
    await client.end().catch(() => {});
  }
};

main();


