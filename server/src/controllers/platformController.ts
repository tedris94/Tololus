import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { db } from '../config/db';
import { AppError } from '../utils/errors';
import { parsePagination } from '../utils/pagination';
import { paginated, ok, created } from '../utils/response';
import { writeAudit } from '../services/audit';
import { notifyUser, notifyUsersWithCapability } from '../services/notifications';
import { replaceUserRoles } from '../services/rbac';
import { savePrivateFile } from './filesController';
import { cleanHtml } from '../utils/sanitize';

function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 160);
}

function businessDays(start: Date, end: Date) {
  let count = 0;
  const cur = new Date(start);
  while (cur <= end) {
    const day = cur.getDay();
    if (day !== 0 && day !== 6) count += 1;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

// ---------- Roles / capabilities admin ----------
export async function listRolesAdmin(_req: Request, res: Response, next: NextFunction) {
  try {
    const roles = await db('roles').orderBy('sort_order');
    const caps = await db('capabilities').orderBy('module').orderBy('slug');
    const links = await db('role_capabilities');
    const byRole: Record<number, number[]> = {};
    for (const l of links) {
      byRole[l.role_id] = byRole[l.role_id] || [];
      byRole[l.role_id].push(l.capability_id);
    }
    res.json({
      roles: roles.map((r) => ({ ...r, capability_ids: byRole[r.id] || [] })),
      capabilities: caps,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateRoleCapabilities(req: Request, res: Response, next: NextFunction) {
  try {
    const roleId = Number(req.params.id);
    const capabilityIds = z.array(z.number().int()).parse(req.body.capabilityIds || []);
    const role = await db('roles').where({ id: roleId }).first();
    if (!role) throw new AppError('Role not found', 404);
    if (role.slug === 'super_administrator') throw new AppError('Cannot edit Super Administrator capabilities', 400);

    await db('role_capabilities').where({ role_id: roleId }).del();
    if (capabilityIds.length) {
      await db('role_capabilities').insert(capabilityIds.map((capability_id) => ({ role_id: roleId, capability_id })));
    }
    await writeAudit({
      actorId: req.user!.id,
      action: 'update_role_capabilities',
      entity: 'roles',
      entityId: roleId,
      metadata: { capabilityIds },
      req,
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function listUsersExtended(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, pageSize, offset, search } = parsePagination(req);
    let q = db('users').select('id', 'name', 'email', 'phone', 'status', 'is_active', 'legacy_role', 'role', 'created_at', 'last_login_at');
    if (search) {
      q = q.where((b) => {
        b.where('email', 'like', `%${search}%`).orWhere('name', 'like', `%${search}%`);
      });
    }
    const totalRow = await q.clone().clearSelect().count({ c: '*' }).first();
    const total = Number((totalRow as any)?.c || 0);
    const users = await q.orderBy('id', 'desc').limit(pageSize).offset(offset);
    const ids = users.map((u) => u.id);
    const roleLinks = ids.length
      ? await db('user_roles as ur').join('roles as r', 'r.id', 'ur.role_id').whereIn('ur.user_id', ids).select('ur.user_id', 'r.id', 'r.slug', 'r.name')
      : [];
    const mapped = users.map((u) => ({
      ...u,
      roles: roleLinks.filter((r) => r.user_id === u.id).map(({ id, slug, name }) => ({ id, slug, name })),
    }));
    paginated(res, mapped, total, page, pageSize);
  } catch (err) {
    next(err);
  }
}

export async function updateUserRoles(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = Number(req.params.id);
    const roleIds = z.array(z.number().int()).parse(req.body.roleIds || []);
    const target = await db('users').where({ id: userId }).first();
    if (!target) throw new AppError('User not found', 404);

    const roles = roleIds.length ? await db('roles').whereIn('id', roleIds) : [];
    const assigningSuper = roles.some((r) => r.slug === 'super_administrator');
    const actorIsSuper = req.user!.roles.some((r) => r.slug === 'super_administrator');
    if (assigningSuper && !actorIsSuper) throw new AppError('Forbidden', 403);

    const targetRoles = await db('user_roles as ur')
      .join('roles as r', 'r.id', 'ur.role_id')
      .where('ur.user_id', userId)
      .select('r.slug');
    if (targetRoles.some((r) => r.slug === 'super_administrator') && !actorIsSuper) {
      throw new AppError('Cannot modify Super Administrator', 403);
    }

    await replaceUserRoles(userId, roleIds);
    if (roles[0]) {
      await db('users').where({ id: userId }).update({ legacy_role: roles[0].slug });
    }
    await writeAudit({
      actorId: req.user!.id,
      action: 'update_user_roles',
      entity: 'users',
      entityId: userId,
      metadata: { roleIds },
      req,
    });
    await notifyUser({
      userId,
      type: 'role_change',
      title: 'Your roles were updated',
      body: 'An administrator updated your account roles.',
      link: '/admin',
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

// ---------- Dashboard ----------
export async function platformDashboard(req: Request, res: Response, next: NextFunction) {
  try {
    const caps = req.user!.capabilities;
    const isSuper = req.user!.roles.some((r) => r.slug === 'super_administrator');
    const can = (c: string) => isSuper || caps.includes(c);

    const widgets: Record<string, number> = {};
    if (can('users.view') || can('users.manage')) {
      widgets.users = Number((await db('users').count({ c: '*' }).first() as any)?.c || 0);
    }
    if (can('cms.view')) {
      widgets.insightDrafts = Number(
        (await db('insights').where({ published: false }).whereNull('deleted_at').count({ c: '*' }).first() as any)?.c || 0
      );
    }
    if (can('employees.view')) {
      widgets.employees = Number(
        (await db('employees').where({ employment_status: 'active' }).count({ c: '*' }).first() as any)?.c || 0
      );
    }
    if (can('leave.view') || can('leave.approve')) {
      widgets.leavePending = Number(
        (await db('leave_requests').where({ status: 'pending' }).count({ c: '*' }).first() as any)?.c || 0
      );
    }
    if (can('applications.view')) {
      widgets.applicationsNew = Number(
        (await db('job_applications').where({ status: 'submitted' }).count({ c: '*' }).first() as any)?.c || 0
      );
    }
    if (can('tickets.view') || can('tickets.manage')) {
      widgets.ticketsOpen = Number(
        (await db('tickets').whereIn('status', ['open', 'pending', 'in_progress']).count({ c: '*' }).first() as any)?.c || 0
      );
    }
    if (can('enquiries.view')) {
      widgets.enquiriesNew = Number(
        (await db('enquiries').where({ status: 'new', is_spam: false }).count({ c: '*' }).first() as any)?.c || 0
      );
    }

    const unread = Number(
      (await db('notifications').where({ user_id: req.user!.id }).whereNull('read_at').count({ c: '*' }).first() as any)?.c || 0
    );

    res.json({ widgets, unreadNotifications: unread });
  } catch (err) {
    next(err);
  }
}

// ---------- HR: departments ----------
export async function listDepartments(_req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await db('departments').orderBy('name');
    ok(res, { data: rows });
  } catch (err) {
    next(err);
  }
}

export async function upsertDepartment(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      name: z.string().min(2).max(160),
      code: z.string().max(40).optional().nullable(),
      description: z.string().optional().nullable(),
      is_active: z.boolean().optional(),
    });
    const data = schema.parse(req.body);
    const id = req.params.id ? Number(req.params.id) : null;
    if (id) {
      await db('departments').where({ id }).update({ ...data, updated_at: db.fn.now() });
      ok(res, { id });
    } else {
      const [newId] = await db('departments').insert(data);
      created(res, { id: newId });
    }
  } catch (err) {
    next(err);
  }
}

export async function deleteDepartment(req: Request, res: Response, next: NextFunction) {
  try {
    await db('departments').where({ id: Number(req.params.id) }).del();
    ok(res, { ok: true });
  } catch (err) {
    next(err);
  }
}

// ---------- HR: employees ----------
export async function listEmployees(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, pageSize, offset, search } = parsePagination(req);
    let q = db('employees as e')
      .leftJoin('departments as d', 'd.id', 'e.department_id')
      .leftJoin('positions as p', 'p.id', 'e.position_id')
      .select('e.*', 'd.name as department_name', 'p.title as position_title');
    if (search) {
      q = q.where((b) => {
        b.where('e.first_name', 'like', `%${search}%`)
          .orWhere('e.last_name', 'like', `%${search}%`)
          .orWhere('e.email', 'like', `%${search}%`)
          .orWhere('e.employee_code', 'like', `%${search}%`);
      });
    }
    if (req.query.department_id) q = q.where('e.department_id', Number(req.query.department_id));
    const total = Number((await q.clone().clearSelect().count({ c: 'e.id' }).first() as any)?.c || 0);
    const rows = await q.orderBy('e.id', 'desc').limit(pageSize).offset(offset);
    paginated(res, rows, total, page, pageSize);
  } catch (err) {
    next(err);
  }
}

export async function getEmployee(req: Request, res: Response, next: NextFunction) {
  try {
    const emp = await db('employees as e')
      .leftJoin('departments as d', 'd.id', 'e.department_id')
      .leftJoin('positions as p', 'p.id', 'e.position_id')
      .where('e.id', Number(req.params.id))
      .select('e.*', 'd.name as department_name', 'p.title as position_title')
      .first();
    if (!emp) throw new AppError('Not found', 404);
    const docs = await db('employee_documents as ed')
      .join('private_files as f', 'f.id', 'ed.file_id')
      .where('ed.employee_id', emp.id)
      .select('ed.*', 'f.original_name', 'f.mime', 'f.size');
    ok(res, { ...emp, documents: docs });
  } catch (err) {
    next(err);
  }
}

export async function upsertEmployee(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      first_name: z.string().min(1).max(80),
      last_name: z.string().min(1).max(80),
      email: z.string().email(),
      phone: z.string().max(40).optional().nullable(),
      department_id: z.number().int().optional().nullable(),
      position_id: z.number().int().optional().nullable(),
      manager_id: z.number().int().optional().nullable(),
      user_id: z.number().int().optional().nullable(),
      employee_code: z.string().max(40).optional().nullable(),
      hire_date: z.string().optional().nullable(),
      employment_status: z.string().optional(),
      work_location: z.string().optional().nullable(),
    });
    const data = schema.parse(req.body);
    const id = req.params.id ? Number(req.params.id) : null;
    if (id) {
      await db('employees').where({ id }).update({ ...data, updated_at: db.fn.now() });
      ok(res, { id });
    } else {
      const [newId] = await db('employees').insert(data);
      await writeAudit({ actorId: req.user!.id, action: 'create', entity: 'employees', entityId: newId, req });
      created(res, { id: newId });
    }
  } catch (err) {
    next(err);
  }
}

export async function uploadEmployeeDocument(req: Request, res: Response, next: NextFunction) {
  try {
    const employeeId = Number(req.params.id);
    const emp = await db('employees').where({ id: employeeId }).first();
    if (!emp) throw new AppError('Not found', 404);
    if (!req.file) throw new AppError('File required', 400);
    const fileId = await savePrivateFile(req.file, req.user!.id, 'employee_document', employeeId);
    const [docId] = await db('employee_documents').insert({
      employee_id: employeeId,
      file_id: fileId,
      doc_type: String(req.body.doc_type || 'other'),
      title: req.body.title || req.file.originalname,
      uploaded_by: req.user!.id,
    });
    created(res, { id: docId, file_id: fileId });
  } catch (err) {
    next(err);
  }
}

// ---------- Leave ----------
export async function listLeaveTypes(_req: Request, res: Response, next: NextFunction) {
  try {
    ok(res, { data: await db('leave_types').where({ is_active: true }).orderBy('name') });
  } catch (err) {
    next(err);
  }
}

export async function listLeaveRequests(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, pageSize, offset } = parsePagination(req);
    let q = db('leave_requests as lr')
      .join('employees as e', 'e.id', 'lr.employee_id')
      .join('leave_types as lt', 'lt.id', 'lr.leave_type_id')
      .select('lr.*', 'e.first_name', 'e.last_name', 'e.email', 'lt.name as leave_type_name');

    if (req.query.status) q = q.where('lr.status', String(req.query.status));

    // Employees without leave.approve only see own
    const canApprove =
      req.user!.capabilities.includes('leave.approve') ||
      req.user!.roles.some((r) => r.slug === 'super_administrator');
    if (!canApprove) {
      const emp = await db('employees').where({ user_id: req.user!.id }).first();
      if (!emp) return paginated(res, [], 0, page, pageSize);
      q = q.where('lr.employee_id', emp.id);
    }

    const total = Number((await q.clone().clearSelect().count({ c: 'lr.id' }).first() as any)?.c || 0);
    const rows = await q.orderBy('lr.id', 'desc').limit(pageSize).offset(offset);
    paginated(res, rows, total, page, pageSize);
  } catch (err) {
    next(err);
  }
}

