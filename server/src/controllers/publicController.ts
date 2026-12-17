import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { db } from '../config/db';
import { AppError } from '../utils/errors';
import { cleanText } from '../utils/sanitize';

function parseJsonField<T>(value: unknown, fallback: T): T {
  if (value == null) return fallback;
  if (typeof value === 'object') return value as T;
  try {
    return JSON.parse(String(value)) as T;
  } catch {
    return fallback;
  }
}

export async function listBusinesses(_req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await db('businesses').where({ published: true }).orderBy('sort_order', 'asc');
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

export async function getBusiness(req: Request, res: Response, next: NextFunction) {
  try {
    const row = await db('businesses').where({ slug: req.params.slug, published: true }).first();
    if (!row) throw new AppError('Business not found', 404);
    const related = await db('businesses')
      .where({ published: true })
      .whereNot({ id: row.id })
      .orderBy('sort_order', 'asc')
      .limit(3);
    res.json({
      data: {
        ...row,
        focus_items: parseJsonField(row.focus_items, []),
        value_points: parseJsonField(row.value_points, []),
      },
      related,
    });
  } catch (err) {
    next(err);
  }
}

export async function listInsights(_req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await db('insights')
      .where({ published: true })
      .whereNull('deleted_at')
      .orderBy('published_at', 'desc')
      .select('id', 'slug', 'title', 'category', 'excerpt', 'published_at', 'seo_title', 'tags');
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
}

export async function getInsight(req: Request, res: Response, next: NextFunction) {
  try {
    const row = await db('insights').where({ slug: req.params.slug, published: true }).whereNull('deleted_at').first();
    if (!row) throw new AppError('Insight not found', 404);
    res.json({ data: row });
  } catch (err) {
    next(err);
  }
}

export async function getPageSections(req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await db('page_sections')
      .where({ page_key: req.params.key, published: true })
      .orderBy('sort_order', 'asc');
    res.json({
      data: rows.map((r) => ({
        ...r,
        meta: parseJsonField(r.meta, {}),
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function listFaqs(_req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await db('faqs')
      .where({ published: true })
      .orderBy('sort_order', 'asc')
      .select(
        'id',
        'question',
        'answer',
        'category',
        'slug',
        'keywords',
        'related_link',
        'related_label',
        'sort_order',
        'updated_at'
      );
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
}

export async function listTestimonials(_req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await db('testimonials').where({ published: true }).orderBy('sort_order', 'asc');
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
}

export async function listTeam(_req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await db('team_members').where({ published: true }).orderBy('sort_order', 'asc');
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
}

export async function getPublicSettings(_req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await db('settings').select('key', 'value');
    const settings: Record<string, unknown> = {};
    for (const row of rows) {
      settings[row.key] = parseJsonField(row.value, row.value);
    }
    res.json({ data: settings });
  } catch (err) {
    next(err);
  }
}

export async function getNavigation(req: Request, res: Response, next: NextFunction) {
  try {
    const location = (req.query.location as string) || undefined;
    let q = db('navigation_items').where({ published: true }).orderBy('sort_order', 'asc');
    if (location) q = q.andWhere({ location });
    const rows = await q;
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
}

const enquirySchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().max(40).optional().nullable(),
  organization: z.string().max(160).optional().nullable(),
  business_division: z.string().min(1).max(120),
  enquiry_type: z.string().min(1).max(80),
  subject: z.string().min(2).max(200),
  message: z.string().min(10).max(5000),
  privacy_accepted: z.boolean().refine((v) => v === true, 'Privacy consent is required'),
  website: z.string().max(200).optional().nullable(), // honeypot
});

export async function createEnquiry(req: Request, res: Response, next: NextFunction) {
  try {
    const body = enquirySchema.parse(req.body);
    // Honeypot: pretend success, do not store as real enquiry (or mark spam)
    if (body.website && String(body.website).trim()) {
      return res.status(201).json({ data: { id: 0 }, message: 'Enquiry submitted successfully' });
    }
    const [id] = await db('enquiries').insert({
      name: cleanText(body.name),
      email: body.email.toLowerCase(),
      phone: body.phone ? cleanText(body.phone) : null,
      organization: body.organization ? cleanText(body.organization) : null,
      business_division: cleanText(body.business_division),
      enquiry_type: cleanText(body.enquiry_type),
      subject: cleanText(body.subject),
      message: cleanText(body.message),
      status: 'new',
      privacy_accepted: true,
      is_spam: false,
      ip: req.ip || null,
    });
    try {
      const { notifyUsersWithCapability } = await import('../services/notifications');
      await notifyUsersWithCapability('enquiries.view', {
        type: 'new_enquiry',
        title: 'New enquiry',
        body: `${body.name}: ${body.subject}`,
        link: '/admin/enquiries',
      });
    } catch {
      /* notifications table may be missing before migrate */
    }
    res.status(201).json({ data: { id }, message: 'Enquiry submitted successfully' });
  } catch (err) {
    next(err);
  }
}

export async function sitemapData(_req: Request, res: Response, next: NextFunction) {
  try {
    const [businesses, insights] = await Promise.all([
      db('businesses').where({ published: true }).select('slug', 'updated_at'),
      db('insights').where({ published: true }).whereNull('deleted_at').select('slug', 'updated_at', 'published_at'),
    ]);
    res.json({
      data: {
        static: ['/', '/about', '/businesses', '/team', '/insights', '/careers', '/contact', '/faq', '/privacy', '/terms'],
        businesses,
        insights,
      },
    });
  } catch (err) {
    next(err);
  }
}
