import { Router } from 'express';
import { requireAuth, requireRole, requireCapability } from '../middleware/auth';
import { upload } from '../middleware/upload';
import { uploadPrivate } from '../middleware/uploadPrivate';
import * as admin from '../controllers/adminController';
import * as platform from '../controllers/platformController';
import { authorizedDownload } from '../controllers/filesController';

const router = Router();

router.use(requireAuth);

router.get('/dashboard', requireCapability('dashboard.view'), platform.platformDashboard);
router.get('/dashboard/legacy', admin.dashboardStats);

// CMS — map to capabilities while keeping existing handlers
router.get('/businesses', requireCapability('cms.view'), admin.adminListBusinesses);
router.get('/businesses/:id', requireCapability('cms.view'), admin.adminGetBusiness);
router.post('/businesses', requireCapability('cms.edit'), admin.adminCreateBusiness);
router.put('/businesses/:id', requireCapability('cms.edit'), admin.adminUpdateBusiness);
router.delete('/businesses/:id', requireCapability('cms.edit'), admin.adminDeleteBusiness);

router.get('/insights', requireCapability('cms.view'), admin.adminListInsights);
router.get('/insights/:id', requireCapability('cms.view'), admin.adminGetInsight);
router.post('/insights', requireCapability('cms.edit'), admin.adminCreateInsight);
router.put('/insights/:id', requireCapability('cms.edit'), admin.adminUpdateInsight);
router.delete('/insights/:id', requireCapability('cms.edit'), admin.adminDeleteInsight);

router.get('/sections', requireCapability('cms.view'), admin.adminListSections);
router.post('/sections', requireCapability('cms.edit'), admin.adminUpsertSection);
router.put('/sections/:id', requireCapability('cms.edit'), admin.adminUpsertSection);
router.delete('/sections/:id', requireCapability('cms.edit'), admin.adminDeleteSection);

router.get('/faqs', requireCapability('cms.view'), admin.adminListFaqs);
router.post('/faqs', requireCapability('cms.edit'), admin.adminCreateFaq);
router.put('/faqs/:id', requireCapability('cms.edit'), admin.adminUpdateFaq);
router.delete('/faqs/:id', requireCapability('cms.edit'), admin.adminDeleteFaq);

router.get('/testimonials', requireCapability('cms.view'), admin.adminListTestimonials);
router.post('/testimonials', requireCapability('cms.edit'), admin.adminCreateTestimonial);
router.put('/testimonials/:id', requireCapability('cms.edit'), admin.adminUpdateTestimonial);
router.delete('/testimonials/:id', requireCapability('cms.edit'), admin.adminDeleteTestimonial);

router.get('/team', requireCapability('cms.view'), admin.adminListTeam);
router.post('/team', requireCapability('cms.edit'), admin.adminCreateTeamMember);
router.put('/team/:id', requireCapability('cms.edit'), admin.adminUpdateTeamMember);
router.delete('/team/:id', requireCapability('cms.edit'), admin.adminDeleteTeamMember);

router.get('/enquiries', requireCapability('enquiries.view'), admin.adminListEnquiries);
router.get('/enquiries/:id', requireCapability('enquiries.view'), admin.adminGetEnquiry);
router.patch('/enquiries/:id', requireCapability('enquiries.manage'), admin.adminUpdateEnquiry);
router.post('/enquiries/:id/notes', requireCapability('enquiries.manage'), admin.adminAddEnquiryNote);
router.delete('/enquiries/:id', requireCapability('enquiries.manage'), admin.adminDeleteEnquiry);
router.post('/enquiries/:id/assign', requireCapability('enquiries.manage'), platform.assignEnquiry);
router.post('/enquiries/:id/spam', requireCapability('enquiries.manage'), platform.markEnquirySpam);
router.post('/enquiries/:id/convert-ticket', requireCapability('enquiries.manage'), platform.convertEnquiryToTicket);

router.get('/media', requireCapability('cms.media'), admin.adminListMedia);
router.post('/media', requireCapability('cms.media'), upload.single('file'), admin.adminUploadMedia);
router.delete('/media/:id', requireCapability('cms.media'), admin.adminDeleteMedia);

