import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Trash,
} from '@phosphor-icons/react';
import { api, ApiClientError } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import type { Faculty, PaginatedResponse } from '../../types/api';
import {
  ActiveTag,
  Alert,
  Button,
  Card,
  Field,
  Input,
  Select,
  Spinner,
} from '../../components/ui/Primitives';
import { Modal } from '../../components/ui/Modal';
import { Pagination } from '../../components/ui/Pagination';

const PER_PAGE = 50;

export function AdminFacultiesPage() {
  const { notify } = useToast();
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PaginatedResponse<Faculty> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Faculty | null>(null);
  const [maKhoa, setMaKhoa] = useState('');
  const [tenKhoa, setTenKhoa] = useState('');
  const [activeFlag, setActiveFlag] = useState('1');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [deleteTarget, setDeleteTarget] = useState<Faculty | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.admin.listFaculties({ q: query, page, per_page: PER_PAGE });
      setData(res);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Không thể tải danh sách khoa.');
    } finally {
      setLoading(false);
    }
  }, [query, page]);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setMaKhoa('');
    setTenKhoa('');
    setActiveFlag('1');
    setFormError(null);
    setFieldErrors({});
    setModalOpen(true);
  }

  function openEdit(item: Faculty) {
    setEditing(item);
    setMaKhoa(item.ma_khoa);
    setTenKhoa(item.ten_khoa);
    setActiveFlag(String(item.dang_hoat_dong));
    setFormError(null);
    setFieldErrors({});
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!maKhoa.trim()) errs.ma_khoa = 'Nhập mã khoa.';
    if (!tenKhoa.trim()) errs.ten_khoa = 'Nhập tên khoa.';
    if (Object.keys(errs).length) {
      setFieldErrors(errs);
      setFormError(null);
      return;
    }

    setSaving(true);
    setFormError(null);
    setFieldErrors({});
    try {
      const payload = {
        ma_khoa: maKhoa.trim(),
        ten_khoa: tenKhoa.trim(),
        dang_hoat_dong: Number(activeFlag),
      };
      if (editing) {
        await api.admin.updateFaculty(editing.id, payload);
        notify('Đã cập nhật khoa.', 'success');
      } else {
        await api.admin.createFaculty(payload);
        notify('Đã tạo khoa mới.', 'success');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.field) setFieldErrors({ [err.field]: err.message });
        else setFormError(err.message);
      } else {
        setFormError('Không thể lưu dữ liệu khoa.');
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.admin.deleteFaculty(deleteTarget.id);
      notify(`Đã xóa khoa ${deleteTarget.ma_khoa}.`, 'success');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setDeleteError(err instanceof ApiClientError ? err.message : 'Không thể xóa khoa.');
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
              placeholder="Tìm mã hoặc tên khoa"
              aria-label="Tìm khoa theo mã hoặc tên"
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="outline">
            Lọc
          </Button>
        </form>

        <Button variant="primary" onClick={openCreate}>
          <Plus size={15} weight="bold" aria-hidden="true" />
          Thêm khoa
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      <Card className="overflow-hidden">
        {loading ? (
          <Spinner label="Đang tải danh sách khoa…" />
        ) : !data || data.items.length === 0 ? (
          <div className="px-5 py-10 text-sm text-muted">
            Chưa có dữ liệu khoa.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="registry-table">
                <thead>
                  <tr>
                    <th>Mã khoa</th>
                    <th>Tên khoa</th>
                    <th>Trạng thái</th>
                    <th className="text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item) => (
                    <tr key={item.id}>
                      <td className="font-code text-xs font-medium text-ink">
                        {item.ma_khoa}
                      </td>
                      <td className="font-medium text-ink" title={item.ten_khoa}>
                        <span className="cell-clip">{item.ten_khoa}</span>
                      </td>
                      <td>
                        <ActiveTag active={item.dang_hoat_dong} />
                      </td>
                      <td>
                        <div className="flex flex-nowrap items-center justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEdit(item)}
                          >
                            <PencilSimple size={14} aria-hidden="true" />
                            Sửa
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setDeleteError(null);
                              setDeleteTarget(item);
                            }}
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Chỉnh sửa khoa' : 'Thêm khoa mới'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4" noValidate>
          {formError && <Alert variant="error">{formError}</Alert>}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field id="ma-khoa" label="Mã khoa" required error={fieldErrors.ma_khoa}>
              <Input
                id="ma-khoa"
                name="ma_khoa"
                aria-required="true"
                value={maKhoa}
                onChange={(e) => setMaKhoa(e.target.value)}
                maxLength={20}
                className="font-code"
                hasError={Boolean(fieldErrors.ma_khoa)}
              />
            </Field>

            <Field id="ten-khoa" label="Tên khoa" required error={fieldErrors.ten_khoa} className="sm:col-span-2">
              <Input
                id="ten-khoa"
                name="ten_khoa"
                aria-required="true"
                value={tenKhoa}
                onChange={(e) => setTenKhoa(e.target.value)}
                maxLength={150}
                hasError={Boolean(fieldErrors.ten_khoa)}
              />
            </Field>

            <Field id="khoa-status" label="Trạng thái" error={fieldErrors.dang_hoat_dong}>
              <Select
                id="khoa-status"
                name="dang_hoat_dong"
                value={activeFlag}
                onChange={(e) => setActiveFlag(e.target.value)}
              >
                <option value="1">Đang hoạt động</option>
                <option value="0">Ngừng hoạt động</option>
              </Select>
            </Field>
          </div>

          <div className="flex justify-end gap-2 border-t border-rule pt-3">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              {editing ? 'Lưu' : 'Tạo khoa'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Xác nhận xóa khoa"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Hủy
            </Button>
            <Button variant="danger" loading={deleting} onClick={handleDelete}>
              Xóa khoa
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-muted">
          {deleteError && <Alert variant="error">{deleteError}</Alert>}
          <p>
            Xóa khoa{' '}
            <strong className="text-ink">
              {deleteTarget?.ten_khoa} ({deleteTarget?.ma_khoa})
            </strong>
            ?
          </p>
        </div>
      </Modal>
    </div>
  );
}
