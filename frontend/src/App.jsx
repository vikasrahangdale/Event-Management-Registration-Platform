import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { AppDataProvider } from './context/AppDataContext';
import ProtectedRoute from './routes/ProtectedRoute';

import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import AdminLayout from './layouts/AdminLayout';

import OrganizationLoginPage from './pages/auth/OrganizationLoginPage';
import OrganizationSignupPage from './pages/auth/OrganizationSignupPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import AdminLoginPage from './pages/auth/AdminLoginPage';

import PublicHomePage from './pages/public/PublicHomePage';
import PublicEventPage from './pages/public/PublicEventPage';
import EventRegistrationPage from './pages/public/EventRegistrationPage';
import RegistrationSuccessPage from './pages/public/RegistrationSuccessPage';

import OrgOverviewPage from './pages/organization/OrgOverviewPage';
import EventsListPage from './pages/organization/EventsListPage';
import OrgAnalyticsPage from './pages/organization/OrgAnalyticsPage';
import OrgProfilePage from './pages/organization/OrgProfilePage';
import OrgSettingsPage from './pages/organization/OrgSettingsPage';

import EventWizardPage from './pages/events/EventWizardPage';
import EventDetailDashboardPage from './pages/events/EventDetailDashboardPage';
import LandingPageBuilderPage from './pages/events/LandingPageBuilderPage';
import RegistrationFormBuilderPage from './pages/events/RegistrationFormBuilderPage';
import TicketManagementPage from './pages/events/TicketManagementPage';

import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminOrganizationsPage from './pages/admin/AdminOrganizationsPage';
import AdminEventsPage from './pages/admin/AdminEventsPage';
import AdminRegistrationsPage from './pages/admin/AdminRegistrationsPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminReportedEventsPage from './pages/admin/AdminReportedEventsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

import EmptyState from './components/common/EmptyState';

function ThemedToaster() {
  const { isDark } = useTheme();
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        style: {
          background: isDark ? '#183037' : '#FFFFFF',
          color: isDark ? '#FFF3C8' : '#17323A',
          border: isDark ? '1px solid #2F5965' : '1px solid #E5CB90',
          borderRadius: '14px',
          fontSize: '14px',
          padding: '12px 16px',
        },
        success: {
          iconTheme: { primary: '#34A99D', secondary: '#FFFFFF' },
        },
      }}
    />
  );
}

function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[var(--bg-primary)]">
      <div className="max-w-md w-full">
        <EmptyState
          title="404 — Page Not Found"
          description="The page you requested does not exist on EventPulse."
          action={
            <Link to="/" className="btn btn-primary btn-md">
              Return Home
            </Link>
          }
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppDataProvider>
          <BrowserRouter>
            <ThemedToaster />
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<PublicHomePage />} />
                <Route path="/event/:slug" element={<PublicEventPage />} />
                <Route path="/event/:slug/register" element={<EventRegistrationPage />} />
                <Route path="/registration/success/:registrationId" element={<RegistrationSuccessPage />} />
              </Route>

              <Route path="/login" element={<OrganizationLoginPage />} />
              <Route path="/signup" element={<OrganizationSignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRole="organization">
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<OrgOverviewPage />} />
                <Route path="events" element={<EventsListPage />} />
                <Route path="events/create" element={<EventWizardPage />} />
                <Route path="events/:id" element={<EventDetailDashboardPage />} />
                <Route path="events/:id/edit" element={<EventWizardPage />} />
                <Route path="events/:id/landing-page" element={<LandingPageBuilderPage />} />
                <Route path="events/:id/registration-form" element={<RegistrationFormBuilderPage />} />
                <Route path="events/:id/tickets" element={<TicketManagementPage />} />
                <Route path="events/:id/participants" element={<EventDetailDashboardPage />} />
                <Route path="analytics" element={<OrgAnalyticsPage />} />
                <Route path="profile" element={<OrgProfilePage />} />
                <Route path="settings" element={<OrgSettingsPage />} />
              </Route>

              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="dashboard" element={<AdminOverviewPage />} />
                <Route path="organizations" element={<AdminOrganizationsPage />} />
                <Route path="events" element={<AdminEventsPage />} />
                <Route path="registrations" element={<AdminRegistrationsPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
                <Route path="reported-events" element={<AdminReportedEventsPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </AppDataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
