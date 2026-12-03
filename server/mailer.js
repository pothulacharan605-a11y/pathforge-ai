import nodemailer from 'nodemailer';

export function isEmailDeliveryConfigured() {
  return Boolean(
    (process.env.SMTP_USER && process.env.SMTP_PASS) ||
    process.env.RESEND_API_KEY
  );
}

export async function sendVerificationOtpEmail({ toEmail, fullName, code }) {
  const subject = `${code} is your PathForge AI verification code`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#0f172a;color:#f8fafc;border-radius:16px;">
      <h2 style="margin:0 0 8px;color:#38bdf8;">PathForge AI</h2>
      <p style="margin:0 0 16px;color:#cbd5e1;">Hi ${fullName || 'Student'},</p>
      <p style="margin:0 0 16px;color:#cbd5e1;">Use this one-time verification code to verify your email and activate your PathForge AI account:</p>
      <div style="font-size:32px;font-weight:800;letter-spacing:8px;text-align:center;padding:16px;background:#1e293b;border-radius:12px;color:#ffffff;margin-bottom:16px;">
        ${code}
      </div>
      <p style="margin:0;font-size:12px;color:#94a3b8;">This code expires in 10 minutes. If you did not sign up for PathForge AI, you can safely ignore this email.</p>
    </div>
  `;

  if (process.env.RESEND_API_KEY) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || 'PathForge AI <onboarding@resend.dev>',
        to: [toEmail],
        subject,
        html
      })
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Resend email failed: ${errText.slice(0, 160)}`);
    }
    return { delivered: true, provider: 'resend' };
  }

  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 465,
      secure: (Number(process.env.SMTP_PORT) || 465) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || `"PathForge AI" <${process.env.SMTP_USER}>`,
      to: toEmail,
      subject,
      html
    });
    return { delivered: true, provider: 'gmail_smtp' };
  }

  return { delivered: false, provider: 'none' };
}