export async function createLeaveRequest(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      leave_type_id: z.number().int(),
      start_date: z.string(),
      end_date: z.string(),
      reason: z.string().optional(),
      employee_id: z.number().int().optional(),
    });
    const data = schema.parse(req.body);
    const start = new Date(data.start_date);
    const end = new Date(data.end_date);
    if (end < start) throw new AppError('Invalid date range', 400);
    const days = businessDays(start, end);
    if (days <= 0) throw new AppError('No business days in range', 400);

    let employeeId = data.employee_id;
    const canManage = req.user!.capabilities.includes('employees.manage');
    if (!employeeId || !canManage) {
      const emp = await db('employees').where({ user_id: req.user!.id }).first();
      if (!emp) throw new AppError('No employee profile linked', 400);
      employeeId = emp.id;
    }

    const [id] = await db('leave_requests').insert({
      employee_id: employeeId,
      leave_type_id: data.leave_type_id,
      start_date: data.start_date,
      end_date: data.end_date,
      days,
      reason: data.reason || null,
      status: 'pending',
    });

    await notifyUsersWithCapability('leave.approve', {
      type: 'leave_pending',
      title: 'Leave request pending',
      body: `New leave request #${id}`,
      link: '/admin/leave',
    });

    created(res, { id, days });
  } catch (err) {
    next(err);
  }
}

