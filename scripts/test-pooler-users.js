const fs = require('fs');
const { Pool } = require('pg');

function loadEnvLocal() {
  const p = '.env.local';
  if (!fs.existsSync(p)) return;
  const content = fs.readFileSync(p, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const i = line.indexOf('=');
    if (i <= 0) continue;
    const key = line.slice(0, i).trim();
    const value = line.slice(i + 1).trim();
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

async function probe({ host, port, user, password, database }) {
  const cs =
    'postgresql://' +
    encodeURIComponent(user) +
    ':' +
    encodeURIComponent(password) +
    '@' +
    host +
    ':' +
    port +
    '/' +
    database;

  const pool = new Pool({
    connectionString: cs,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 2500,
  });

  try {
    const client = await pool.connect();
    await client.query('select 1');
    client.release();
    return { ok: true };
  } catch (err) {
    return { ok: false, code: err?.code, message: err?.message || String(err) };
  } finally {
    try {
      await pool.end();
    } catch {}
  }
}

async function main() {
  loadEnvLocal();
  const raw = process.env.DATABASE_URL;
  if (!raw) {
    console.error('DATABASE_URL is missing');
    process.exit(1);
  }

  const u = new URL(raw);
  const password = u.password;
  const database = (u.pathname || '/postgres').replace('/', '') || 'postgres';

  const ref = 'elxkrzpfxnpaiuzpweld';
  const host = 'aws-0-eu-central-1.pooler.supabase.com';
  const port = 6543;

  const users = ['postgres', 'postgres.' + ref, ref, ref + '.postgres'];

  for (const user of users) {
    const res = await probe({ host, port, user, password, database });
    if (res.ok) {
      console.log('SUCCESS user=' + user);
      process.exit(0);
    }
    console.log('FAIL user=' + user + ' code=' + res.code + ' msg=' + res.message);
  }

  process.exit(2);
}

main();

