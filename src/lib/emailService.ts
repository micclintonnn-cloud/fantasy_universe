import nodemailer from 'nodemailer';
import { LEGAL_CONFIG, SITE_CONFIG } from '@/config/site';

export interface OutboxMessage {
  id: string;
  to: string;
  subject: string;
  text: string;
  verificationUrl?: string;
  sentAt: string;
  transport: 'gmail' | 'smtp' | 'dev-console';
}

const globalForOutbox = globalThis as unknown as {
  __lorviaOutbox?: OutboxMessage[];
};

export function getDevOutbox(): OutboxMessage[] {
  if (!globalForOutbox.__lorviaOutbox) {
    globalForOutbox.__lorviaOutbox = [];
  }
  return globalForOutbox.__lorviaOutbox;
}

export async function sendEmail(params: {
  to: string;
  subject: string;
  text: string;
  html?: string;
  verificationUrl?: string;
}): Promise<OutboxMessage> {
  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '').trim();
  const smtpHost = process.env.SMTP_HOST?.trim();

  const from =
    process.env.EMAIL_FROM ||
    (gmailUser
      ? `${SITE_CONFIG.universeName} Explorers Guild <${gmailUser}>`
      : `${SITE_CONFIG.universeName} Explorers Guild <${LEGAL_CONFIG.contactEmail}>`);

  let transportType: 'gmail' | 'smtp' | 'dev-console' = 'dev-console';

  if (gmailUser && gmailAppPassword) {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailAppPassword,
      },
    });

    await transporter.sendMail({
      from,
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });
    transportType = 'gmail';
  } else if (smtpHost) {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_PORT === '465',
      auth:
        process.env.SMTP_USER && process.env.SMTP_PASS
          ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
          : undefined,
    });

    await transporter.sendMail({
      from,
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });
    transportType = 'smtp';
  }

  const msg: OutboxMessage = {
    id: `MSG-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    to: params.to,
    subject: params.subject,
    text: params.text,
    verificationUrl: params.verificationUrl,
    sentAt: new Date().toISOString(),
    transport: transportType,
  };

  getDevOutbox().unshift(msg);
  if (getDevOutbox().length > 50) {
    getDevOutbox().length = 50;
  }

  if (transportType === 'dev-console' && process.env.NODE_ENV !== 'test') {
    console.log(`[Lorvia Email Adapter] To: ${params.to} | Subject: ${params.subject}`);
    if (params.verificationUrl) {
      console.log(`[Lorvia Verification URL] ${params.verificationUrl}`);
    }
  }

  return msg;
}