export async function decideLeaveRequest(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      status: z.enum(['approved', 'rejected']),
      note: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const id = Number(req.params.id);
    const row = await db('leave_requests').where({ id }).first();
    if (!row || row.status !== 'pending') throw new AppError('Request not pending', 400);

    await db('leave_requests').where({ id }).update({
      status: data.status,
      approver_id: req.user!.id,
      approver_note: data.note || null,
      decided_at: db.fn.now(),
    });

    const emp = await db('employees').where({ id: row.employee_id }).first();
    if (emp?.user_id) {
      await notifyUser({
        userId: emp.user_id,
        type: 'leave_decision',
        title: `Leave ${data.status}`,
        body: data.note || `Your leave request was ${data.status}.`,
        link: '/admin/leave',
      });
    }

    await writeAudit({
      actorId: req.user!.id,
      action: data.status,
      entity: 'leave_requests',
      entityId: id,
      req,
    });
    ok(res, { ok: true });
  } catch (err) {
    next(err);
  }
}

// ---------- Recruitment ----------
export async function listVacanciesAdmin(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, pageSize, offset, search } = parsePagination(req);
    let q = db('job_vacancies');
    if (search) q = q.where('title', 'like', `%${search}%`);
    if (req.query.status) q = q.where('status', String(req.query.status));
    const total = Number((await q.clone().count({ c: '*' }).first() as any)?.c || 0);
    const rows = await q.orderBy('id', 'desc').limit(pageSize).offset(offset);
    paginated(res, rows, total, page, pageSize);
  } catch (err) {
    next(err);
  }
}

