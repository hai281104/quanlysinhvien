import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowClockwise, Key } from '@phosphor-icons/react';
import { api, ApiClientError } from '../lib/api';
import type { StudentProfile } from '../types/api';
import { StudentProfileView } from '../components/StudentProfileView';
import { Alert, Button, Card, Spinner } from '../components/ui/Primitives';

export function StudentProfilePage() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadProfile() {
    setLoading(true);
    setError(null);
    try {
      const data = await api.student.me();
      setProfile(data);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể tải hồ sơ cá nhân. Vui lòng thử lại.',
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProfile();
  }, []);

  if (loading) {
    return (
      <Card>
        <Spinner label="Đang tải hồ sơ sinh viên…" />
      </Card>
    );
  }

  if (error || !profile) {
    return (
      <div className="space-y-4">
        <Alert variant="error" title="Không tải được hồ sơ">
          {error || 'Hồ sơ không tồn tại.'}
        </Alert>
        <Button variant="outline" onClick={() => void loadProfile()}>
          <ArrowClockwise size={16} aria-hidden="true" />
          Thử tải lại
        </Button>
      </div>
    );
  }

  return (
    <div className="desk-surface rounded-stock border border-rule p-4 sm:p-6">
      <StudentProfileView
        profile={profile}
        actions={
          <Link to="/change-password" className="no-underline">
            <Button variant="outline" size="sm">
              <Key size={16} aria-hidden="true" />
              Đổi mật khẩu
            </Button>
          </Link>
        }
      />
    </div>
  );
}
