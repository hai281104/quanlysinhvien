import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MagnifyingGlass } from '@phosphor-icons/react';
import { api, ApiClientError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { PaginatedResponse, PublicStudentItem } from '../types/api';
import { Alert, Button, Card, Input, Spinner } from '../components/ui/Primitives';
import { Pagination } from '../components/ui/Pagination';

const PER_PAGE = 25;

export function SearchPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';

  const [inputValue, setInputValue] = useState(initialQuery);
  const [result, setResult] = useState<PaginatedResponse<PublicStudentItem> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeQuery = (searchParams.get('q') ?? '').trim();
  const activePage = Math.max(1, Number(searchParams.get('page') || '1') || 1);

  useEffect(() => {
    setInputValue(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    if (!activeQuery) {
      setResult(null);
      setError(null);
      setLoading(false);
      return;
    }

    if (Array.from(activeQuery).length < 2) {
      setResult(null);
      setError('Nhập ít nhất 2 ký tự của MSSV hoặc họ tên để tra cứu.');
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    api
      .searchPublicStudents(
        { q: activeQuery, page: activePage, per_page: PER_PAGE },
        controller.signal,
      )
      .then((data) => {
        setResult(data);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setResult(null);
        setError(
          err instanceof ApiClientError
            ? err.message
            : 'Không thể thực hiện tra cứu. Vui lòng thử lại.',
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [activeQuery, activePage]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (Array.from(trimmed).length < 2) {
      setError('Nhập ít nhất 2 ký tự của MSSV hoặc họ tên để tra cứu.');
      return;
    }
    if (Array.from(trimmed).length > 100) {
      setError('Từ khóa tra cứu tối đa 100 ký tự.');
      return;
    }
    setSearchParams({ q: trimmed, page: '1' });
  }

  function handlePageChange(nextPage: number) {
    setSearchParams({ q: activeQuery, page: String(nextPage) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="space-y-5">
      <section className="desk-surface rounded-stock border border-rule p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex-1 space-y-3">
            <h1 className="text-2xl font-semibold text-ink">
              Tra cứu mã số sinh viên
            </h1>

            <form onSubmit={handleSubmit} className="flex max-w-2xl flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <MagnifyingGlass
                  size={18}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <Input
                  id="public-search-input"
                  name="q"
                  type="search"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="MSSV hoặc họ tên"
                  maxLength={100}
                  aria-label="Nhập MSSV hoặc họ tên sinh viên"
                  className="min-h-10.5 pl-11"
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
              >
                <MagnifyingGlass size={17} weight="bold" aria-hidden="true" />
                Tra cứu
              </Button>
            </form>
          </div>

          <div className="text-sm">
            {!user ? (
              <Link
                to="/login"
                className="font-medium whitespace-nowrap text-ink underline hover:text-accent-2"
              >
                Đăng nhập hệ thống
              </Link>
            ) : user.role === 'student' && !user.must_change_password ? (
              <Link
                to="/me"
                className="font-medium whitespace-nowrap text-ink underline hover:text-accent-2"
              >
                Hồ sơ cá nhân
              </Link>
            ) : user.role === 'admin' && !user.must_change_password ? (
              <Link
                to="/admin"
                className="font-medium whitespace-nowrap text-ink underline hover:text-accent-2"
              >
                Quản trị đào tạo
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      {error && <Alert variant="error">{error}</Alert>}

      {loading ? (
        <Card>
          <Spinner label={`Đang tra cứu “${activeQuery}”…`} />
        </Card>
      ) : result ? (
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-rule px-4 py-2.5">
            <h2 className="text-sm font-semibold text-ink">
              Kết quả cho “{activeQuery}”
            </h2>
            <span className="num text-xs font-medium text-muted">
              {result.total} hồ sơ
            </span>
          </div>

          {result.items.length === 0 ? (
            <div className="px-5 py-10 text-sm text-muted">
              Không tìm thấy sinh viên phù hợp.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="registry-table">
                  <thead>
                    <tr>
                      <th>MSSV</th>
                      <th>Họ và tên</th>
                      <th>Mã lớp</th>
                      <th>Tên lớp</th>
                      <th>Ngành</th>
                      <th>Khoa</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.items.map((item) => (
                      <tr key={item.mssv}>
                        <td className="font-code text-xs font-medium text-ink">
                          {item.mssv}
                        </td>
                        <td className="font-medium text-ink" title={item.ho_ten}>
                          <span className="cell-clip">{item.ho_ten}</span>
                        </td>
                        <td className="font-code text-xs text-ink-2">{item.ma_lop}</td>
                        <td className="text-ink" title={item.ten_lop}>
                          <span className="cell-clip">{item.ten_lop}</span>
                        </td>
                        <td className="text-ink" title={`${item.ten_nganh} (${item.ma_nganh})`}>
                          <span className="cell-clip">{item.ten_nganh}</span>
                        </td>
                        <td className="text-muted" title={`${item.ten_khoa} (${item.ma_khoa})`}>
                          <span className="cell-clip">{item.ten_khoa}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Pagination
                page={result.page}
                perPage={result.per_page}
                total={result.total}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </Card>
      ) : null}
    </div>
  );
}
