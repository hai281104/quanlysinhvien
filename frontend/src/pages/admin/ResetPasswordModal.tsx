import { useEffect, useState, type FormEvent } from 'react';
import { Copy, Eye, EyeSlash, Key, MagicWand } from '@phosphor-icons/react';
import {
  api,
  ApiClientError,
  validatePasswordLocal,
} from '../../lib/api';
import { generateStrongPassword } from '../../lib/catalogs';
import { useToast } from '../../context/ToastContext';
import type { AdminStudentListItem } from '../../types/api';
import { Modal } from '../../components/ui/Modal';
import { Alert, Button, Field, Input } from '../../components/ui/Primitives';

interface ResetPasswordModalProps {
  student: AdminStudentListItem | null;
  onClose: () => void;
}

export function ResetPasswordModal({ student, onClose }: ResetPasswordModalProps) {
  const { notify } = useToast();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (student) {
      setPassword(generateStrongPassword(14));
      setShowPassword(true);
      setError(null);
    }
  }, [student]);

  async function handleCopy() {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      notify('Đã sao chép mật khẩu.', 'info');
    } catch {
      notify('Không thể tự động sao chép.', 'info');
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!student) return;
    const localError = validatePasswordLocal(password);
    if (localError) {
      setError(localError);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await api.admin.resetStudentPassword(student.id, password);
      notify(`Đã cấp lại mật khẩu cho ${student.mssv}.`, 'success');
      onClose();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Không thể cấp lại mật khẩu.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={Boolean(student)}
      onClose={onClose}
      title="Cấp lại mật khẩu sinh viên"
      description={student ? `${student.ho_ten} (${student.mssv})` : undefined}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && <Alert variant="error">{error}</Alert>}

        <Field
          id="reset-student-password"
          label="Mật khẩu mới (tối thiểu 10 ký tự)"
          required
        >
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Input
                id="reset-student-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                aria-required="true"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="font-code pr-11"
                hasError={Boolean(error)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="icon-hit absolute top-1/2 right-2.5 -translate-y-1/2 rounded-input p-1 text-muted hover:bg-paper-2 hover:text-ink"
              >
                {showPassword ? (
                  <EyeSlash size={15} aria-hidden="true" />
                ) : (
                  <Eye size={15} aria-hidden="true" />
                )}
              </button>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="md"
                onClick={() => {
                  setPassword(generateStrongPassword(14));
                  setShowPassword(true);
                }}
              >
                <MagicWand size={14} aria-hidden="true" />
                Tạo mới
              </Button>
              <Button variant="outline" size="md" onClick={handleCopy}>
                <Copy size={14} aria-hidden="true" />
                Chép
              </Button>
            </div>
          </div>
        </Field>

        <div className="flex justify-end gap-2 border-t border-rule pt-3">
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" loading={saving}>
            <Key size={15} aria-hidden="true" />
            Xác nhận
          </Button>
        </div>
      </form>
    </Modal>
  );
}
