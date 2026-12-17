import { Navigate, Route, Routes } from 'react-router-dom';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { BusinessesPage } from './pages/BusinessesPage';
import { BusinessDetailPage } from './pages/BusinessDetailPage';
import { InsightsPage } from './pages/InsightsPage';
import { InsightDetailPage } from './pages/InsightDetailPage';
import { ContactPage } from './pages/ContactPage';
import { FaqPage } from './pages/FaqPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsOfUsePage } from './pages/TermsOfUsePage';
import { TeamPage } from './pages/TeamPage';
import { CareersPage } from './pages/CareersPage';
import { CareersDetailPage } from './pages/CareersDetailPage';
import {
  ForgotPasswordPage,
  InviteAcceptPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
  VerifyEmailPage,
} from './pages/auth/AuthPages';
import { Dashboard } from './admin/Dashboard';
import { EnquiriesAdmin } from './admin/EnquiriesAdmin';
import { BusinessesAdmin } from './admin/BusinessesAdmin';
import { TeamAdmin } from './admin/TeamAdmin';
import { InsightsAdmin, FaqsAdmin, TestimonialsAdmin, SectionsAdmin } from './admin/SimpleCrudAdmin';
import {
  MediaAdmin,
  SettingsAdmin,
  NavigationAdmin,
  UsersAdmin,
  ActivityAdmin,
} from './admin/MediaSettingsUsers';
import { DepartmentsAdmin, EmployeesAdmin, LeaveAdmin } from './admin/HrAdmin';
import { VacanciesAdmin, ApplicationsAdmin } from './admin/RecruitAdmin';
import { TicketsAdmin } from './admin/TicketsAdmin';
import { RolesAdmin } from './admin/RolesAdmin';
import { NotificationsAdmin } from './admin/NotificationsAdmin';
import { AuditAdmin } from './admin/AuditAdmin';
import { CapabilityGate } from './admin/ui';
import { AuthProvider } from './context/AuthContext';
import { PageLoader } from './components/PageLoader';

export default function App() {
  return (
    <AuthProvider>
      <PageLoader />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="businesses" element={<BusinessesPage />} />
          <Route path="businesses/:slug" element={<BusinessDetailPage />} />
          <Route path="team" element={<TeamPage />} />
          <Route path="insights" element={<InsightsPage />} />
          <Route path="insights/:slug" element={<InsightDetailPage />} />
          <Route path="careers" element={<CareersPage />} />
          <Route path="careers/:slug" element={<CareersDetailPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="faq" element={<FaqPage />} />
          <Route path="privacy" element={<PrivacyPolicyPage />} />
          <Route path="terms" element={<TermsOfUsePage />} />
        </Route>

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/invite/:token" element={<InviteAcceptPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/admin/login" element={<Navigate to="/login" replace />} />

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<CapabilityGate anyOf={['dashboard.view']}><Dashboard /></CapabilityGate>} />
          <Route path="enquiries" element={<CapabilityGate anyOf={['enquiries.view']}><EnquiriesAdmin /></CapabilityGate>} />
          <Route path="tickets" element={<CapabilityGate anyOf={['tickets.view']}><TicketsAdmin /></CapabilityGate>} />
          <Route path="tickets/:id" element={<CapabilityGate anyOf={['tickets.view']}><TicketsAdmin /></CapabilityGate>} />
          <Route path="businesses" element={<CapabilityGate anyOf={['cms.view']}><BusinessesAdmin /></CapabilityGate>} />
          <Route path="team" element={<CapabilityGate anyOf={['cms.view']}><TeamAdmin /></CapabilityGate>} />
          <Route path="insights" element={<CapabilityGate anyOf={['cms.view']}><InsightsAdmin /></CapabilityGate>} />
          <Route path="sections" element={<CapabilityGate anyOf={['cms.view']}><SectionsAdmin /></CapabilityGate>} />
          <Route path="faqs" element={<CapabilityGate anyOf={['cms.view']}><FaqsAdmin /></CapabilityGate>} />
          <Route path="testimonials" element={<CapabilityGate anyOf={['cms.view']}><TestimonialsAdmin /></CapabilityGate>} />
          <Route path="media" element={<CapabilityGate anyOf={['cms.media']}><MediaAdmin /></CapabilityGate>} />
          <Route path="navigation" element={<CapabilityGate anyOf={['cms.view']}><NavigationAdmin /></CapabilityGate>} />
          <Route path="settings" element={<CapabilityGate anyOf={['settings.manage', 'cms.view']}><SettingsAdmin /></CapabilityGate>} />
          <Route path="departments" element={<CapabilityGate anyOf={['departments.manage', 'employees.view']}><DepartmentsAdmin /></CapabilityGate>} />
          <Route path="employees" element={<CapabilityGate anyOf={['employees.view']}><EmployeesAdmin /></CapabilityGate>} />
          <Route path="leave" element={<CapabilityGate anyOf={['leave.view', 'leave.request', 'leave.approve']}><LeaveAdmin /></CapabilityGate>} />
          <Route path="vacancies" element={<CapabilityGate anyOf={['jobs.view']}><VacanciesAdmin /></CapabilityGate>} />
          <Route path="applications" element={<CapabilityGate anyOf={['applications.view']}><ApplicationsAdmin /></CapabilityGate>} />
          <Route path="users" element={<CapabilityGate anyOf={['users.view', 'users.manage']}><UsersAdmin /></CapabilityGate>} />
          <Route path="roles" element={<CapabilityGate anyOf={['roles.manage', 'users.view']}><RolesAdmin /></CapabilityGate>} />
          <Route path="audit" element={<CapabilityGate anyOf={['audit.view']}><AuditAdmin /></CapabilityGate>} />
          <Route path="activity" element={<CapabilityGate anyOf={['audit.view']}><ActivityAdmin /></CapabilityGate>} />
          <Route path="notifications" element={<NotificationsAdmin />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
