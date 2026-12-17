import fs from 'fs';
import path from 'path';
import { Request, Response, NextFunction } from 'express';
import { db } from '../config/db';
import { AppError } from '../utils/errors';
import { env } from '../config/env';

export async function savePrivateFile(
  file: Express.Multer.File,
  uploadedBy: number | null,
  entityType?: string,
  entityId?: number
) {
  const [id] = await db('private_files').insert({
    filename: file.filename,
    original_name: file.originalname,
    storage_path: file.filename,
    mime: file.mimetype,
    size: file.size,
    entity_type: entityType || null,
    entity_id: entityId || null,
    uploaded_by: uploadedBy,
  });
  return id;
}

export async function downloadPrivateFile(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const file = await db('private_files').where({ id }).first();
    if (!file) throw new AppError('File not found', 404);

    // Basic authz: must be authenticated; ownership/capability checked by route middleware
    // Additional ownership for employee docs / applications / tickets enforced in calling routes when needed
    const full = path.join(env.privateUploadDir, file.storage_path);
    if (!fs.existsSync(full)) throw new AppError('File missing on disk', 404);

    res.setHeader('Content-Type', file.mime || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${file.original_name || file.filename}"`);
    fs.createReadStream(full).pipe(res);
  } catch (err) {
    next(err);
  }
}

export async function canAccessPrivateFile(userId: number, capabilities: string[], fileId: number) {
  const file = await db('private_files').where({ id: fileId }).first();
  if (!file) return false;
  if (file.uploaded_by === userId) return true;
  if (capabilities.includes('employees.documents') || capabilities.includes('applications.manage') || capabilities.includes('tickets.manage')) {
    return true;
  }
  if (capabilities.includes('super_administrator') || capabilities.includes('users.manage')) return true;

  // Applicant own CV
  const app = await db('job_applications').where({ cv_file_id: fileId, user_id: userId }).first();
  if (app) return true;

  // Employee own docs via linked user
  const emp = await db('employees').where({ user_id: userId }).first();
  if (emp) {
    const doc = await db('employee_documents').where({ employee_id: emp.id, file_id: fileId }).first();
    if (doc) return true;
  }

  return false;
}

export async function authorizedDownload(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const ok = await canAccessPrivateFile(req.user!.id, req.user!.capabilities, id);
    const isSuper = req.user!.roles.some((r) => r.slug === 'super_administrator');
    if (!ok && !isSuper) throw new AppError('Forbidden', 403);
    return downloadPrivateFile(req, res, next);
  } catch (err) {
    next(err);
  }
}
