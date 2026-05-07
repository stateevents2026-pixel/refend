import { NextRequest, NextResponse } from 'next/server';
import { sendNotificationEmail } from '@/lib/mail';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
    const userAgent = req.headers.get('user-agent') || '';
    
    // Attempt to get referral info or other metadata if provided
    const body = await req.json().catch(() => ({}));
    const { page = 'Homepage' } = body;

    await sendNotificationEmail({
      subject: `🚀 New Visit: ${page}`,
      title: 'A user just landed on the site',
      body: `Someone just opened the ${page}. This could be a potential conversion or high-interest activity.`,
      details: {
        'Page': page,
        'IP Address': ip,
        'User Agent': userAgent,
        'Timestamp': new Date().toLocaleString(),
      }
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Visit notification error:', err);
    return NextResponse.json({ error: 'Failed to send notification' }, { status: 500 });
  }
}
