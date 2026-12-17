import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '../config/db';
import { AppError } from '../utils/errors';
import { cleanHtml, cleanText } from '../utils/sanitize';
import { logActivity } from '../utils/activity';

function parseJsonField<T>(value: unknown, fallback: T): T {
  if (value == null) return fallback;
  if (typeof value === 'object') return value as T;
  try {
    return JSON.parse(String(value)) as T;
  } catch {
    return fallback;
  }
}

export async function dashboardStats(_req: Request, res: Response, next: NextFunction) {
  try {
    const [enquiryCounts] = await db('enquiries')
      .select(
        db.raw('COUNT(*) as total'),
        db.raw("SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) as new_count"),
        db.raw("SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_count"),
        db.raw("SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_count")
      );

    const [businessCount] = await db('businesses').count({ c: '*' });
    const [insightCount] = await db('insights').count({ c: '*' });
    const [faqCount] = await db('faqs').count({ c: '*' });
    const [mediaCount] = await db('media').count({ c: '*' });

    const recentEnquiries = await db('enquiries').orderBy('created_at', 'desc').limit(8);
    const recentActivity = await db('activity_logs').orderBy('created_at', 'desc').limit(10);

    res.json({
      data: {
        enquiries: {
          total: Number(enquiryCounts?.total || 0),
          new: Number(enquiryCounts?.new_count || 0),
          pending: Number(enquiryCounts?.pending_count || 0),
          completed: Number(enquiryCounts?.completed_count || 0),
        },
        content: {
          businesses: Number(businessCount?.c || 0),
          insights: Number(insightCount?.c || 0),
          faqs: Number(faqCount?.c || 0),
          media: Number(mediaCount?.c || 0),
        },
        recentEnquiries,
        recentActivity,
      },
    });
  } catch (err) {
    next(err);
  }
}

/* ---------- Businesses ---------- */
const businessSchema = z.object({
  slug: z.string().min(2).max(120),
  name: z.string().min(2).max(160),
  sector_label: z.string().min(2).max(120),
  summary: z.string().min(10),
  overview: z.string().min(10),
  focus_items: z.array(z.object({ title: z.string(), description: z.string().optional() })).optional(),
  value_points: z.array(z.string()).optional(),
  sort_order: z.number().int().optional(),
  published: z.boolean().optional(),
  seo_title: z.string().optional().nullable(),
  seo_description: z.string().optional().nullable(),
});

