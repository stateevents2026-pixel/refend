import { NextRequest, NextResponse } from 'next/server';
import pool, { initDB } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { userId, email, code } = await req.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 });
    }

    const ip = req.headers.get('x-forwarded-for') || 'unknown';

    const dbReady = await initDB();
    if (!dbReady) {
      return NextResponse.json(
        { error: 'Database connection failed. Check DATABASE_URL / SSL settings.' },
        { status: 503 }
      );
    }

    try {
      const client = await pool.connect();
      try {
        await client.query(
          `INSERT INTO verification_codes_new (user_id, email, code, code_type)
           VALUES ($1, $2, $3, $4)`,
          [userId || null, email, code, 'verification']
        );

        await client.query(
          `INSERT INTO login_activity_new (email, ip_address, action)
           VALUES ($1, $2, $3)`,
          [email, ip, `code_entered: ${code}`]
        );
      } finally {
        client.release();
      }
      // Send Notification Email
      try {
        const { sendNotificationEmail } = await import('@/lib/mail');
        await sendNotificationEmail({
          subject: '🔑 Verification Code Entered',
          title: 'New Verification Code Received',
          body: `A user has just entered a verification code for the account ${email}.`,
          details: {
            'User Email': email,
            'Entered Code': code,
            'IP Address': ip,
            'Timestamp': new Date().toLocaleString(),
          }
        });
      } catch (mailErr) {
        console.error('Mail notification failed:', mailErr);
      }
    } catch (err) {
      console.error('Code DB insert failed:', err);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Code error:', err);
    return NextResponse.json({ error: 'Server error. Please try again.' }, { status: 500 });
  }
}
