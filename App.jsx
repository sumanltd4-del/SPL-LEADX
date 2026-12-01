import { lazy, Suspense, useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute, AdminRoute, GuestRoute } from './components/auth/RouteGuards'
import { StartupSplash } from './components/layout/StartupSplash'
import { PwaPrompts } from './components/layout/PwaPrompts'
import UserLayout from './layouts/UserLayout'
import AuthLayout from './layouts/AuthLayout'
import AdminLayout from './layouts/AdminLayout'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import VerifyEmailPage from './pages/auth/VerifyEmailPage'
import UpdatePasswordPage from './pages/auth/UpdatePasswordPage'
import VerifiedPage from './pages/auth/VerifiedPage'
import RestrictedPage from './pages/auth/RestrictedPage'
import LegalDocumentPage from './pages/LegalDocumentPage'
import NotFoundPage from './pages/NotFoundPage'

const DashboardPage=lazy(()=>import('./pages/user/DashboardPage'))
const CampaignsPage=lazy(()=>import('./pages/user/CampaignsPage'))
const CampaignDetailsPage=lazy(()=>import('./pages/user/CampaignDetailsPage'))
const AddLeadPage=lazy(()=>import('./pages/user/AddLeadPage'))
const LeadsPage=lazy(()=>import('./pages/user/LeadsPage'))
const LeadDetailsPage=lazy(()=>import('./pages/user/LeadDetailsPage'))
const WalletPage=lazy(()=>import('./pages/user/WalletPage'))
const WithdrawalsPage=lazy(()=>import('./pages/user/WithdrawalsPage'))
const BankDetailsPage=lazy(()=>import('./pages/user/BankDetailsPage'))
const ReferralPage=lazy(()=>import('./pages/user/ReferralPage'))
const NotificationsPage=lazy(()=>import('./pages/user/NotificationsPage'))
const ProfilePage=lazy(()=>import('./pages/user/ProfilePage'))
const EditProfilePage=lazy(()=>import('./pages/user/EditProfilePage'))
const SecurityPage=lazy(()=>import('./pages/user/SecurityPage'))
const SupportPage=lazy(()=>import('./pages/user/SupportPage'))
const FaqPage=lazy(()=>import('./pages/user/FaqPage'))
const SupportChatPage=lazy(()=>import('./pages/user/SupportChatPage'))
const LegalIndexPage=lazy(()=>import('./pages/user/LegalIndexPage'))
const AdminDashboardPage=lazy(()=>import('./pages/admin/AdminDashboardPage'))
const AdminCampaignsPage=lazy(()=>import('./pages/admin/AdminCampaignsPage'))
const AdminCampaignEditorPage=lazy(()=>import('./pages/admin/AdminCampaignEditorPage'))
const AdminLeadsPage=lazy(()=>import('./pages/admin/AdminLeadsPage'))
const AdminUsersPage=lazy(()=>import('./pages/admin/AdminUsersPage'))
const AdminReferralsPage=lazy(()=>import('./pages/admin/AdminReferralsPage'))
const AdminWalletPage=lazy(()=>import('./pages/admin/AdminWalletPage'))
const AdminWithdrawalsPage=lazy(()=>import('./pages/admin/AdminWithdrawalsPage'))
const AdminNotificationsPage=lazy(()=>import('./pages/admin/AdminNotificationsPage'))
const AdminSupportPage=lazy(()=>import('./pages/admin/AdminSupportPage'))
const AdminSettingsPage=lazy(()=>import('./pages/admin/AdminSettingsPage'))

function RouteLoader(){return <div className="grid min-h-[60vh] place-items-center"><span className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-gold-500" aria-label="Loading page"/></div>}
export default function App(){const [splash,setSplash]=useState(()=>!sessionStorage.getItem('spl-splash-seen'));useEffect(()=>{if(!splash)return;const timer=setTimeout(()=>{sessionStorage.setItem('spl-splash-seen','1');setSplash(false)},900);return()=>clearTimeout(timer)},[splash]);if(splash)return <StartupSplash/>;return <Suspense fallback={<RouteLoader/>}><Routes><Route path="/legal/:slug" element={<LegalDocumentPage/>}/><Route path="/account-restricted" element={<RestrictedPage/>}/><Route element={<GuestRoute/>}><Route element={<AuthLayout/>}><Route path="/login" element={<LoginPage/>}/><Route path="/register" element={<RegisterPage/>}/><Route path="/forgot-password" element={<ForgotPasswordPage/>}/><Route path="/verify-email" element={<VerifyEmailPage/>}/></Route></Route><Route element={<AuthLayout/>}><Route path="/auth/update-password" element={<UpdatePasswordPage/>}/><Route path="/auth/verified" element={<VerifiedPage/>}/></Route><Route element={<ProtectedRoute/>}><Route path="/app" element={<UserLayout/>}><Route index element={<DashboardPage/>}/><Route path="offers" element={<CampaignsPage/>}/><Route path="offers/:id" element={<CampaignDetailsPage/>}/><Route path="offers/:id/add-lead" element={<AddLeadPage/>}/><Route path="leads" element={<LeadsPage/>}/><Route path="leads/:id" element={<LeadDetailsPage/>}/><Route path="wallet" element={<WalletPage/>}/><Route path="withdraw" element={<WithdrawalsPage/>}/><Route path="bank-details" element={<BankDetailsPage/>}/><Route path="referrals" element={<ReferralPage/>}/><Route path="notifications" element={<NotificationsPage/>}/><Route path="profile" element={<ProfilePage/>}/><Route path="profile/edit" element={<EditProfilePage/>}/><Route path="security" element={<SecurityPage/>}/><Route path="support" element={<SupportPage/>}/><Route path="support/faqs/:category" element={<FaqPage/>}/><Route path="support/chat" element={<SupportChatPage/>}/><Route path="legal" element={<LegalIndexPage/>}/></Route></Route><Route element={<AdminRoute/>}><Route path="/admin" element={<AdminLayout/>}><Route index element={<AdminDashboardPage/>}/><Route path="campaigns" element={<AdminCampaignsPage/>}/><Route path="campaigns/new" element={<AdminCampaignEditorPage/>}/><Route path="campaigns/:id/edit" element={<AdminCampaignEditorPage/>}/><Route path="leads" element={<AdminLeadsPage/>}/><Route path="users" element={<AdminUsersPage/>}/><Route path="referrals" element={<AdminReferralsPage/>}/><Route path="wallet" element={<AdminWalletPage/>}/><Route path="withdrawals" element={<AdminWithdrawalsPage/>}/><Route path="notifications" element={<AdminNotificationsPage/>}/><Route path="support" element={<AdminSupportPage/>}/><Route path="settings" element={<AdminSettingsPage/>}/></Route></Route><Route path="/" element={<Navigate to="/app" replace/>}/><Route path="*" element={<NotFoundPage/>}/></Routes><PwaPrompts/></Suspense>}
