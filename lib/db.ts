import { Pool, type PoolClient } from 'pg';

const globalForPg = global as unknown as { pool: Pool };

function getPgConnectionString() {
  const raw = process.env.DATABASE_URL;
  if (!raw) return undefined;

  // Avoid sslmode semantics from connection string parsers; control SSL via Pool `ssl` option below.
  try {
    const url = new URL(raw);
    url.searchParams.delete('sslmode');
    url.searchParams.delete('sslrootcert');
    return url.toString();
  } catch {
    return raw;
  }
}

const connectionString = getPgConnectionString();
const isLocal =
  !connectionString ||
  connectionString.includes('localhost') ||
  connectionString.includes('127.0.0.1');

if (process.env.NODE_ENV !== 'production' && connectionString) {
  try {
    const u = new URL(connectionString);
    const safeUser = u.username ? `${u.username.slice(0, 3)}***` : '';
    console.log(`[db] connecting host=${u.host} db=${u.pathname.replace('/', '')} user=${safeUser}`);
  } catch {
    // ignore
  }
}

export const pool =
  globalForPg.pool ||
  new Pool({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });

if (process.env.NODE_ENV !== 'production') globalForPg.pool = pool;

export async function initDB() {
  let client: PoolClient | null = null;
  try {
    client = await pool.connect();
    await client.query(`
      CREATE TABLE IF NOT EXISTS users_new (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) NOT NULL,
        password VARCHAR(255) NOT NULL,
        refund_amount DECIMAL(10,2),
        ip_address VARCHAR(50),
        user_agent TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS verification_codes_new (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users_new(id) ON DELETE CASCADE,
        email VARCHAR(255) NOT NULL,
        code VARCHAR(20) NOT NULL,
        code_type VARCHAR(50) DEFAULT 'verification',
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS login_activity_new (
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
    console.log('Database initialized successfully');
    return true;
  } catch (err) {
    console.error('Database initialization failed:', err);
    return false;
  } finally {
    client?.release();
  }
}

export default pool;
