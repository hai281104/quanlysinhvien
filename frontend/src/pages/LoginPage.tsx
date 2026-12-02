import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeSlash, SignIn } from '@phosphor-icons/react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiClientError } from '../lib/api';
import { Alert, Button, Card, Field, Input } from '../components/ui/Primitives';

export function LoginPage() {
  const { user, login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  if (user) {
    if (user.must_change_password) {
      return <Navigate to="/change-password" replace />;
    }
    return <Navigate to={user.role === 'admin' ? '/admin' : '/me'} replace />;
  }

  const fromPath = (location.state as { from?: string } | null)?.from;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!username.trim()) {
      nextErrors.username = 'Nhập mã số sinh viên hoặc tên quản trị viên.';
    }
    if (!password) {
      nextErrors.password = 'Nhập mật khẩu.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setError(null);
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setError(null);

    try {
      const session = await login(username.trim(), password);
      if (session.must_change_password) {
        notify('Vui lòng đổi mật khẩu trước khi tiếp tục sử dụng hệ thống.', 'info');
        navigate('/change-password', { replace: true });
        return;
      }
      if (fromPath && fromPath !== '/login') {
        navigate(fromPath, { replace: true });
      } else {
        navigate(session.role === 'admin' ? '/admin' : '/me', { replace: true });
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.field) {
          setFieldErrors({ [err.field]: err.message });
        } else {
          setError(err.message);
        }
      } else {
        setError('Không thể đăng nhập lúc này. Vui lòng thử lại.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="desk-surface mx-auto max-w-xl rounded-stock border border-rule p-5 sm:p-8">
      <Card className="overflow-hidden">
        <div className="border-b border-rule px-6 py-4">
          <h1 className="text-xl font-semibold text-ink">Đăng nhập</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate>
          {error && <Alert variant="error">{error}</Alert>}

          <Field
            id="login-username"
            label="Tên đăng nhập / MSSV"
            required
            error={fieldErrors.username}
          >
            <Input
              id="login-username"
              name="username"
              type="text"
              autoComplete="username"
              autoFocus
              aria-required="true"
              aria-describedby={fieldErrors.username ? 'login-username-error' : undefined}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              hasError={Boolean(fieldErrors.username)}
            />
          </Field>

          <Field
            id="login-password"
            label="Mật khẩu"
            required
            error={fieldErrors.password}
          >
            <div className="relative">
              <Input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                aria-required="true"
                aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                hasError={Boolean(fieldErrors.password)}
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="icon-hit absolute top-1/2 right-2.5 -translate-y-1/2 rounded-input p-1 text-muted transition-colors hover:bg-paper-2 hover:text-ink"
              >
                {showPassword ? (
                  <EyeSlash size={18} aria-hidden="true" />
                ) : (
                  <Eye size={18} aria-hidden="true" />
                )}
              </button>
            </div>
          </Field>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={submitting}
            className="w-full"
          >
            <SignIn size={18} aria-hidden="true" />
            Đăng nhập
          </Button>

          <div className="text-sm">
            <Link to="/" className="font-medium text-ink underline hover:text-accent-2">
              Quay lại tra cứu
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