export async function adminListBusinesses(_req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await db('businesses').orderBy('sort_order', 'asc');
    res.json({
      data: rows.map((r) => ({
        ...r,
        focus_items: parseJsonField(r.focus_items, []),
        value_points: parseJsonField(r.value_points, []),
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function adminGetBusiness(req: Request, res: Response, next: NextFunction) {
  try {
    const row = await db('businesses').where({ id: req.params.id }).first();
    if (!row) throw new AppError('Not found', 404);
    res.json({
      data: {
        ...row,
        focus_items: parseJsonField(row.focus_items, []),
        value_points: parseJsonField(row.value_points, []),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function adminCreateBusiness(req: Request, res: Response, next: NextFunction) {
  try {
    const body = businessSchema.parse(req.body);
    const [id] = await db('businesses').insert({
      ...body,
      focus_items: JSON.stringify(body.focus_items || []),
      value_points: JSON.stringify(body.value_points || []),
      published: body.published ?? true,
      sort_order: body.sort_order ?? 0,
    });
    await logActivity(req.user!.id, 'create', 'businesses', id);
    res.status(201).json({ data: { id } });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateBusiness(req: Request, res: Response, next: NextFunction) {
  try {
    const body = businessSchema.partial().parse(req.body);
    const existing = await db('businesses').where({ id: req.params.id }).first();
    if (!existing) throw new AppError('Not found', 404);
    const update: Record<string, unknown> = { ...body, updated_at: db.fn.now() };
    if (body.focus_items) update.focus_items = JSON.stringify(body.focus_items);
    if (body.value_points) update.value_points = JSON.stringify(body.value_points);
    await db('businesses').where({ id: req.params.id }).update(update);
    await logActivity(req.user!.id, 'update', 'businesses', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function adminDeleteBusiness(req: Request, res: Response, next: NextFunction) {
  try {
    const n = await db('businesses').where({ id: req.params.id }).del();
    if (!n) throw new AppError('Not found', 404);
    await logActivity(req.user!.id, 'delete', 'businesses', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

/* ---------- Insights ---------- */
const insightSchema = z.object({
  slug: z.string().min(2),
  title: z.string().min(2),
  category: z.string().min(2),
  excerpt: z.string().min(10),
  body: z.string().min(10),
  cover_media_id: z.number().optional().nullable(),
  published: z.boolean().optional(),
  published_at: z.string().optional().nullable(),
  seo_title: z.string().optional().nullable(),
  seo_description: z.string().optional().nullable(),
  tags: z.string().max(500).optional().nullable(),
  author_id: z.number().int().optional().nullable(),
});

function canPublishCms(user: Express.Request['user']) {
  if (!user) return false;
  if (user.roles?.some((r) => r.slug === 'super_administrator')) return true;
  return user.capabilities?.includes('cms.publish') ?? false;
}

export async function adminListInsights(req: Request, res: Response, next: NextFunction) {
  try {
    const trash = String(req.query.trash || '') === '1';
    let q = db('insights');
    if (trash) q = q.whereNotNull('deleted_at');
    else q = q.whereNull('deleted_at');
    const rows = await q.orderBy('published_at', 'desc');
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
}

export async function adminGetInsight(req: Request, res: Response, next: NextFunction) {
  try {
    const row = await db('insights').where({ id: req.params.id }).first();
    if (!row) throw new AppError('Not found', 404);
    res.json({ data: row });
  } catch (err) {
    next(err);
  }
}

export async function adminCreateInsight(req: Request, res: Response, next: NextFunction) {
  try {
    const body = insightSchema.parse(req.body);
    let published = body.published ?? false;
    if (published && !canPublishCms(req.user)) published = false;
    const [id] = await db('insights').insert({
      ...body,
      body: cleanHtml(body.body),
      excerpt: cleanText(body.excerpt),
      author_id: body.author_id ?? req.user!.id,
      published,
      published_at: published ? body.published_at || db.fn.now() : null,
    });
    await logActivity(req.user!.id, 'create', 'insights', id);
    res.status(201).json({ data: { id } });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateInsight(req: Request, res: Response, next: NextFunction) {
  try {
    const body = insightSchema.partial().parse(req.body);
    const existing = await db('insights').where({ id: req.params.id }).first();
    if (!existing) throw new AppError('Not found', 404);
    const update: Record<string, unknown> = { ...body, updated_at: db.fn.now() };
    if (body.body) update.body = cleanHtml(body.body);
    if (body.excerpt) update.excerpt = cleanText(body.excerpt);
    if (body.published === true && !canPublishCms(req.user)) {
      delete update.published;
    }
    if (body.published === true && canPublishCms(req.user) && !existing.published) {
      update.published_at = body.published_at || db.fn.now();
    }
    await db('insights').where({ id: req.params.id }).update(update);
    await logActivity(req.user!.id, 'update', 'insights', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function adminDeleteInsight(req: Request, res: Response, next: NextFunction) {
  try {
    const hard = String(req.query.hard || '') === '1';
    if (hard) {
      const n = await db('insights').where({ id: req.params.id }).del();
      if (!n) throw new AppError('Not found', 404);
    } else {
      const n = await db('insights').where({ id: req.params.id }).update({ deleted_at: db.fn.now() });
      if (!n) throw new AppError('Not found', 404);
    }
    await logActivity(req.user!.id, 'delete', 'insights', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

/* ---------- Page sections ---------- */
const sectionSchema = z.object({
  page_key: z.string(),
  section_key: z.string(),
  title: z.string().optional().nullable(),
  body: z.string().optional().nullable(),
  meta: z.record(z.string(), z.unknown()).optional(),
  sort_order: z.number().int().optional(),
  published: z.boolean().optional(),
});

export async function adminListSections(req: Request, res: Response, next: NextFunction) {
  try {
    let q = db('page_sections').orderBy(['page_key', 'sort_order']);
    if (req.query.page_key) q = q.where({ page_key: String(req.query.page_key) });
    const rows = await q;
    res.json({ data: rows.map((r) => ({ ...r, meta: parseJsonField(r.meta, {}) })) });
  } catch (err) {
    next(err);
  }
}

export async function adminUpsertSection(req: Request, res: Response, next: NextFunction) {
  try {
    const body = sectionSchema.parse(req.body);
    if (req.params.id) {
      await db('page_sections')
        .where({ id: req.params.id })
        .update({
          ...body,
          meta: JSON.stringify(body.meta || {}),
          updated_at: db.fn.now(),
        });
      await logActivity(req.user!.id, 'update', 'page_sections', req.params.id);
      return res.json({ ok: true });
    }
    const [id] = await db('page_sections').insert({
      ...body,
      meta: JSON.stringify(body.meta || {}),
      published: body.published ?? true,
      sort_order: body.sort_order ?? 0,
    });
    await logActivity(req.user!.id, 'create', 'page_sections', id);
    res.status(201).json({ data: { id } });
  } catch (err) {
    next(err);
  }
}

export async function adminDeleteSection(req: Request, res: Response, next: NextFunction) {
  try {
    const n = await db('page_sections').where({ id: req.params.id }).del();
    if (!n) throw new AppError('Not found', 404);
    await logActivity(req.user!.id, 'delete', 'page_sections', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

/* ---------- FAQs ---------- */
const faqSchema = z.object({
  question: z.string().min(5),
  answer: z.string().min(5),
  category: z.string().optional().nullable(),
  keywords: z.string().max(500).optional().nullable(),
  slug: z.string().max(180).optional().nullable(),
  related_link: z.string().max(255).optional().nullable(),
  related_label: z.string().max(120).optional().nullable(),
  sort_order: z.number().int().optional(),
  published: z.boolean().optional(),
});

function faqSlugify(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 160);
}

export async function adminListFaqs(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json({ data: await db('faqs').orderBy('sort_order', 'asc') });
  } catch (err) {
    next(err);
  }
}

export async function adminCreateFaq(req: Request, res: Response, next: NextFunction) {
  try {
    const body = faqSchema.parse(req.body);
    const slug = body.slug?.trim() || faqSlugify(body.question);
    const [id] = await db('faqs').insert({
      ...body,
      slug,
      answer: cleanText(body.answer),
      question: cleanText(body.question),
      published: body.published ?? true,
      sort_order: body.sort_order ?? 0,
    });
    await logActivity(req.user!.id, 'create', 'faqs', id);
    res.status(201).json({ data: { id } });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateFaq(req: Request, res: Response, next: NextFunction) {
  try {
    const body = faqSchema.partial().parse(req.body);
    const update: Record<string, unknown> = { ...body, updated_at: db.fn.now() };
    if (body.answer) update.answer = cleanText(body.answer);
    if (body.question) {
      update.question = cleanText(body.question);
      if (!body.slug) update.slug = faqSlugify(body.question);
    }
    if (body.slug === '') update.slug = faqSlugify(String(body.question || ''));
    const n = await db('faqs').where({ id: req.params.id }).update(update);
    if (!n) throw new AppError('Not found', 404);
    await logActivity(req.user!.id, 'update', 'faqs', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function adminDeleteFaq(req: Request, res: Response, next: NextFunction) {
  try {
    const n = await db('faqs').where({ id: req.params.id }).del();
    if (!n) throw new AppError('Not found', 404);
    await logActivity(req.user!.id, 'delete', 'faqs', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

/* ---------- Testimonials ---------- */
const testimonialSchema = z.object({
  quote: z.string().min(10),
  author: z.string().min(2),
  role: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  sort_order: z.number().int().optional(),
  published: z.boolean().optional(),
});

export async function adminListTestimonials(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json({ data: await db('testimonials').orderBy('sort_order', 'asc') });
  } catch (err) {
    next(err);
  }
}

export async function adminCreateTestimonial(req: Request, res: Response, next: NextFunction) {
  try {
    const body = testimonialSchema.parse(req.body);
    const [id] = await db('testimonials').insert({
      ...body,
      published: body.published ?? true,
      sort_order: body.sort_order ?? 0,
    });
    await logActivity(req.user!.id, 'create', 'testimonials', id);
    res.status(201).json({ data: { id } });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateTestimonial(req: Request, res: Response, next: NextFunction) {
  try {
    const body = testimonialSchema.partial().parse(req.body);
    const n = await db('testimonials').where({ id: req.params.id }).update({ ...body, updated_at: db.fn.now() });
    if (!n) throw new AppError('Not found', 404);
    await logActivity(req.user!.id, 'update', 'testimonials', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function adminDeleteTestimonial(req: Request, res: Response, next: NextFunction) {
  try {
    const n = await db('testimonials').where({ id: req.params.id }).del();
    if (!n) throw new AppError('Not found', 404);
    await logActivity(req.user!.id, 'delete', 'testimonials', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

/* ---------- Team ---------- */
const optionalUrl = z.string().max(255).optional().nullable().or(z.literal(''));

const teamSchema = z.object({
  name: z.string().min(2).max(120),
  role: z.string().min(2).max(160),
  bio: z.string().min(10),
  photo_url: z.string().optional().nullable(),
  email: z.string().email().optional().nullable().or(z.literal('')),
  linkedin: optionalUrl,
  facebook: optionalUrl,
  youtube: optionalUrl,
  twitter: optionalUrl,
  instagram: optionalUrl,
  github: optionalUrl,
  sort_order: z.number().int().optional(),
  published: z.boolean().optional(),
});

function normalizeTeamSocials(body: z.infer<typeof teamSchema> | Partial<z.infer<typeof teamSchema>>) {
  const fields = ['email', 'linkedin', 'facebook', 'youtube', 'twitter', 'instagram', 'github', 'photo_url'] as const;
  const out: Record<string, unknown> = {};
  for (const key of fields) {
    if (key in body) {
      const value = body[key];
      out[key] = value === '' || value == null ? null : value;
    }
  }
  return out;
}

export async function adminListTeam(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json({ data: await db('team_members').orderBy('sort_order', 'asc') });
  } catch (err) {
    next(err);
  }
}

export async function adminCreateTeamMember(req: Request, res: Response, next: NextFunction) {
  try {
    const body = teamSchema.parse(req.body);
    const [id] = await db('team_members').insert({
      ...body,
      ...normalizeTeamSocials(body),
      published: body.published ?? true,
      sort_order: body.sort_order ?? 0,
    });
    await logActivity(req.user!.id, 'create', 'team_members', id);
    res.status(201).json({ data: { id } });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateTeamMember(req: Request, res: Response, next: NextFunction) {
  try {
    const body = teamSchema.partial().parse(req.body);
    const update: Record<string, unknown> = {
      ...body,
      ...normalizeTeamSocials(body),
      updated_at: db.fn.now(),
    };
    const n = await db('team_members').where({ id: req.params.id }).update(update);
    if (!n) throw new AppError('Not found', 404);
    await logActivity(req.user!.id, 'update', 'team_members', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function adminDeleteTeamMember(req: Request, res: Response, next: NextFunction) {
  try {
    const n = await db('team_members').where({ id: req.params.id }).del();
    if (!n) throw new AppError('Not found', 404);
    await logActivity(req.user!.id, 'delete', 'team_members', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

/* ---------- Enquiries ---------- */
export async function adminListEnquiries(req: Request, res: Response, next: NextFunction) {
  try {
    let q = db('enquiries').orderBy('created_at', 'desc');
    if (req.query.status) q = q.where({ status: String(req.query.status) });
    if (req.query.q) {
      const term = `%${String(req.query.q)}%`;
      q = q.andWhere((builder) => {
        builder
          .where('name', 'like', term)
          .orWhere('email', 'like', term)
          .orWhere('subject', 'like', term)
          .orWhere('business_division', 'like', term);
      });
    }
    const rows = await q.limit(200);
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
}

export async function adminGetEnquiry(req: Request, res: Response, next: NextFunction) {
  try {
    const row = await db('enquiries').where({ id: req.params.id }).first();
    if (!row) throw new AppError('Not found', 404);
    const notes = await db('enquiry_notes as n')
      .leftJoin('users as u', 'u.id', 'n.admin_id')
      .where('n.enquiry_id', row.id)
      .select('n.*', 'u.name as admin_name')
      .orderBy('n.created_at', 'desc');
    res.json({ data: { ...row, notes } });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateEnquiry(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      status: z.enum(['new', 'pending', 'in_progress', 'completed', 'archived']).optional(),
    });
    const body = schema.parse(req.body);
    const n = await db('enquiries').where({ id: req.params.id }).update({ ...body, updated_at: db.fn.now() });
    if (!n) throw new AppError('Not found', 404);
    await logActivity(req.user!.id, 'update', 'enquiries', req.params.id, body);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function adminAddEnquiryNote(req: Request, res: Response, next: NextFunction) {
  try {
    const { note } = z.object({ note: z.string().min(1) }).parse(req.body);
    const enquiry = await db('enquiries').where({ id: req.params.id }).first();
    if (!enquiry) throw new AppError('Not found', 404);
    const [id] = await db('enquiry_notes').insert({
      enquiry_id: enquiry.id,
      admin_id: req.user!.id,
      note: cleanText(note),
    });
    res.status(201).json({ data: { id } });
  } catch (err) {
    next(err);
  }
}

export async function adminDeleteEnquiry(req: Request, res: Response, next: NextFunction) {
  try {
    await db('enquiry_notes').where({ enquiry_id: req.params.id }).del();
    const n = await db('enquiries').where({ id: req.params.id }).del();
    if (!n) throw new AppError('Not found', 404);
    await logActivity(req.user!.id, 'delete', 'enquiries', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

/* ---------- Media ---------- */
export async function adminListMedia(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json({ data: await db('media').orderBy('created_at', 'desc') });
  } catch (err) {
    next(err);
  }
}

export async function adminUploadMedia(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) throw new AppError('No file uploaded', 400);
    const [id] = await db('media').insert({
      filename: req.file.filename,
      original_name: req.file.originalname,
      path: `/uploads/${req.file.filename}`,
      mime: req.file.mimetype,
      size: req.file.size,
      alt: cleanText(String(req.body.alt || '')),
      uploaded_by: req.user!.id,
    });
    await logActivity(req.user!.id, 'upload', 'media', id);
    const row = await db('media').where({ id }).first();
    res.status(201).json({ data: row });
  } catch (err) {
    next(err);
  }
}

export async function adminDeleteMedia(req: Request, res: Response, next: NextFunction) {
  try {
    const row = await db('media').where({ id: req.params.id }).first();
    if (!row) throw new AppError('Not found', 404);
    await db('media').where({ id: req.params.id }).del();
    await logActivity(req.user!.id, 'delete', 'media', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

/* ---------- Settings ---------- */
export async function adminGetSettings(_req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await db('settings').select('key', 'value');
    const settings: Record<string, unknown> = {};
    for (const row of rows) settings[row.key] = parseJsonField(row.value, row.value);
    res.json({ data: settings });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateSettings(req: Request, res: Response, next: NextFunction) {
  try {
    const body = z.record(z.string(), z.unknown()).parse(req.body);
    for (const [key, value] of Object.entries(body)) {
      const existing = await db('settings').where({ key }).first();
      if (existing) {
        await db('settings').where({ key }).update({ value: JSON.stringify(value), updated_at: db.fn.now() });
      } else {
        await db('settings').insert({ key, value: JSON.stringify(value) });
      }
    }
    await logActivity(req.user!.id, 'update', 'settings', null, { keys: Object.keys(body) });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

/* ---------- Navigation ---------- */
const navSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  parent_id: z.number().optional().nullable(),
  location: z.enum(['header', 'footer']),
  sort_order: z.number().int().optional(),
  published: z.boolean().optional(),
});

export async function adminListNav(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json({ data: await db('navigation_items').orderBy(['location', 'sort_order']) });
  } catch (err) {
    next(err);
  }
}

export async function adminCreateNav(req: Request, res: Response, next: NextFunction) {
  try {
    const body = navSchema.parse(req.body);
    const [id] = await db('navigation_items').insert({
      ...body,
      published: body.published ?? true,
      sort_order: body.sort_order ?? 0,
    });
    await logActivity(req.user!.id, 'create', 'navigation_items', id);
    res.status(201).json({ data: { id } });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateNav(req: Request, res: Response, next: NextFunction) {
  try {
    const body = navSchema.partial().parse(req.body);
    const n = await db('navigation_items').where({ id: req.params.id }).update({ ...body, updated_at: db.fn.now() });
    if (!n) throw new AppError('Not found', 404);
    await logActivity(req.user!.id, 'update', 'navigation_items', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function adminDeleteNav(req: Request, res: Response, next: NextFunction) {
  try {
    const n = await db('navigation_items').where({ id: req.params.id }).del();
    if (!n) throw new AppError('Not found', 404);
    await logActivity(req.user!.id, 'delete', 'navigation_items', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

/* ---------- Users ---------- */
const userSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8).optional(),
  role: z.enum(['super_admin', 'admin']).optional(),
  is_active: z.boolean().optional(),
});

export async function adminListUsers(_req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await db('users').select('id', 'name', 'email', 'role', 'is_active', 'created_at', 'updated_at');
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
}

export async function adminCreateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const body = userSchema.extend({ password: z.string().min(8) }).parse(req.body);
    const exists = await db('users').where({ email: body.email.toLowerCase() }).first();
    if (exists) throw new AppError('Email already in use', 400);
    const password_hash = await bcrypt.hash(body.password, 12);
    const [id] = await db('users').insert({
      name: body.name,
      email: body.email.toLowerCase(),
      password_hash,
      role: body.role || 'admin',
      is_active: body.is_active ?? true,
    });
    await logActivity(req.user!.id, 'create', 'users', id);
    res.status(201).json({ data: { id } });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const body = userSchema.parse(req.body);
    const existing = await db('users').where({ id: req.params.id }).first();
    if (!existing) throw new AppError('Not found', 404);
    const update: Record<string, unknown> = {
      name: body.name,
      email: body.email.toLowerCase(),
      updated_at: db.fn.now(),
    };
    if (body.role) update.role = body.role;
    if (body.is_active !== undefined) update.is_active = body.is_active;
    if (body.password) update.password_hash = await bcrypt.hash(body.password, 12);
    await db('users').where({ id: req.params.id }).update(update);
    await logActivity(req.user!.id, 'update', 'users', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function adminListActivity(_req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await db('activity_logs as a')
      .leftJoin('users as u', 'u.id', 'a.admin_id')
      .select('a.*', 'u.name as admin_name', 'u.email as admin_email')
      .orderBy('a.created_at', 'desc')
      .limit(100);
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
}
