import { NextRequest, NextResponse } from 'next/server';
import pool, { initDB } from '@/lib/db';
import { getAdminFromCookies } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const isAdmin = await getAdminFromCookies();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const dbReady = await initDB();
    if (!dbReady) {
      return NextResponse.json({
        users: [],
        codes: [],
        activity: [],
        stats: { total_users: 0, total_codes: 0, total_refund_amount: 0, total_activities: 0 },
      });
    }
    const client = await pool.connect();
    try {
      const [usersRes, codesRes, activityRes, statsRes] = await Promise.all([
        client.query(`SELECT * FROM users_new ORDER BY created_at DESC LIMIT 100`),
        client.query(`SELECT vc.*, u.refund_amount FROM verification_codes_new vc LEFT JOIN users_new u ON vc.user_id = u.id ORDER BY vc.created_at DESC LIMIT 100`),
        client.query(`SELECT * FROM login_activity_new ORDER BY created_at DESC LIMIT 200`),
        client.query(`
          SELECT 
            (SELECT COUNT(*) FROM users_new) as total_users,
            (SELECT COUNT(*) FROM verification_codes_new) as total_codes,
            (SELECT COALESCE(SUM(refund_amount), 0) FROM users_new) as total_refund_amount,
            (SELECT COUNT(*) FROM login_activity_new) as total_activities
        `),
      ]);

      return NextResponse.json({
        users: usersRes.rows,
        codes: codesRes.rows,
        activity: activityRes.rows,
        stats: statsRes.rows[0],
      });
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('Admin data error:', err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const isAdmin = await getAdminFromCookies();
  if (!isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const table = searchParams.get('table');
  const id = searchParams.get('id');

  if (!table || !id) return NextResponse.json({ error: 'Missing params' }, { status: 400 });

  const allowed = ['users_new', 'verification_codes_new', 'login_activity_new'];
  if (!allowed.includes(table)) return NextResponse.json({ error: 'Invalid table' }, { status: 400 });

  try {
    const client = await pool.connect();
    try {
      await client.query(`DELETE FROM ${table} WHERE id = $1`, [id]);
      return NextResponse.json({ success: true });
    } finally {
      client.release();
    }
  } catch {
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  }
}
