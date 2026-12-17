import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

function resolveDir(value: string | undefined, fallback: string) {
  const raw = value || fallback;
  return path.isAbsolute(raw) ? raw : path.join(__dirname, '..', '..', raw);
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  clientUrl: (process.env.CLIENT_URL || 'http://localhost:3000').replace(/\/$/, ''),
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'tololus',
  },
  jwtSecret: process.env.JWT_SECRET || 'dev-only-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminCookieName: process.env.ADMIN_COOKIE_NAME || 'tololus_admin_token',
  uploadDir: resolveDir(process.env.UPLOAD_DIR, 'uploads'),
  privateUploadDir: resolveDir(process.env.PRIVATE_UPLOAD_DIR, 'uploads/private'),
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB || 5),
  maxPrivateUploadMb: Number(process.env.MAX_PRIVATE_UPLOAD_MB || 10),
  inviteTokenTtlHours: Number(process.env.INVITE_TOKEN_TTL_HOURS || 72),
  resetTokenTtlHours: Number(process.env.RESET_TOKEN_TTL_HOURS || 2),
  verifyTokenTtlHours: Number(process.env.VERIFY_TOKEN_TTL_HOURS || 48),
  seedDevAccounts: process.env.SEED_DEV_ACCOUNTS === 'true',
  emailEnabled: process.env.EMAIL_ENABLED === 'true',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'noreply@tololus.com',
  },
  isProd: (process.env.NODE_ENV || 'development') === 'production',
};

export function smtpConfigured() {
  return Boolean(env.emailEnabled && env.smtp.host && env.smtp.from);
}