export async function upsertVacancy(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      title: z.string().min(2).max(200),
      slug: z.string().max(160).optional(),
      department_id: z.number().int().optional().nullable(),
      location: z.string().optional().nullable(),
      employment_type: z.string().optional(),
      summary: z.string().optional().nullable(),
      description: z.string().min(1),
      requirements: z.string().optional().nullable(),
      status: z.enum(['draft', 'published', 'closed']).optional(),
      closes_at: z.string().optional().nullable(),
    });
    const data = schema.parse(req.body);
    const slug = data.slug || slugify(data.title);
    const id = req.params.id ? Number(req.params.id) : null;
    const payload: any = {
      ...data,
      slug,
      description: cleanHtml(data.description),
      requirements: data.requirements ? cleanHtml(data.requirements) : null,
    };
    if (data.status === 'published') payload.published_at = db.fn.now();

    if (id) {
      await db('job_vacancies').where({ id }).update({ ...payload, updated_at: db.fn.now() });
      ok(res, { id });
    } else {
      payload.created_by = req.user!.id;
      const [newId] = await db('job_vacancies').insert(payload);
      created(res, { id: newId });
    }
  } catch (err) {
    next(err);
  }
}

export async function listApplications(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, pageSize, offset, search } = parsePagination(req);
    let q = db('job_applications as a')
      .join('job_vacancies as v', 'v.id', 'a.vacancy_id')
      .select('a.*', 'v.title as vacancy_title', 'v.slug as vacancy_slug');
    if (req.query.vacancy_id) q = q.where('a.vacancy_id', Number(req.query.vacancy_id));
    if (req.query.status) q = q.where('a.status', String(req.query.status));
    if (search) {
      q = q.where((b) => {
        b.where('a.full_name', 'like', `%${search}%`).orWhere('a.email', 'like', `%${search}%`);
      });
    }
    const total = Number((await q.clone().clearSelect().count({ c: 'a.id' }).first() as any)?.c || 0);
    const rows = await q.orderBy('a.id', 'desc').limit(pageSize).offset(offset);
    paginated(res, rows, total, page, pageSize);
  } catch (err) {
    next(err);
  }
}

