import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AppShell } from './components/layout/AppShell';
import { AdminLayout } from './components/layout/AdminLayout';
import { Card, Spinner } from './components/ui/Primitives';
import { SearchPage } from './pages/SearchPage';
import { LoginPage } from './pages/LoginPage';
import { ChangePasswordPage } from './pages/ChangePasswordPage';
import { StudentProfilePage } from './pages/StudentProfilePage';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminStudentsPage } from './pages/admin/AdminStudentsPage';
import { AdminFacultiesPage } from './pages/admin/AdminFacultiesPage';
import { AdminMajorsPage } from './pages/admin/AdminMajorsPage';
import { AdminClassesPage } from './pages/admin/AdminClassesPage';
import type { UserRole } from './types/api';

function RequireAuth({
  children,
  role,
  allowMustChange = false,
}: {
  children: ReactNode;
  role?: UserRole;
  allowMustChange?: boolean;
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Card>
        <Spinner label="Đang kiểm tra phiên đăng nhập..." />
      </Card>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (user.must_change_password && !allowMustChange) {
    return <Navigate to="/change-password" replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/me'} replace />;
  }

  return <>{children}</>;
}

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <AppShell>
            <Routes>
              <Route path="/" element={<SearchPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/change-password"
                element={
                  <RequireAuth allowMustChange>
                    <ChangePasswordPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/me"
                element={
                  <RequireAuth role="student">
                    <StudentProfilePage />
                  </RequireAuth>
                }
              />
              <Route
                path="/admin"
                element={
                  <RequireAuth role="admin">
                    <AdminLayout />
                  </RequireAuth>
                }
              >
                <Route index element={<AdminOverviewPage />} />
                <Route path="students" element={<AdminStudentsPage />} />
                <Route path="faculties" element={<AdminFacultiesPage />} />
                <Route path="majors" element={<AdminMajorsPage />} />
                <Route path="classes" element={<AdminClassesPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppShell>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
