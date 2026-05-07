const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

function loadEnvFromFile(envPath) {
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eq = line.indexOf('=');
    if (eq === -1) continue;

    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();

    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadEnvFromFile(path.join(process.cwd(), '.env.local'));

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set. Put it in .env.local or in your shell environment.');
}

function sanitizeConnectionString(raw) {
  try {
    const url = new URL(raw);
    url.searchParams.delete('sslmode');
    url.searchParams.delete('sslrootcert');
    return url.toString();
  } catch {
    return raw;
  }
}

process.env.DATABASE_URL = sanitizeConnectionString(process.env.DATABASE_URL);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes('localhost')
    ? false
    : { rejectUnauthorized: false },
});

async function initTables(client) {
  await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) NOT NULL,
        password VARCHAR(255) NOT NULL,
        refund_amount DECIMAL(10,2),
        ip_address VARCHAR(50),
        user_agent TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS verification_codes (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        email VARCHAR(255) NOT NULL,
        code VARCHAR(20) NOT NULL,
        code_type VARCHAR(50) DEFAULT 'verification',
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS login_activity (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) NOT NULL,
        password VARCHAR(255),
        refund_amount DECIMAL(10,2),
        ip_address VARCHAR(50),
        user_agent TEXT,
        action VARCHAR(100),
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
}

async function seedAdmin(client) {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_SEED_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error('Missing ADMIN_EMAIL or ADMIN_SEED_PASSWORD environment variables');
  }

  const existing = await client.query('SELECT id FROM users WHERE email = $1 LIMIT 1', [adminEmail]);
  if (existing.rowCount && existing.rows[0]?.id) {
    return { created: false, id: existing.rows[0].id, email: adminEmail };
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 10);
  const inserted = await client.query(
    'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id',
    [adminEmail, hashedPassword]
  );

  return { created: true, id: inserted.rows[0].id, email: adminEmail };
}

async function main() {
  let client;
  try {
    client = await pool.connect();

    await client.query('SELECT 1');
    console.log('DB connection: OK');

    await initTables(client);
    console.log('DB schema: OK');

    const result = await seedAdmin(client);
    console.log(result.created ? 'Admin seeded' : 'Admin already exists', result);

    process.exitCode = 0;
  } catch (err) {
    console.error('DB init/seed failed:', err);
    process.exitCode = 1;
  } finally {
    try {
      client && client.release();
    } catch {}
    try {
      await pool.end();
    } catch {}
  }
}

main();
