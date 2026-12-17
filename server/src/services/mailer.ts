import nodemailer, { type Transporter } from 'nodemailer';
import { env, smtpConfigured } from '../config/env';

export type MailPayload = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

let transporter: Transporter | null = null;

function getTransporter() {
  if (!smtpConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
    });
  }
  return transporter;
}

export async function sendMail(payload: MailPayload): Promise<{ sent: boolean; skipped?: boolean }> {
  const transport = getTransporter();
  if (!transport) {
    console.info('[mailer] skipped (SMTP not configured):', payload.subject, '→', payload.to);
    return { sent: false, skipped: true };
  }
  await transport.sendMail({
    from: env.smtp.from,
    to: payload.to,
    subject: payload.subject,
    html: payload.html,
    text: payload.text || payload.html.replace(/<[^>]+>/g, ' '),
  });
  return { sent: true };
}

export function appUrl(path: string) {
  return `${env.clientUrl}${path.startsWith('/') ? path : `/${path}`}`;
}
