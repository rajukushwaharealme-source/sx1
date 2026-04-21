import React, { ReactNode, lazy, Suspense, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import Navbar from "./components/layout/Navbar";
import PageTransition from "./components/layout/PageTransition";
import { AnimatePresence, motion } from "motion/react";

// Lazy Load Pages
const LandingPage = lazy(() => import("./pages/LandingPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const OnboardingPage = lazy(() => import("./pages/OnboardingPage"));
const TalentDirectory = lazy(() => import("./pages/TalentDirectory"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const InboxPage = lazy(() => import("./pages/InboxPage"));
const MarketplacePage = lazy(() => import("./pages/MarketplacePage"));
const AdminLayout = lazy(() => import("./components/admin/AdminLayout"));
const AdminDashboardHome = lazy(() => import("./pages/admin/AdminDashboardHome"));
const AdminUsersPage = lazy(() => import("./pages/admin/AdminUsersPage"));
const AdminTalentsPage = lazy(() => import("./pages/admin/AdminTalentsPage"));
const AdminClientsPage = lazy(() => import("./pages/admin/AdminClientsPage"));
const AdminProjectsPage = lazy(() => import("./pages/admin/AdminProjectsPage"));
const AdminMessagesPage = lazy(() => import("./pages/admin/AdminMessagesPage"));
const AdminApprovalsPage = lazy(() => import("./pages/admin/AdminApprovalsPage"));
const AdminNotificationsPage = lazy(() => import("./pages/admin/AdminNotificationsPage"));
const AdminAnalyticsPage = lazy(() => import("./pages/admin/AdminAnalyticsPage"));
const AdminSettingsPage = lazy(() => import("./pages/admin/AdminSettingsPage"));
const AdminLeadsPage = lazy(() => import("./pages/admin/AdminLeadsPage"));
const HireTalentPage = lazy(() => import("./pages/HireTalentPage"));
const AdminInquiriesPage = lazy(() => import("./pages/admin/AdminInquiriesPage"));
const JoinAsCreatorPage = lazy(() => import("./pages/JoinAsCreatorPage"));
const AdminApplicationsPage = lazy(() => import("./pages/admin/AdminApplicationsPage"));

import ProtectedAdminRoute from "./components/admin/ProtectedAdminRoute";

// Loading Skeleton Placeholder
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-950">
    <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

// Protected Route Component
const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { user, profile, loading, isAuthReady } = useAuth();
  
  if (!isAuthReady || loading) return <PageLoader />;
  
  if (!user) return <Navigate to="/login" />;
  if (profile && !profile.onboarded && window.location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" />;
  }
  
  return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

import { testConnection } from "./lib/firebase";

function AppContent() {
  const location = useLocation();

  useEffect(() => {
    testConnection();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <Navbar />
      <Suspense fallback={<PageLoader />}>
        <AnimatePresence mode="wait">
          <motion.div 
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Routes location={location}>
              <Route path="/" element={<PageTransition><LandingPage /></PageTransition>} />
            <Route path="/login" element={<PageTransition><AuthPage isLogin={true} /></PageTransition>} />
            <Route path="/join" element={<PageTransition><AuthPage isLogin={false} /></PageTransition>} />
            <Route path="/onboarding" element={<ProtectedRoute><PageTransition><OnboardingPage /></PageTransition></ProtectedRoute>} />
            
            {/* Role-based Dashboards */}
            <Route path="/dashboard" element={<ProtectedRoute><PageTransition><Dashboard /></PageTransition></ProtectedRoute>} />
            <Route path="/inbox" element={<ProtectedRoute><PageTransition><InboxPage /></PageTransition></ProtectedRoute>} />
            <Route path="/messages" element={<Navigate to="/inbox" replace />} />
            <Route path="/marketplace" element={<ProtectedRoute><PageTransition><MarketplacePage /></PageTransition></ProtectedRoute>} />
            <Route path="/directory" element={<PageTransition><TalentDirectory /></PageTransition>} />
            <Route path="/hire" element={<PageTransition><HireTalentPage /></PageTransition>} />
            <Route path="/join-as-creator" element={<PageTransition><JoinAsCreatorPage /></PageTransition>} />

            {/* Hidden Admin Panel */}
            <Route element={<ProtectedAdminRoute />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<PageTransition><AdminDashboardHome /></PageTransition>} />
                <Route path="users" element={<PageTransition><AdminUsersPage /></PageTransition>} />
                <Route path="talents" element={<PageTransition><AdminTalentsPage /></PageTransition>} />
                <Route path="clients" element={<PageTransition><AdminClientsPage /></PageTransition>} />
                <Route path="projects" element={<PageTransition><AdminProjectsPage /></PageTransition>} />
                <Route path="messages" element={<PageTransition><AdminMessagesPage /></PageTransition>} />
                <Route path="approvals" element={<PageTransition><AdminApprovalsPage /></PageTransition>} />
                <Route path="notifications" element={<PageTransition><AdminNotificationsPage /></PageTransition>} />
                <Route path="analytics" element={<PageTransition><AdminAnalyticsPage /></PageTransition>} />
                <Route path="leads" element={<PageTransition><AdminLeadsPage /></PageTransition>} />
                <Route path="inquiries" element={<PageTransition><AdminInquiriesPage /></PageTransition>} />
                <Route path="applications" element={<PageTransition><AdminApplicationsPage /></PageTransition>} />
                <Route path="settings" element={<PageTransition><AdminSettingsPage /></PageTransition>} />
              </Route>
            </Route>
          </Routes>
        </motion.div>
      </AnimatePresence>
    </Suspense>
    </div>
  );
}




