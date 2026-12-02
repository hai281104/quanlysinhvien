import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Eye,
  Key,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Trash,
} from '@phosphor-icons/react';
import { api, ApiClientError } from '../../lib/api';
import {
  fetchAllClasses,
  fetchAllFaculties,
  fetchAllMajors,
} from '../../lib/catalogs';
import { useToast } from '../../context/ToastContext';
import type {
  AdminStudentListItem,
  ClassGroup,
  Faculty,
  Major,
  PaginatedResponse,
  StudentProfile,
} from '../../types/api';
import {
  Alert,
  Button,
  Card,
  Input,
  Spinner,
  StatusTag,
} from '../../components/ui/Primitives';
import { Modal } from '../../components/ui/Modal';
import { Pagination } from '../../components/ui/Pagination';
import { StudentProfileView } from '../../components/StudentProfileView';
import { StudentFormModal } from './StudentFormModal';
import { ResetPasswordModal } from './ResetPasswordModal';

const PER_PAGE = 50;

export function AdminStudentsPage() {
  const { notify } = useToast();
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const [data, setData] = useState<PaginatedResponse<AdminStudentListItem> | null>(null);
  const [classes, setClasses] = useState<ClassGroup[]>([]);
  const [majors, setMajors] = useState<Major[]>([]);
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [detailProfile, setDetailProfile] = useState<StudentProfile | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<StudentProfile | null>(null);

  const [resetTarget, setResetTarget] = useState<AdminStudentListItem | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<AdminStudentListItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [studentsRes, classesList, majorsList, facultiesList] = await Promise.all([
        api.admin.listStudents({ q: query, page, per_page: PER_PAGE }),
        fetchAllClasses(),
        fetchAllMajors(),
        fetchAllFaculties(),
      ]);
      setData(studentsRes);
      setClasses(classesList);
      setMajors(majorsList);
      setFaculties(facultiesList);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể tải danh sách sinh viên.',
      );
    } finally {
      setLoading(false);
    }
  }, [query, page]);

  useEffect(() => {
    void load();
  }, [load]);

  async function openDetail(id: number) {
    setDetailLoading(true);
    setDetailProfile(null);
    try {
      const profile = await api.admin.getStudent(id);
      setDetailProfile(profile);
    } catch (err) {
      notify(
        err instanceof ApiClientError ? err.message : 'Không thể tải chi tiết hồ sơ.',
        'error',
      );
    } finally {
      setDetailLoading(false);
    }
  }

  async function openEdit(id: number) {
    try {
      const profile = await api.admin.getStudent(id);
      setEditingProfile(profile);
      setFormOpen(true);
    } catch (err) {
      notify(
        err instanceof ApiClientError ? err.message : 'Không thể tải hồ sơ để chỉnh sửa.',
        'error',
      );
    }
  }

  function openCreate() {
    setEditingProfile(null);
    setFormOpen(true);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.admin.deleteStudent(deleteTarget.id);
      notify(`Đã xóa sinh viên ${deleteTarget.mssv}.`, 'success');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setDeleteError(
        err instanceof ApiClientError ? err.message : 'Không thể xóa sinh viên.',
      );
    } finally {
      setDeleting(false);
    }
  }

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    setPage(1);
    setQuery(searchInput.trim());
  }

  return (
    <div className="space-y-3">
      {!loading && classes.length === 0 && (
        <Alert variant="warning">
          Chưa có Lớp học.{' '}
          <Link to="/admin/classes" className="font-semibold underline">
            Mở danh mục Lớp học
          </Link>
        </Alert>
      )}

      <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
        <form onSubmit={handleSearch} className="flex w-full max-w-md gap-2">
          <div className="relative flex-1">
            <MagnifyingGlass
              size={15}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              name="q"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm MSSV hoặc họ tên"
              aria-label="Tìm sinh viên theo MSSV hoặc họ tên"
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="outline">
            Tìm
          </Button>
          {query && (
            <Button
              variant="ghost"
              onClick={() => {
                setSearchInput('');
                setQuery('');
                setPage(1);
              }}
            >
              Xóa lọc
            </Button>
          )}
        </form>

        <Button variant="primary" onClick={openCreate} disabled={classes.length === 0}>
          <Plus size={15} weight="bold" aria-hidden="true" />
          Thêm sinh viên
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      <Card className="overflow-hidden">
        {loading ? (
          <Spinner label="Đang tải danh sách sinh viên…" />
        ) : !data || data.items.length === 0 ? (
          <div className="px-5 py-10 text-sm text-muted">
            {query ? 'Không có sinh viên phù hợp.' : 'Chưa có hồ sơ sinh viên.'}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="registry-table">
                <thead>
                  <tr>
                    <th>MSSV</th>
                    <th>Họ và tên</th>
                    <th>Lớp</th>
                    <th>Khóa</th>
                    <th>Ngành</th>
                    <th>Khoa</th>
                    <th>Trạng thái</th>
                    <th className="text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item) => (
                    <tr key={item.id}>
                      <td className="font-code text-xs font-medium text-ink">
                        {item.mssv}
                      </td>
                      <td className="font-medium text-ink" title={item.ho_ten}>
                        <span className="cell-clip">{item.ho_ten}</span>
                      </td>
                      <td className="font-code text-xs text-ink" title={item.ten_lop}>
                        {item.ma_lop}
                      </td>
                      <td className="font-code text-xs text-muted">{item.khoa_hoc}</td>
                      <td className="text-ink" title={item.ten_nganh}>
                        <span className="cell-clip">{item.ten_nganh}</span>
                      </td>
                      <td className="text-muted" title={item.ten_khoa}>
                        <span className="cell-clip">{item.ten_khoa}</span>
                      </td>
                      <td>
                        <StatusTag status={item.trang_thai} />
                      </td>
                      <td>
                        <div className="flex flex-nowrap items-center justify-end gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => void openDetail(item.id)}
                            title="Xem hồ sơ"
                          >
                            <Eye size={14} aria-hidden="true" />
                            Xem
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => void openEdit(item.id)}
                            title="Chỉnh sửa"
                          >
                            <PencilSimple size={14} aria-hidden="true" />
                            Sửa
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setResetTarget(item)}
                            title="Cấp lại mật khẩu"
                          >
                            <Key size={14} aria-hidden="true" />
                            MK
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setDeleteError(null);
                              setDeleteTarget(item);
                            }}
                            title="Xóa sinh viên"
                            className="text-error hover:bg-error-surface hover:text-error"
                          >
                            <Trash size={14} aria-hidden="true" />
                            Xóa
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={data.page}
              perPage={data.per_page}
              total={data.total}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>

      <Modal
        open={detailLoading || Boolean(detailProfile)}
        onClose={() => {
          setDetailProfile(null);
          setDetailLoading(false);
        }}
        title="Hồ sơ sinh viên"
        size="xl"
      >
        {detailLoading ? (
          <Spinner label="Đang tải hồ sơ…" />
        ) : detailProfile ? (
          <StudentProfileView
            profile={detailProfile}
            embedded
            actions={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const target = detailProfile;
                  setDetailProfile(null);
                  setEditingProfile(target);
                  setFormOpen(true);
                }}
              >
                <PencilSimple size={14} aria-hidden="true" />
                Chỉnh sửa
              </Button>
            }
          />
        ) : null}
      </Modal>

      <StudentFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        student={editingProfile}
        classes={classes}
        majors={majors}
        faculties={faculties}
        onSaved={() => void load()}
      />

      <ResetPasswordModal
        student={resetTarget}
        onClose={() => setResetTarget(null)}
      />

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Xác nhận xóa sinh viên"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Hủy
            </Button>
            <Button variant="danger" loading={deleting} onClick={handleDelete}>
              Xóa vĩnh viễn
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-muted">
          {deleteError && <Alert variant="error">{deleteError}</Alert>}
          <p>
            Xóa sinh viên{' '}
            <strong className="text-ink">
              {deleteTarget?.ho_ten} ({deleteTarget?.mssv})
            </strong>{' '}
            và thu hồi tài khoản đăng nhập?
          </p>
        </div>
      </Modal>
    </div>
  );
}
