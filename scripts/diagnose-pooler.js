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

async function canConnect(connectionString) {
  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 2500,
  });
  try {
    const client = await pool.connect();
    await client.query('select 1');
    client.release();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      code: err?.code,
      message: err?.message || String(err),
    };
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
  const user = u.username;
  const pass = u.password;
  const db = (u.pathname || '/postgres').replace('/', '') || 'postgres';

  console.log('Current host:', u.host);
  console.log('Current user:', user);
  console.log('Current db:', db);

  const regions = [
    'us-east-1',
    'us-west-1',
    'us-west-2',
    'eu-west-1',
    'eu-west-2',
    'eu-central-1',
    'eu-north-1',
    'ap-southeast-1',
    'ap-southeast-2',
    'ap-northeast-1',
    'ap-northeast-2',
    'ap-south-1',
    'sa-east-1',
  ];

  const hosts = [...new Set(regions.map((r) => `aws-0-${r}.pooler.supabase.com`))];

  for (const host of hosts) {
    const cs = `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}:6543/${db}`;
    const result = await canConnect(cs);
    if (result.ok) {
      console.log('SUCCESS:', host);
      process.exit(0);
    }
    console.log('FAIL:', host, 'code=', result.code, 'msg=', result.message);
    if (String(result.message).toLowerCase().includes('password authentication failed')) {
      console.log('This host looks correct (tenant found) but password is wrong:', host);
      process.exit(3);
    }
  }

  process.exit(2);
}

main();

