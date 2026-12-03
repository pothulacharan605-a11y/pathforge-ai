import nodemailer from 'nodemailer';

export function isEmailDeliveryConfigured() {
  return Boolean(
    (process.env.SMTP_USER && process.env.SMTP_PASS) ||
    process.env.RESEND_API_KEY
  );
}

export function isSmsDeliveryConfigured() {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_FROM_NUMBER
  );
}

export async function sendVerificationOtpSms({ toPhone, code }) {
  if (!isSmsDeliveryConfigured()) {
    throw new Error(
      'SMS OTP delivery is not configured. Add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_FROM_NUMBER in backend environment variables.'
    );
  }
  const sid = process.env.TWILIO_ACCOUNT_SID.trim();
  const token = process.env.TWILIO_AUTH_TOKEN.trim();
  const from = process.env.TWILIO_FROM_NUMBER.trim();
  const auth = Buffer.from(`${sid}:${token}`).toString('base64');

  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({
      To: toPhone,
      From: from,
      Body: `Your PathForge AI verification code is ${code}. Do not share this code with anyone. Valid for 10 minutes.`
    })
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`SMS delivery failed: ${errText.slice(0, 160)}`);
  }
  return { delivered: true, provider: 'twilio_sms' };
}

export async function sendVerificationOtpEmail({ toEmail, fullName, code }) {
  const subject = `${code} is your PathForge AI verification code`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#0f172a;color:#f8fafc;border-radius:16px;">
      <h2 style="margin:0 0 8px;color:#38bdf8;">PathForge AI</h2>
      <p style="margin:0 0 16px;color:#cbd5e1;">Hi ${fullName || 'Student'},</p>
      <p style="margin:0 0 16px;color:#cbd5e1;">Use this one-time verification code to verify your account. Never share this code with anyone:</p>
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

  throw new Error(
    'Email OTP delivery is not configured on the server. Add SMTP_USER & SMTP_PASS (Gmail App Password) or RESEND_API_KEY in backend environment variables.'
  );
}