export async function updateApplicationStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      status: z.enum(['submitted', 'screening', 'interview', 'offer', 'hired', 'rejected', 'withdrawn']),
      note: z.string().optional(),
      internal_notes: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const id = Number(req.params.id);
    const app = await db('job_applications').where({ id }).first();
    if (!app) throw new AppError('Not found', 404);

    const patch: any = { status: data.status, updated_at: db.fn.now() };
    if (data.internal_notes !== undefined) patch.internal_notes = data.internal_notes;
    await db('job_applications').where({ id }).update(patch);
    await db('application_status_history').insert({
      application_id: id,
      from_status: app.status,
      to_status: data.status,
      changed_by: req.user!.id,
      note: data.note || null,
    });

    if (app.user_id) {
      await notifyUser({
        userId: app.user_id,
        type: 'application_status',
        title: 'Application update',
        body: `Your application status is now: ${data.status}`,
        link: '/careers',
      });
    }
    ok(res, { ok: true });
  } catch (err) {
    next(err);
  }
}

// ---------- Public careers ----------
export async function publicListCareers(_req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await db('job_vacancies')
      .where({ status: 'published' })
      .orderBy('published_at', 'desc')
      .select('id', 'slug', 'title', 'location', 'employment_type', 'summary', 'published_at', 'closes_at');
    ok(res, { data: rows });
  } catch (err) {
    next(err);
  }
}

