import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { db } from '../config/db';
import { AppError } from '../utils/errors';
import { getUserCapabilities, getUserRoles } from '../services/rbac';

export type AuthUser = {
  id: number;
  email: string;
  name: string;
  role: string;
  roles: Array<{ id: number; slug: string; name: string }>;
  capabilities: string[];
  status: string;
  phone?: string | null;
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export async function loadAuthUser(userId: number): Promise<AuthUser | null> {
  const user = await db('users').where({ id: userId }).first();
  if (!user) return null;
  if (!user.is_active || user.status === 'suspended') return null;

  const roles = await getUserRoles(user.id);
  const capabilities = await getUserCapabilities(user.id);

  // Legacy fallback while migrating
  let role = user.legacy_role || user.role || 'admin';
  if (roles.length) {
    role = roles[0].slug;
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role,
    roles,
    capabilities,
    status: user.status || 'active',
    phone: user.phone,
  };
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.[env.adminCookieName] || extractBearer(req);
    if (!token) throw new AppError('Unauthorized', 401);

    const payload = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload;
    const userId = Number(payload.sub);
    if (!userId) throw new AppError('Unauthorized', 401);

    const authUser = await loadAuthUser(userId);
    if (!authUser) throw new AppError('Unauthorized', 401);

    req.user = authUser;
    next();
  } catch {
    next(new AppError('Unauthorized', 401));
  }
}

/** @deprecated Prefer requireCapability */
export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new AppError('Forbidden', 403));
    const slugs = req.user.roles.map((r) => r.slug);
    const legacy = req.user.role;
    const ok = roles.some((r) => slugs.includes(r) || legacy === r || (r === 'super_admin' && slugs.includes('super_administrator')));
    if (!ok) return next(new AppError('Forbidden', 403));
    next();
  };
}

export function requireCapability(...capabilities: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new AppError('Forbidden', 403));
    const has = capabilities.some((c) => req.user!.capabilities.includes(c));
    // Super administrator always allowed
    if (req.user.roles.some((r) => r.slug === 'super_administrator')) return next();
    if (!has) return next(new AppError('Forbidden', 403));
    next();
  };
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[env.adminCookieName] || extractBearer(req);
  if (!token) return next();
  try {
    const payload = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload;
    const userId = Number(payload.sub);
    if (!userId) return next();
    loadAuthUser(userId)
      .then((user) => {
        if (user) req.user = user;
        next();
      })
      .catch(() => next());
  } catch {
    next();
  }
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;
  return header.slice(7);
}
