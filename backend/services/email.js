import nodemailer from 'nodemailer';

let transporter = null;

function getTransporter() {
  if (!transporter) {
    const host = process.env.SMTP_HOST || 'smtp.gmail.com';
    const user = (process.env.SMTP_USER || '').trim();
    const pass = (process.env.SMTP_PASS || '').trim();

    if (user && pass) {
      const isGmail = host.includes('gmail');
      transporter = nodemailer.createTransport({
        host: isGmail ? 'smtp.gmail.com' : host,
        port: Number(process.env.SMTP_PORT || 465),
        secure: Number(process.env.SMTP_PORT || 465) === 465,
        auth: { user, pass },
        tls: { rejectUnauthorized: false },
        family: 4,
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 10000,
      });
    }
  }
  return transporter;
}

export async function sendEmail(to, subject, link) {
  const htmlTemplate = `
    <div style="font-family: sans-serif; padding: 20px; line-height: 1.6; color: #1e293b; background-color: #f8fafc; border-radius: 8px;">
      <h2 style="color: #1e40af; margin-top: 0;">AKTU PYQ Portal</h2>
      <p>Hello,</p>
      <p>Please click the button below for <strong>${subject}</strong>:</p>
      <p style="margin: 25px 0;">
        <a href="${link}" style="background-color: #1e40af; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; display: inline-block;">
          ${subject}
        </a>
      </p>
      <p style="font-size: 0.85rem; color: #64748b;">Or copy and paste this link in your browser:<br/><a href="${link}">${link}</a></p>
    </div>
  `;

  // Option 1: Resend HTTPS API (Port 443 - Cloud Unblocked)
  if (process.env.RESEND_API_KEY) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || 'AKTU PYQ Portal <onboarding@resend.dev>',
        to: [to],
        subject: subject,
        html: htmlTemplate
      })
    });
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Resend API error ${response.status}: ${errText}`);
    }
    return;
  }

  // Option 2: Brevo HTTPS API (Port 443 - Cloud Unblocked)
  if (process.env.BREVO_API_KEY) {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({
        sender: { email: process.env.MAIL_FROM || process.env.SMTP_USER || 'arpitverma4942@gmail.com', name: 'AKTU PYQ Portal' },
        to: [{ email: to }],
        subject,
        textContent: `${subject}:\n${link}`,
        htmlContent: htmlTemplate,
      }),
    });
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Brevo API error ${response.status}: ${errText}`);
    }
    return;
  }

  // Option 3: Nodemailer Direct SMTP Transport
  const mailTransporter = getTransporter();
  if (mailTransporter) {
    await mailTransporter.sendMail({
      from: `"${process.env.MAIL_FROM_NAME || 'AKTU PYQ Portal'}" <${process.env.SMTP_USER || process.env.MAIL_FROM}>`,
      to,
      subject,
      text: `${subject}:\n${link}`,
      html: htmlTemplate,
    });
    return;
  }

  // Option 4: Local Dev Logging
  if (process.env.NODE_ENV === 'development') {
    return console.log(`[DEV EMAIL] ${subject}: ${link}`);
  }

  throw new Error('Email configuration missing (SMTP or API Key)');
}
