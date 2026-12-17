import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { db } from '../config/db';
import { env } from '../config/env';
import { AppError } from '../utils/errors';
import { writeAudit } from '../services/audit';
import { createAuthToken, consumeAuthToken, findValidAuthToken } from '../services/tokens';
import { assignRoleBySlug, getUserCapabilities, getUserRoles } from '../services/rbac';
import { sendMail, appUrl } from '../services/mailer';
import { loadAuthUser } from '../middleware/auth';
import { notifyUser } from '../services/notifications';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  phone: z.string().max(40).optional(),
  asApplicant: z.boolean().optional(),
  acceptTerms: z.literal(true, {
    error: 'You must accept the Terms of Use and Privacy Policy',
  }),
  termsVersion: z.string().min(1).max(20),
  privacyVersion: z.string().min(1).max(20).optional(),
});

async function issueSession(res: Response, user: { id: number; role?: string }) {
  const token = jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
  res.cookie(env.adminCookieName, token, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

async function publicUserPayload(userId: number) {
  const authUser = await loadAuthUser(userId);
  if (!authUser) return null;
  return authUser;
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const user = await db('users').where({ email: email.toLowerCase() }).first();
    if (!user || !user.is_active || user.status === 'suspended') {
      throw new AppError('Invalid credentials', 401);
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) throw new AppError('Invalid credentials', 401);

    await db('users').where({ id: user.id }).update({ last_login_at: db.fn.now() });
    await issueSession(res, user);
    await writeAudit({ actorId: user.id, action: 'login', entity: 'users', entityId: user.id, req });

    const payload = await publicUserPayload(user.id);
    res.json({ user: payload });
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    if (req.user) {
      await writeAudit({ actorId: req.user.id, action: 'logout', entity: 'users', entityId: req.user.id, req });
    }
    res.clearCookie(env.adminCookieName, { path: '/' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response) {
  res.json({ user: req.user });
}

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const data = registerSchema.parse(req.body);
    const email = data.email.toLowerCase();
    const existing = await db('users').where({ email }).first();
    if (existing) throw new AppError('Email already registered', 409);

    const password_hash = await bcrypt.hash(data.password, 12);
    const roleSlug = data.asApplicant ? 'job_applicant' : 'registered_user';
    // Keep legacy enum happy
    const [id] = await db('users').insert({
      name: data.name,
      email,
      password_hash,
      role: 'admin',
      legacy_role: roleSlug,
      phone: data.phone || null,
      is_active: true,
      status: 'active',
      email_verified_at: null,
      terms_version: data.termsVersion,
      terms_accepted_at: db.fn.now(),
      privacy_version: data.privacyVersion || null,
      privacy_accepted_at: db.fn.now(),
    });

    await assignRoleBySlug(id, roleSlug);

    const { raw } = await createAuthToken({ type: 'verify', userId: id, email });
    await sendMail({
      to: email,
      subject: 'Verify your Tololus account',
      html: `<p>Hi ${data.name},</p><p>Please verify your email:</p><p><a href="${appUrl(`/verify-email?token=${raw}`)}">Verify email</a></p>`,
    });

    await writeAudit({
      actorId: id,
      action: 'register',
      entity: 'users',
      entityId: id,
      metadata: { termsVersion: data.termsVersion, privacyVersion: data.privacyVersion || null },
      req,
    });
    await issueSession(res, { id, role: roleSlug });
    res.status(201).json({ user: await publicUserPayload(id) });
  } catch (err) {
    next(err);
  }
}

export async function verifyEmail(req: Request, res: Response, next: NextFunction) {
  try {
    const token = z.string().min(10).parse(req.body.token || req.query.token);
    const row = await consumeAuthToken(token, 'verify');
    if (!row?.user_id) throw new AppError('Invalid or expired token', 400);
    await db('users').where({ id: row.user_id }).update({ email_verified_at: db.fn.now() });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const email = z.string().email().parse(req.body.email).toLowerCase();
    const user = await db('users').where({ email }).first();
    // Always generic response
    if (user) {
      const { raw } = await createAuthToken({ type: 'reset', userId: user.id, email });
      await sendMail({
        to: email,
        subject: 'Reset your password',
        html: `<p>Reset your password:</p><p><a href="${appUrl(`/reset-password?token=${raw}`)}">Reset password</a></p><p>This link expires soon.</p>`,
      });
    }
    res.json({ ok: true, message: 'If that email exists, a reset link was sent.' });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      token: z.string().min(10),
      password: z.string().min(8).max(128),
    });
    const { token, password } = schema.parse(req.body);
    const row = await consumeAuthToken(token, 'reset');
    if (!row?.user_id) throw new AppError('Invalid or expired token', 400);
    const password_hash = await bcrypt.hash(password, 12);
    await db('users').where({ id: row.user_id }).update({ password_hash, updated_at: db.fn.now() });
    await writeAudit({ actorId: row.user_id, action: 'reset_password', entity: 'users', entityId: row.user_id, req });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

const changePasswordSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(8),
});

