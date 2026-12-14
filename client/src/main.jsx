import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './index.css';
import { AuthProvider, ThemeProvider, useAuth } from './lib/api';
import { AppLayout, PublicLayout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { ServicesPage } from './pages/ServicesPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { BusinessesPage, ProfessionalsPage, ProviderProfilePage } from './pages/MarketplaceDirectoryPages';
import { PostProjectPage } from './pages/PostProjectPage';
import { AboutPage, ContactPage, HowItWorksPage } from './pages/InfoPages';
import { DashboardOverview } from './pages/DashboardOverview';
import { BookingDetailPage, BookingsListPage } from './pages/BookingsPages';
import { ContractDetailPage, ContractsListPage, ProjectDetailPage, ProjectsListPage } from './pages/ProjectsContractsPages';
import { AvailabilityPage, MyServicesPage } from './pages/ProviderWorkspacePages';
import {
  CancellationsPage,
  ChatPage,
  ComplaintsPage,
  FavoritesPage,
  NotificationsPage,
  ProfileSettingsPage,
  SupportHelpPage,
  WalletPaymentsPage,
} from './pages/AccountWorkspacePages';
import { AdminBookingsPage, AdminCategoriesPage, AdminMessagesPage, AdminUsersPage } from './pages/AdminPages';

function RoleGuard({ roles, children }) {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) {
    return (
      <div className="sb-card p-8 text-center space-y-2">
        <p className="font-extrabold">This page is reserved for {roles.join(' / ')} accounts.</p>
      </div>
    );
  }
  return children;
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<LandingPage />} />
              <Route path="services" element={<ServicesPage />} />
              <Route path="services/:id" element={<ServiceDetailPage />} />
              <Route path="professionals" element={<ProfessionalsPage />} />
              <Route path="professionals/:id" element={<ProviderProfilePage />} />
              <Route path="businesses" element={<BusinessesPage />} />
              <Route path="post-project" element={<PostProjectPage />} />
              <Route path="how-it-works" element={<HowItWorksPage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="contact" element={<ContactPage />} />
            </Route>

            <Route path="login" element={<AuthPage defaultMode="login" />} />
            <Route path="register" element={<AuthPage defaultMode="register" />} />

            <Route path="app" element={<AppLayout />}>
              <Route index element={<DashboardOverview />} />
              <Route path="services" element={<RoleGuard roles={['business', 'professional']}><MyServicesPage /></RoleGuard>} />
              <Route path="availability" element={<RoleGuard roles={['business', 'professional']}><AvailabilityPage /></RoleGuard>} />
              <Route path="bookings" element={<BookingsListPage />} />
              <Route path="bookings/:id" element={<BookingDetailPage />} />
              <Route path="projects" element={<ProjectsListPage />} />
              <Route path="projects/:id" element={<ProjectDetailPage />} />
              <Route path="new-project" element={<RoleGuard roles={['customer', 'business']}><PostProjectPage /></RoleGuard>} />
              <Route path="contracts" element={<ContractsListPage />} />
              <Route path="contracts/:id" element={<ContractDetailPage />} />
              <Route path="favorites" element={<FavoritesPage />} />
              <Route path="chat" element={<ChatPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="cancellations" element={<CancellationsPage />} />
              <Route path="complaints" element={<ComplaintsPage />} />
              <Route path="payments" element={<WalletPaymentsPage />} />
              <Route path="profile" element={<ProfileSettingsPage />} />
              <Route path="support" element={<SupportHelpPage />} />
              <Route path="users" element={<RoleGuard roles={['admin']}><AdminUsersPage /></RoleGuard>} />
              <Route path="categories" element={<RoleGuard roles={['admin']}><AdminCategoriesPage /></RoleGuard>} />
              <Route path="admin-bookings" element={<RoleGuard roles={['admin']}><AdminBookingsPage /></RoleGuard>} />
              <Route path="messages" element={<RoleGuard roles={['admin']}><AdminMessagesPage /></RoleGuard>} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>
);