export async function publicGetCareer(req: Request, res: Response, next: NextFunction) {
  try {
    const row = await db('job_vacancies').where({ slug: req.params.slug, status: 'published' }).first();
    if (!row) throw new AppError('Not found', 404);
    ok(res, row);
  } catch (err) {
    next(err);
  }
}

export async function publicApply(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      full_name: z.string().min(2).max(160),
      email: z.string().email(),
      phone: z.string().max(40).optional(),
      cover_letter: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const vacancy = await db('job_vacancies').where({ slug: req.params.slug, status: 'published' }).first();
    if (!vacancy) throw new AppError('Vacancy not found', 404);

    let cv_file_id: number | null = null;
    if (req.file) {
      cv_file_id = await savePrivateFile(req.file, req.user?.id || null, 'application_cv');
    }

    const [id] = await db('job_applications').insert({
      vacancy_id: vacancy.id,
      user_id: req.user?.id || null,
      full_name: data.full_name,
      email: data.email.toLowerCase(),
      phone: data.phone || null,
      cover_letter: data.cover_letter || null,
      cv_file_id,
      status: 'submitted',
      source: 'careers',
    });

    if (cv_file_id) {
      await db('private_files').where({ id: cv_file_id }).update({ entity_type: 'application_cv', entity_id: id });
    }

    await db('application_status_history').insert({
      application_id: id,
      from_status: null,
      to_status: 'submitted',
      changed_by: req.user?.id || null,
    });

    await notifyUsersWithCapability('applications.manage', {
      type: 'new_application',
      title: 'New job application',
      body: `${data.full_name} applied for ${vacancy.title}`,
      link: '/admin/applications',
    });

    created(res, { id, message: 'Application submitted' });
  } catch (err) {
    next(err);
  }
}

// ---------- Tickets ----------
async function nextTicketRef() {
  const year = new Date().getFullYear();
  const count = Number((await db('tickets').count({ c: '*' }).first() as any)?.c || 0);
  return `TGR-${year}-${String(count + 1).padStart(4, '0')}`;
}

export async function listTickets(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, pageSize, offset, search } = parsePagination(req);
    let q = db('tickets');
    const canManage =
      req.user!.capabilities.includes('tickets.manage') ||
      req.user!.roles.some((r) => r.slug === 'super_administrator');
    if (!canManage) {
      q = q.where({ requester_id: req.user!.id });
    }
    if (req.query.status) q = q.where('status', String(req.query.status));
    if (search) {
      q = q.where((b) => {
        b.where('subject', 'like', `%${search}%`).orWhere('ref', 'like', `%${search}%`);
      });
    }
    const total = Number((await q.clone().count({ c: '*' }).first() as any)?.c || 0);
    const rows = await q.orderBy('id', 'desc').limit(pageSize).offset(offset);
    paginated(res, rows, total, page, pageSize);
  } catch (err) {
    next(err);
  }
}

export async function getTicket(req: Request, res: Response, next: NextFunction) {
  try {
    const ticket = await db('tickets').where({ id: Number(req.params.id) }).first();
    if (!ticket) throw new AppError('Not found', 404);
    const canManage =
      req.user!.capabilities.includes('tickets.manage') ||
      req.user!.roles.some((r) => r.slug === 'super_administrator');
    if (!canManage && ticket.requester_id !== req.user!.id) throw new AppError('Forbidden', 403);

    let messagesQ = db('ticket_messages').where({ ticket_id: ticket.id }).orderBy('id', 'asc');
    if (!canManage) messagesQ = messagesQ.where({ is_internal: false });
    const messages = await messagesQ;
    ok(res, { ...ticket, messages });
  } catch (err) {
    next(err);
  }
}

