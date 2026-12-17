import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as publicController from '../controllers/publicController';
import * as platform from '../controllers/platformController';
import { optionalAuth } from '../middleware/auth';
import { uploadPrivate } from '../middleware/uploadPrivate';

const router = Router();

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many enquiries. Please try again later.' },
});

const applyLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many applications. Please try again later.' },
});

router.get('/businesses', publicController.listBusinesses);
router.get('/businesses/:slug', publicController.getBusiness);
router.get('/insights', publicController.listInsights);
router.get('/insights/:slug', publicController.getInsight);
router.get('/pages/:key', publicController.getPageSections);
router.get('/faqs', publicController.listFaqs);
router.get('/testimonials', publicController.listTestimonials);
router.get('/team', publicController.listTeam);
router.get('/settings/public', publicController.getPublicSettings);
router.get('/navigation', publicController.getNavigation);
router.post('/enquiries', enquiryLimiter, publicController.createEnquiry);
router.get('/sitemap-data', publicController.sitemapData);

router.get('/careers', platform.publicListCareers);
router.get('/careers/:slug', platform.publicGetCareer);
router.post(
  '/careers/:slug/apply',
  applyLimiter,
  optionalAuth,
  uploadPrivate.single('cv'),
  platform.publicApply
);

export default router;
