
import { lazy, Suspense, useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'

import {
  ProtectedRoute,
  AdminRoute,
  GuestRoute
} from './RouteGuards'

import { StartupSplash } from './StartupSplash'
import { PwaPrompts } from './PwaPrompts'

import UserLayout from './UserLayout'
import AuthLayout from './AuthLayout'
import AdminLayout from './AdminLayout'

import LoginPage from './LoginPage'
import RegisterPage from './RegisterPage'
import ForgotPasswordPage from './ForgotPasswordPage'
import VerifyEmailPage from './VerifyEmailPage'
import UpdatePasswordPage from './UpdatePasswordPage'
import VerifiedPage from './VerifiedPage'
import RestrictedPage from './RestrictedPage'
import LegalDocumentPage from './LegalDocumentPage'
import NotFoundPage from './NotFoundPage'

// USER PAGES
const DashboardPage = lazy(() => import('./DashboardPage'))
const CampaignsPage = lazy(() => import('./CampaignsPage'))
const CampaignDetailsPage = lazy(() => import('./CampaignDetailsPage'))
const AddLeadPage = lazy(() => import('./AddLeadPage'))
const LeadsPage = lazy(() => import('./LeadsPage'))
const LeadDetailsPage = lazy(() => import('./LeadDetailsPage'))
const WalletPage = lazy(() => import('./WalletPage'))
const WithdrawalsPage = lazy(() => import('./WithdrawalsPage'))
const BankDetailsPage = lazy(() => import('./BankDetailsPage'))
const ReferralPage = lazy(() => import('./ReferralPage'))
const NotificationsPage = lazy(() => import('./NotificationsPage'))
const ProfilePage = lazy(() => import('./ProfilePage'))
const EditProfilePage = lazy(() => import('./EditProfilePage'))
const SecurityPage = lazy(() => import('./SecurityPage'))
const SupportPage = lazy(() => import('./SupportPage'))
const FaqPage = lazy(() => import('./FaqPage'))
const SupportChatPage = lazy(() => import('./SupportChatPage'))
const LegalIndexPage = lazy(() => import('./LegalIndexPage'))

// ADMIN PAGES
const AdminDashboardPage = lazy(() => import('./AdminDashboardPage'))
const AdminCampaignsPage = lazy(() => import('./AdminCampaignsPage'))
const AdminCampaignEditorPage = lazy(() => import('./AdminCampaignEditorPage'))
const AdminLeadsPage = lazy(() => import('./AdminLeadsPage'))
const AdminUsersPage = lazy(() => import('./AdminUsersPage'))
const AdminReferralsPage = lazy(() => import('./AdminReferralsPage'))
const AdminWalletPage = lazy(() => import('./AdminWalletPage'))
const AdminWithdrawalsPage = lazy(() => import('./AdminWithdrawalsPage'))
const AdminNotificationsPage = lazy(() => import('./AdminNotificationsPage'))
const AdminSupportPage = lazy(() => import('./AdminSupportPage'))
const AdminSettingsPage = lazy(() => import('./AdminSettingsPage'))

function RouteLoader() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <span
        className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-gold-500"
        aria-label="Loading page"
      />
    </div>
  )
}

export default function App() {
  const [splash, setSplash] = useState(
    () => !sessionStorage.getItem('spl-splash-seen')
  )

  useEffect(() => {
    if (!splash) return

    const timer = setTimeout(() => {
      sessionStorage.setItem('spl-splash-seen', '1')
      setSplash(false)
    }, 900)

    return () => clearTimeout(timer)
  }, [splash])

  if (splash) return <StartupSplash />

  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>

        <Route
          path="/legal/:slug"
          element={<LegalDocumentPage />}
        />

        <Route
          path="/account-restricted"
          element={<RestrictedPage />}
        />

        {/* GUEST ROUTES */}
        <Route element={<GuestRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
          </Route>
        </Route>

        {/* AUTH ROUTES */}
        <Route element={<AuthLayout />}>
          <Route path="/auth/update-password" element={<UpdatePasswordPage />} />
          <Route path="/auth/verified" element={<VerifiedPage />} />
        </Route>

        {/* PARTNER APPLICATION */}
        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<UserLayout />}>

            <Route index element={<DashboardPage />} />

            <Route path="offers" element={<CampaignsPage />} />
            <Route path="offers/:id" element={<CampaignDetailsPage />} />
            <Route path="offers/:id/add-lead" element={<AddLeadPage />} />

            <Route path="leads" element={<LeadsPage />} />
            <Route path="leads/:id" element={<LeadDetailsPage />} />

            <Route path="wallet" element={<WalletPage />} />
            <Route path="withdraw" element={<WithdrawalsPage />} />
            <Route path="bank-details" element={<BankDetailsPage />} />

            <Route path="referrals" element={<ReferralPage />} />
            <Route path="notifications" element={<NotificationsPage />} />

            <Route path="profile" element={<ProfilePage />} />
            <Route path="profile/edit" element={<EditProfilePage />} />
            <Route path="security" element={<SecurityPage />} />

            <Route path="support" element={<SupportPage />} />
            <Route path="support/faqs/:category" element={<FaqPage />} />
            <Route path="support/chat" element={<SupportChatPage />} />

            <Route path="legal" element={<LegalIndexPage />} />

          </Route>
        </Route>

        {/* ADMIN CONSOLE */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>

            <Route index element={<AdminDashboardPage />} />

            <Route path="campaigns" element={<AdminCampaignsPage />} />
            <Route path="campaigns/new" element={<AdminCampaignEditorPage />} />
            <Route path="campaigns/:id/edit" element={<AdminCampaignEditorPage />} />

            <Route path="leads" element={<AdminLeadsPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="referrals" element={<AdminReferralsPage />} />

            <Route path="wallet" element={<AdminWalletPage />} />
            <Route path="withdrawals" element={<AdminWithdrawalsPage />} />

            <Route path="notifications" element={<AdminNotificationsPage />} />
            <Route path="support" element={<AdminSupportPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />

          </Route>
        </Route>

        {/* DEFAULT ROUTES */}
        <Route
          path="/"
          element={<Navigate to="/app" replace />}
        />

        <Route
          path="*"
          element={<NotFoundPage />}
        />

      </Routes>

      <PwaPrompts />
    </Suspense>
  )
}