export async function createTicket(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      subject: z.string().min(3).max(255),
      description: z.string().min(3),
      priority: z.enum(['low', 'normal', 'high', 'urgent']).optional(),
    });
    const data = schema.parse(req.body);
    const ref = await nextTicketRef();
    const [id] = await db('tickets').insert({
      ref,
      subject: data.subject,
      description: data.description,
      priority: data.priority || 'normal',
      status: 'open',
      requester_id: req.user!.id,
      requester_email: req.user!.email,
      requester_name: req.user!.name,
    });
    await db('ticket_messages').insert({
      ticket_id: id,
      author_id: req.user!.id,
      body: data.description,
      is_internal: false,
    });
    await notifyUsersWithCapability('tickets.manage', {
      type: 'ticket_created',
      title: `Ticket ${ref}`,
      body: data.subject,
      link: `/admin/tickets/${id}`,
    });
    created(res, { id, ref });
  } catch (err) {
    next(err);
  }
}

export async function updateTicket(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      status: z.enum(['open', 'pending', 'in_progress', 'resolved', 'closed']).optional(),
      priority: z.enum(['low', 'normal', 'high', 'urgent']).optional(),
      assignee_id: z.number().int().optional().nullable(),
    });
    const data = schema.parse(req.body);
    const id = Number(req.params.id);
    const ticket = await db('tickets').where({ id }).first();
    if (!ticket) throw new AppError('Not found', 404);
    const patch: any = { ...data, updated_at: db.fn.now() };
    if (data.status === 'resolved' || data.status === 'closed') patch.resolved_at = db.fn.now();
    await db('tickets').where({ id }).update(patch);

    if (data.assignee_id) {
      await notifyUser({
        userId: data.assignee_id,
        type: 'ticket_assigned',
        title: `Assigned ${ticket.ref}`,
        body: ticket.subject,
        link: `/admin/tickets/${id}`,
      });
    }
    if (ticket.requester_id && data.status) {
      await notifyUser({
        userId: ticket.requester_id,
        type: 'ticket_status',
        title: `Ticket ${ticket.ref} updated`,
        body: `Status: ${data.status}`,
        link: `/admin/tickets/${id}`,
      });
    }
    ok(res, { ok: true });
  } catch (err) {
    next(err);
  }
}

export async function addTicketMessage(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      body: z.string().min(1),
      is_internal: z.boolean().optional(),
    });
    const data = schema.parse(req.body);
    const id = Number(req.params.id);
    const ticket = await db('tickets').where({ id }).first();
    if (!ticket) throw new AppError('Not found', 404);
    const canManage =
      req.user!.capabilities.includes('tickets.manage') ||
      req.user!.roles.some((r) => r.slug === 'super_administrator');
    if (!canManage && ticket.requester_id !== req.user!.id) throw new AppError('Forbidden', 403);
    const is_internal = canManage ? Boolean(data.is_internal) : false;

    const [msgId] = await db('ticket_messages').insert({
      ticket_id: id,
      author_id: req.user!.id,
      body: data.body,
      is_internal,
    });

    if (!is_internal && ticket.requester_id && ticket.requester_id !== req.user!.id) {
      await notifyUser({
        userId: ticket.requester_id,
        type: 'ticket_reply',
        title: `Reply on ${ticket.ref}`,
        body: data.body.slice(0, 140),
        link: `/admin/tickets/${id}`,
      });
    }
    created(res, { id: msgId });
  } catch (err) {
    next(err);
  }
}

// ---------- Enquiries upgrades ----------
export async function assignEnquiry(req: Request, res: Response, next: NextFunction) {
  try {
    const assignee_id = z.number().int().nullable().parse(req.body.assignee_id ?? null);
    const id = Number(req.params.id);
    await db('enquiries').where({ id }).update({ assigned_to: assignee_id, updated_at: db.fn.now() });
    if (assignee_id) {
      await notifyUser({
        userId: assignee_id,
        type: 'enquiry_assigned',
        title: 'Enquiry assigned',
        body: `Enquiry #${id} assigned to you`,
        link: `/admin/enquiries`,
      });
    }
    ok(res, { ok: true });
  } catch (err) {
    next(err);
  }
}