router.get('/settings', requireCapability('settings.manage', 'cms.view'), admin.adminGetSettings);
router.put('/settings', requireCapability('settings.manage'), admin.adminUpdateSettings);

router.get('/navigation', requireCapability('cms.view'), admin.adminListNav);
router.post('/navigation', requireCapability('cms.edit'), admin.adminCreateNav);
router.put('/navigation/:id', requireCapability('cms.edit'), admin.adminUpdateNav);
router.delete('/navigation/:id', requireCapability('cms.edit'), admin.adminDeleteNav);

router.get('/users', requireCapability('users.view'), platform.listUsersExtended);
router.post('/users', requireRole('super_admin', 'super_administrator'), admin.adminCreateUser);
router.put('/users/:id', requireCapability('users.manage'), admin.adminUpdateUser);
router.put('/users/:id/roles', requireCapability('users.manage'), platform.updateUserRoles);

router.get('/roles', requireCapability('roles.manage', 'users.view'), platform.listRolesAdmin);
router.put('/roles/:id/capabilities', requireCapability('roles.manage'), platform.updateRoleCapabilities);

router.get('/activity', requireCapability('audit.view'), admin.adminListActivity);
router.get('/audit', requireCapability('audit.view'), platform.listAuditLogs);

router.get('/files/:id', authorizedDownload);

// HR
router.get('/departments', requireCapability('departments.manage', 'employees.view'), platform.listDepartments);
router.post('/departments', requireCapability('departments.manage'), platform.upsertDepartment);
router.put('/departments/:id', requireCapability('departments.manage'), platform.upsertDepartment);
router.delete('/departments/:id', requireCapability('departments.manage'), platform.deleteDepartment);

router.get('/positions', requireCapability('departments.manage', 'employees.view'), platform.listPositions);
router.post('/positions', requireCapability('departments.manage'), platform.upsertPosition);
router.put('/positions/:id', requireCapability('departments.manage'), platform.upsertPosition);

router.get('/employees', requireCapability('employees.view'), platform.listEmployees);
router.get('/employees/:id', requireCapability('employees.view'), platform.getEmployee);
router.post('/employees', requireCapability('employees.manage'), platform.upsertEmployee);
router.put('/employees/:id', requireCapability('employees.manage'), platform.upsertEmployee);
router.post(
  '/employees/:id/documents',
  requireCapability('employees.documents'),
  uploadPrivate.single('file'),
  platform.uploadEmployeeDocument
);

router.get('/leave-types', requireCapability('leave.view', 'leave.request'), platform.listLeaveTypes);
router.get('/leave-requests', requireCapability('leave.view', 'leave.request', 'leave.approve'), platform.listLeaveRequests);
router.post('/leave-requests', requireCapability('leave.request', 'leave.approve'), platform.createLeaveRequest);
router.post('/leave-requests/:id/decide', requireCapability('leave.approve'), platform.decideLeaveRequest);

// Recruitment
router.get('/vacancies', requireCapability('jobs.view'), platform.listVacanciesAdmin);
router.post('/vacancies', requireCapability('jobs.manage'), platform.upsertVacancy);
router.put('/vacancies/:id', requireCapability('jobs.manage'), platform.upsertVacancy);

router.get('/applications', requireCapability('applications.view'), platform.listApplications);
router.patch('/applications/:id', requireCapability('applications.manage'), platform.updateApplicationStatus);

// Tickets
router.get('/tickets', requireCapability('tickets.view'), platform.listTickets);
router.get('/tickets/:id', requireCapability('tickets.view'), platform.getTicket);
router.post('/tickets', requireCapability('tickets.view'), platform.createTicket);
router.patch('/tickets/:id', requireCapability('tickets.manage'), platform.updateTicket);
router.post('/tickets/:id/messages', requireCapability('tickets.view'), platform.addTicketMessage);

// Notifications
router.get('/notifications', platform.listNotifications);
router.post('/notifications/read-all', platform.markAllNotificationsRead);
router.post('/notifications/:id/read', platform.markNotificationRead);

export default router;
