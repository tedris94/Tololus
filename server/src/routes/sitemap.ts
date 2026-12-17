import { Router, Request, Response } from 'express';
import { db } from '../config/db';
import { env } from '../config/env';

const router = Router();

router.get('/sitemap.xml', async (_req: Request, res: Response) => {
  try {
    const base = env.clientUrl.replace(/\/$/, '');
    const [businesses, insights] = await Promise.all([
      db('businesses').where({ published: true }).select('slug', 'updated_at'),
      db('insights').where({ published: true }).select('slug', 'updated_at'),
    ]);

    const staticPaths = ['/', '/about', '/businesses', '/team', '/insights', '/contact', '/faq', '/privacy', '/terms'];
    const urls = [
      ...staticPaths.map((p) => ({ loc: `${base}${p}`, lastmod: new Date().toISOString() })),
      ...businesses.map((b) => ({
        loc: `${base}/businesses/${b.slug}`,
        lastmod: new Date(b.updated_at || Date.now()).toISOString(),
      })),
      ...insights.map((i) => ({
        loc: `${base}/insights/${i.slug}`,
        lastmod: new Date(i.updated_at || Date.now()).toISOString(),
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.type('application/xml').send(xml);
  } catch (err) {
    console.error(err);
    res.status(500).send('Sitemap unavailable');
  }
});

export default router;
