import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Eye, EyeSlash } from '@phosphor-icons/react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiClientError, utf8ByteLength, validatePasswordLocal } from '../lib/api';
import { Alert, Button, Card, Field, Input } from '../components/ui/Primitives';

export function ChangePasswordPage() {
  const { user, changePassword } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const charCount = Array.from(newPassword).length;
  const byteCount = utf8ByteLength(newPassword);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!currentPassword) {
      nextErrors.current_password = 'Nhập mật khẩu hiện tại.';
    }
    const localPwError = validatePasswordLocal(newPassword);
    if (localPwError) {
      nextErrors.new_password = localPwError;
    } else if (newPassword === currentPassword) {
      nextErrors.new_password = 'Mật khẩu mới cần khác mật khẩu hiện tại.';
    }
    if (confirmPassword !== newPassword) {
      nextErrors.confirm_password = 'Xác nhận mật khẩu mới chưa khớp.';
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
      const updated = await changePassword(currentPassword, newPassword);
      notify('Đổi mật khẩu thành công. Phiên làm việc mới đã được cập nhật.', 'success');
      navigate(updated.role === 'admin' ? '/admin' : '/me', { replace: true });
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.field) {
          setFieldErrors({ [err.field]: err.message });
        } else {
          setError(err.message);
        }
      } else {
        setError('Không thể đổi mật khẩu lúc này. Vui lòng thử lại.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="desk-surface mx-auto max-w-xl rounded-stock border border-rule p-5 sm:p-8">
      <Card className="overflow-hidden">
        <div className="border-b border-rule px-6 py-5">
          <h1 className="text-2xl font-semibold text-ink">Đổi mật khẩu tài khoản</h1>
          <p className="mt-1 text-sm text-muted">
            Tài khoản hiện tại:{' '}
            <span className="font-code font-medium text-ink">{user?.username}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate>
          {user?.must_change_password && (
            <Alert variant="warning" title="Yêu cầu bắt buộc">
              Mật khẩu của bạn vừa được cấp mới hoặc đặt lại. Hãy đổi mật khẩu mới để mở khóa hồ sơ và chức năng hệ thống.
            </Alert>
          )}

          {error && <Alert variant="error">{error}</Alert>}

          <Field
            id="current-password"
            label="Mật khẩu hiện tại"
            required
            error={fieldErrors.current_password}
          >
            <Input
              id="current-password"
              name="current_password"
              type={showPasswords ? 'text' : 'password'}
              autoComplete="current-password"
              aria-required="true"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              hasError={Boolean(fieldErrors.current_password)}
            />
          </Field>

          <Field
            id="new-password"
            label="Mật khẩu mới"
            required
            error={fieldErrors.new_password}
            hint={newPassword ? `${charCount} ký tự (${byteCount}/72 byte)` : undefined}
          >
            <Input
              id="new-password"
              name="new_password"
              type={showPasswords ? 'text' : 'password'}
              autoComplete="new-password"
              aria-required="true"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              hasError={Boolean(fieldErrors.new_password)}
            />
          </Field>

          <Field
            id="confirm-password"
            label="Nhập lại mật khẩu mới"
            required
            error={fieldErrors.confirm_password}
          >
            <Input
              id="confirm-password"
              name="confirm_password"
              type={showPasswords ? 'text' : 'password'}
              autoComplete="new-password"
              aria-required="true"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              hasError={Boolean(fieldErrors.confirm_password)}
            />
          </Field>

          <div>
            <button
              type="button"
              onClick={() => setShowPasswords((v) => !v)}
              className="ctrl-btn ctrl-btn--ghost ctrl-btn--sm whitespace-nowrap"
            >
              {showPasswords ? (
                <EyeSlash size={15} aria-hidden="true" />
              ) : (
                <Eye size={15} aria-hidden="true" />
              )}
              {showPasswords ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-rule pt-4">
            {!user?.must_change_password && (
              <Button
                variant="outline"
                onClick={() => navigate(user?.role === 'admin' ? '/admin' : '/me')}
              >
                Hủy bỏ
              </Button>
            )}
            <Button type="submit" variant="primary" loading={submitting}>
              <CheckCircle size={18} aria-hidden="true" />
              Cập nhật mật khẩu
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
