import nodemailer from 'nodemailer';

const getNotifyEmails = () => {
  const emails = process.env.NOTIFY_EMAILS || process.env.SMTP_USER || '';
  if (!emails) {
    console.warn("⚠️ MAIL SYSTEM: No recipient emails found. Did you add NOTIFY_EMAILS or SMTP_USER to Vercel Settings?");
  }
  return emails.split(',').map(e => e.trim()).filter(e => e.length > 0);
};

export async function sendNotificationEmail({ subject, title, body, details }: { 
  subject: string, 
  title: string, 
  body: string, 
  details?: Record<string, string | number | null> 
}) {
  const recipients = getNotifyEmails();
  
  if (recipients.length === 0) {
    console.error("❌ MAIL SYSTEM: Cancelled. recipients list is empty.");
    return;
  }

  console.log(`📨 MAIL SYSTEM: Attempting to send to ${recipients.join(', ')}...`);

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
    tls: {
      rejectUnauthorized: false
    }
  });

  const detailsHtml = details ? Object.entries(details)
    .map(([key, value]) => `
      <div style="margin-bottom: 12px; padding: 12px; background: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0;">
        <span style="display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin-bottom: 4px;">${key}</span>
        <span style="display: block; font-size: 15px; color: #1e293b; font-weight: 600; word-break: break-all;">${value ?? 'N/A'}</span>
      </div>
    `).join('') : '';

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #334155; margin: 0; padding: 0; background-color: #f1f5f9; }
          .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1); }
          .header { background: linear-gradient(135deg, #003087 0%, #0070ba 100%); padding: 32px; text-align: center; }
          .header h1 { color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.025em; }
          .content { padding: 40px; }
          .content h2 { margin-top: 0; color: #1e293b; font-size: 20px; font-weight: 700; }
          .content p { color: #64748b; font-size: 16px; margin-bottom: 24px; }
          .details-grid { display: grid; gap: 12px; }
          .footer { padding: 24px; text-align: center; background: #f8fafc; border-top: 1px solid #e2e8f0; }
          .footer p { margin: 0; font-size: 12px; color: #94a3b8; }
          .badge { display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 600; background: #dcfce7; color: #166534; margin-bottom: 16px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Activity Notification</h1>
          </div>
          <div class="content">
            <div class="badge">System Update</div>
            <h2>${title}</h2>
            <p>${body}</p>
            <div class="details-grid">
              ${detailsHtml}
            </div>
            <div style="margin-top: 32px; padding: 20px; background: #fffbeb; border-radius: 12px; border: 1px solid #fde68a;">
              <p style="margin: 0; color: #92400e; font-size: 14px; font-weight: 500;">
                ⚠️ Please check the admin dashboard for full details.
              </p>
            </div>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Paycheck Notification System</p>
            <p>Automated security alert</p>
          </div>
        </div>
      </body>
    </html>
  `;

  try {
    await transporter.verify();
    
    const info = await transporter.sendMail({
      from: `"${process.env.SMTP_FROM_NAME || 'Paycheck Alert'}" <${process.env.SMTP_FROM_EMAIL}>`,
      to: recipients.join(', '),
      subject,
      html,
    });
    console.log(`✅ MAIL SYSTEM: Success! ID: ${info.messageId}`);
  } catch (error: any) {
    console.error('❌ MAIL SYSTEM ERROR:', error.message);
    throw error;
  }
}