export async function changePassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
    const user = await db('users').where({ id: req.user!.id }).first();
    if (!user) throw new AppError('User not found', 404);

    const ok = await bcrypt.compare(currentPassword, user.password_hash);
    if (!ok) throw new AppError('Current password is incorrect', 400);

    const password_hash = await bcrypt.hash(newPassword, 12);
    await db('users').where({ id: user.id }).update({ password_hash, updated_at: db.fn.now() });
    await writeAudit({ actorId: user.id, action: 'change_password', entity: 'users', entityId: user.id, req });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

const profileSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  phone: z.string().max(40).optional().nullable(),
});

export async function updateProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const data = profileSchema.parse(req.body);
    const patch: Record<string, unknown> = { updated_at: db.fn.now() };
    if (data.name !== undefined) patch.name = data.name;
    if (data.phone !== undefined) patch.phone = data.phone;
    await db('users').where({ id: req.user!.id }).update(patch);
    res.json({ user: await publicUserPayload(req.user!.id) });
  } catch (err) {
    next(err);
  }
}

const inviteSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(120),
  roleId: z.number().int().positive(),
});

export async function inviteStaff(req: Request, res: Response, next: NextFunction) {
  try {
    const data = inviteSchema.parse(req.body);
    const email = data.email.toLowerCase();
    const role = await db('roles').where({ id: data.roleId }).first();
    if (!role) throw new AppError('Role not found', 404);
    if (role.slug === 'super_administrator' && !req.user!.roles.some((r) => r.slug === 'super_administrator')) {
      throw new AppError('Cannot invite Super Administrator', 403);
    }
    if (['registered_user', 'job_applicant'].includes(role.slug)) {
      throw new AppError('Use public registration for this role', 400);
    }

    let user = await db('users').where({ email }).first();
    if (user && user.status !== 'invited') throw new AppError('User already exists', 409);

    if (!user) {
      const placeholder = await bcrypt.hash(generateTempPassword(), 12);
      const [id] = await db('users').insert({
        name: data.name,
        email,
        password_hash: placeholder,
        role: 'admin',
        legacy_role: role.slug,
        is_active: true,
        status: 'invited',
      });
      user = await db('users').where({ id }).first();
      await db('user_roles').insert({ user_id: id, role_id: role.id });
    }

    const { raw, expires_at } = await createAuthToken({
      type: 'invite',
      userId: user.id,
      email,
      roleId: role.id,
      createdBy: req.user!.id,
    });

    await sendMail({
      to: email,
      subject: 'You are invited to Tololus',
      html: `<p>Hi ${data.name},</p><p>You have been invited as <strong>${role.name}</strong>.</p><p><a href="${appUrl(`/invite/${raw}`)}">Accept invitation</a></p>`,
    });

    await notifyUser({
      userId: req.user!.id,
      type: 'invite_sent',
      title: 'Invitation sent',
      body: `Invite sent to ${email}`,
    });

    await writeAudit({
      actorId: req.user!.id,
      action: 'invite',
      entity: 'users',
      entityId: user.id,
      metadata: { email, role: role.slug },
      req,
    });

    res.status(201).json({ ok: true, expires_at });
  } catch (err) {
    next(err);
  }
}

export async function acceptInvite(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      token: z.string().min(10),
      password: z.string().min(8).max(128),
      name: z.string().min(2).max(120).optional(),
    });
    const data = schema.parse(req.body);
    const row = await consumeAuthToken(data.token, 'invite');
    if (!row?.user_id) throw new AppError('Invalid or expired invitation', 400);

    const password_hash = await bcrypt.hash(data.password, 12);
    const patch: Record<string, unknown> = {
      password_hash,
      status: 'active',
      email_verified_at: db.fn.now(),
      updated_at: db.fn.now(),
    };
    if (data.name) patch.name = data.name;
    await db('users').where({ id: row.user_id }).update(patch);

    if (row.role_id) {
      const exists = await db('user_roles').where({ user_id: row.user_id, role_id: row.role_id }).first();
      if (!exists) await db('user_roles').insert({ user_id: row.user_id, role_id: row.role_id });
    }

    await issueSession(res, { id: row.user_id });
    await writeAudit({ actorId: row.user_id, action: 'accept_invite', entity: 'users', entityId: row.user_id, req });
    res.json({ user: await publicUserPayload(row.user_id) });
  } catch (err) {
    next(err);
  }
}

export async function previewInvite(req: Request, res: Response, next: NextFunction) {
  try {
    const token = z.string().min(10).parse(req.params.token);
    const row = await findValidAuthToken(token, 'invite');
    if (!row) throw new AppError('Invalid or expired invitation', 400);
    const user = row.user_id ? await db('users').where({ id: row.user_id }).first() : null;
    const role = row.role_id ? await db('roles').where({ id: row.role_id }).first() : null;
    res.json({
      email: row.email || user?.email,
      name: user?.name,
      role: role ? { id: role.id, name: role.name, slug: role.slug } : null,
    });
  } catch (err) {
    next(err);
  }
}

function generateTempPassword() {
  return `tmp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export async function listRoles(_req: Request, res: Response, next: NextFunction) {
  try {
    const roles = await db('roles').orderBy('sort_order', 'asc');
    res.json({ data: roles });
  } catch (err) {
    next(err);
  }
}

export { getUserCapabilities, getUserRoles };