export async function markEnquirySpam(req: Request, res: Response, next: NextFunction) {
  try {
    const is_spam = z.boolean().parse(req.body.is_spam ?? true);
    const id = Number(req.params.id);
    await db('enquiries').where({ id }).update({
      is_spam,
      status: is_spam ? 'archived' : 'new',
      updated_at: db.fn.now(),
    });
    ok(res, { ok: true });
  } catch (err) {
    next(err);
  }
}

export async function convertEnquiryToTicket(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const enquiry = await db('enquiries').where({ id }).first();
    if (!enquiry) throw new AppError('Not found', 404);
    if (enquiry.converted_ticket_id) throw new AppError('Already converted', 400);

    const ref = await nextTicketRef();
    const [ticketId] = await db('tickets').insert({
      ref,
      subject: enquiry.subject,
      description: enquiry.message,
      status: 'open',
      priority: 'normal',
      requester_email: enquiry.email,
      requester_name: enquiry.name,
      enquiry_id: id,
    });
    await db('ticket_messages').insert({
      ticket_id: ticketId,
      author_id: req.user!.id,
      body: enquiry.message,
      is_internal: false,
    });
    await db('enquiries').where({ id }).update({ converted_ticket_id: ticketId, status: 'completed' });
    created(res, { ticket_id: ticketId, ref });
  } catch (err) {
    next(err);
  }
}

// ---------- Notifications ----------
export async function listNotifications(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, pageSize, offset } = parsePagination(req, { pageSize: 30 });
    const q = db('notifications').where({ user_id: req.user!.id });
    const total = Number((await q.clone().count({ c: '*' }).first() as any)?.c || 0);
    const rows = await q.orderBy('id', 'desc').limit(pageSize).offset(offset);
    paginated(res, rows, total, page, pageSize);
  } catch (err) {
    next(err);
  }
}

export async function markNotificationRead(req: Request, res: Response, next: NextFunction) {
  try {
    await db('notifications')
      .where({ id: Number(req.params.id), user_id: req.user!.id })
      .update({ read_at: db.fn.now() });
    ok(res, { ok: true });
  } catch (err) {
    next(err);
  }
}

export async function markAllNotificationsRead(req: Request, res: Response, next: NextFunction) {
  try {
    await db('notifications').where({ user_id: req.user!.id }).whereNull('read_at').update({ read_at: db.fn.now() });
    ok(res, { ok: true });
  } catch (err) {
    next(err);
  }
}

// ---------- Audit ----------
export async function listAuditLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, pageSize, offset, search } = parsePagination(req);
    let q = db('audit_logs as a').leftJoin('users as u', 'u.id', 'a.actor_id').select('a.*', 'u.name as actor_name', 'u.email as actor_email');
    if (search) {
      q = q.where((b) => {
        b.where('a.action', 'like', `%${search}%`).orWhere('a.entity', 'like', `%${search}%`);
      });
    }
    const total = Number((await q.clone().clearSelect().count({ c: 'a.id' }).first() as any)?.c || 0);
    const rows = await q.orderBy('a.id', 'desc').limit(pageSize).offset(offset);
    paginated(res, rows, total, page, pageSize);
  } catch (err) {
    next(err);
  }
}

// ---------- Positions ----------
export async function listPositions(req: Request, res: Response, next: NextFunction) {
  try {
    let q = db('positions').orderBy('title');
    if (req.query.department_id) q = q.where('department_id', Number(req.query.department_id));
    ok(res, { data: await q });
  } catch (err) {
    next(err);
  }
}

export async function upsertPosition(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      title: z.string().min(2),
      department_id: z.number().int().optional().nullable(),
      description: z.string().optional().nullable(),
      is_active: z.boolean().optional(),
    });
    const data = schema.parse(req.body);
    const id = req.params.id ? Number(req.params.id) : null;
    if (id) {
      await db('positions').where({ id }).update({ ...data, updated_at: db.fn.now() });
      ok(res, { id });
    } else {
      const [newId] = await db('positions').insert(data);
      created(res, { id: newId });
    }
  } catch (err) {
    next(err);
  }
}
