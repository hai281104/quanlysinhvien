import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Key,
  List,
  MagnifyingGlass,
  ShieldCheck,
  SignIn,
  SignOut,
  UserCircle,
  X,
} from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../lib/api';
import { Button } from '../ui/Primitives';

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [apiHealth, setApiHealth] = useState<'checking' | 'ok' | 'down'>('checking');

  useEffect(() => {
    let active = true;
    api
      .health()
      .then(() => {
        if (active) setApiHealth('ok');
      })
      .catch(() => {
        if (active) setApiHealth('down');
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      notify('Đã đăng xuất khỏi phiên làm việc.', 'info');
      navigate('/');
    } catch {
      notify('Đã kết thúc phiên cục bộ.', 'info');
      navigate('/');
    } finally {
      setLoggingOut(false);
      setMobileOpen(false);
    }
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-input px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
      isActive
        ? 'bg-paper-2 text-ink'
        : 'text-muted hover:bg-paper-2 hover:text-ink'
    }`;

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-rule bg-cotton/95 backdrop-blur-xs">
        <div className="portal-container flex h-16 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-6">
            <Link
              to="/"
              aria-label="Trang chủ Cổng tra cứu sinh viên"
              className="flex items-center gap-2.5 text-ink no-underline"
            >
              <span className="font-semibold tracking-tight text-ink whitespace-nowrap">
                Sổ tra cứu sinh viên
              </span>
            </Link>

            <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 md:flex">
              <NavLink to="/" end className={navLinkClass}>
                <MagnifyingGlass size={16} aria-hidden="true" />
                Tra cứu MSSV
              </NavLink>
              {user && !user.must_change_password && user.role === 'student' && (
                <NavLink to="/me" className={navLinkClass}>
                  <UserCircle size={16} aria-hidden="true" />
                  Hồ sơ cá nhân
                </NavLink>
              )}
              {user && !user.must_change_password && user.role === 'admin' && (
                <NavLink to="/admin" className={navLinkClass}>
                  <ShieldCheck size={16} aria-hidden="true" />
                  Quản trị hệ thống
                </NavLink>
              )}
              {user && (
                <NavLink to="/change-password" className={navLinkClass}>
                  <Key size={16} aria-hidden="true" />
                  Đổi mật khẩu
                </NavLink>
              )}
            </nav>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <>
                <div className="flex items-center gap-2.5 px-1 text-sm">
                  <span className="font-code text-xs font-medium text-ink">
                    {user.username}
                  </span>
                  <span className="h-3.5 w-px bg-rule-2" aria-hidden="true" />
                  <span
                    className={`text-xs font-medium whitespace-nowrap ${
                      user.role === 'admin' ? 'text-paid' : 'text-muted'
                    }`}
                  >
                    {user.role === 'admin' ? 'Quản trị' : 'Sinh viên'}
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  loading={loggingOut}
                >
                  <SignOut size={16} aria-hidden="true" />
                  Đăng xuất
                </Button>
              </>
            ) : (
              <Link to="/login" className="no-underline">
                <Button variant="outline" size="sm">
                  <SignIn size={16} aria-hidden="true" />
                  Đăng nhập
                </Button>
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            className="ctrl-btn ctrl-btn--card ctrl-btn--sm md:hidden"
          >
            {mobileOpen ? <X size={18} aria-hidden="true" /> : <List size={18} aria-hidden="true" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-rule bg-cotton px-4 py-3 md:hidden">
            <nav aria-label="Điều hướng di động" className="flex flex-col gap-1">
              <NavLink
                to="/"
                end
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                <MagnifyingGlass size={16} aria-hidden="true" />
                Tra cứu MSSV
              </NavLink>
              {user && !user.must_change_password && user.role === 'student' && (
                <NavLink
                  to="/me"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <UserCircle size={16} aria-hidden="true" />
                  Hồ sơ cá nhân
                </NavLink>
              )}
              {user && !user.must_change_password && user.role === 'admin' && (
                <NavLink
                  to="/admin"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <ShieldCheck size={16} aria-hidden="true" />
                  Quản trị hệ thống
                </NavLink>
              )}
              {user && (
                <NavLink
                  to="/change-password"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <Key size={16} aria-hidden="true" />
                  Đổi mật khẩu
                </NavLink>
              )}
            </nav>
            <div className="mt-3 border-t border-rule pt-3">
              {user ? (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-code text-xs font-medium text-ink">{user.username}</span>
                    <span className="h-3.5 w-px bg-rule-2" aria-hidden="true" />
                    <span
                      className={`text-xs font-medium whitespace-nowrap ${
                        user.role === 'admin' ? 'text-paid' : 'text-muted'
                      }`}
                    >
                      {user.role === 'admin' ? 'Quản trị' : 'Sinh viên'}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLogout}
                    loading={loggingOut}
                  >
                    <SignOut size={16} aria-hidden="true" />
                    Đăng xuất
                  </Button>
                </div>
              ) : (
                <Link to="/login" onClick={() => setMobileOpen(false)} className="block no-underline">
                  <Button variant="primary" size="md" className="w-full">
                    <SignIn size={16} aria-hidden="true" />
                    Đăng nhập hệ thống
                  </Button>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {user?.must_change_password && (
        <div className="border-b border-warn-rule bg-warn-surface">
          <div className="portal-container flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm text-ink">
            <p className="font-medium">
              Tài khoản của bạn được yêu cầu đổi mật khẩu trước khi mở hồ sơ hoặc trang quản trị.
            </p>
            <Link
              to="/change-password"
              className="font-semibold text-accent-2 underline"
            >
              Đổi mật khẩu ngay
            </Link>
          </div>
        </div>
      )}

      <main className="portal-container flex-1 py-5 sm:py-6">
        {children}
      </main>

      <footer className="border-t border-rule bg-paper-2">
        <div className="portal-container flex flex-col items-start justify-between gap-2 py-3 text-xs text-muted sm:flex-row sm:items-center">
          <p>Cổng tra cứu mã số sinh viên</p>
          <p role="status" className="font-medium text-ink-2">
            {apiHealth === 'ok'
              ? 'API sẵn sàng'
              : apiHealth === 'down'
                ? 'Mất kết nối API'
                : 'Đang kiểm tra API…'}
          </p>
        </div>
      </footer>
    </div>
  );
}
