import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Trash,
} from '@phosphor-icons/react';
import { api, ApiClientError } from '../../lib/api';
import { fetchAllFaculties } from '../../lib/catalogs';
import { useToast } from '../../context/ToastContext';
import type { Faculty, Major, PaginatedResponse } from '../../types/api';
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

export function AdminMajorsPage() {
  const { notify } = useToast();
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PaginatedResponse<Major> | null>(null);
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Major | null>(null);
  const [maNganh, setMaNganh] = useState('');
  const [tenNganh, setTenNganh] = useState('');
  const [khoaId, setKhoaId] = useState('');
  const [activeFlag, setActiveFlag] = useState('1');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [deleteTarget, setDeleteTarget] = useState<Major | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const facultyMap = useMemo(
    () => new Map(faculties.map((f) => [f.id, f])),
    [faculties],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [majorsRes, facultiesList] = await Promise.all([
        api.admin.listMajors({ q: query, page, per_page: PER_PAGE }),
        fetchAllFaculties(),
      ]);
      setData(majorsRes);
      setFaculties(facultiesList);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Không thể tải danh sách ngành.');
    } finally {
      setLoading(false);
    }
  }, [query, page]);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setMaNganh('');
    setTenNganh('');
    setKhoaId(faculties[0] ? String(faculties[0].id) : '');
    setActiveFlag('1');
    setFormError(null);
    setFieldErrors({});
    setModalOpen(true);
  }

  function openEdit(item: Major) {
    setEditing(item);
    setMaNganh(item.ma_nganh);
    setTenNganh(item.ten_nganh);
    setKhoaId(String(item.khoa_id));
    setActiveFlag(String(item.dang_hoat_dong));
    setFormError(null);
    setFieldErrors({});
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!maNganh.trim()) errs.ma_nganh = 'Nhập mã ngành.';
    if (!tenNganh.trim()) errs.ten_nganh = 'Nhập tên ngành.';
    if (!khoaId) errs.khoa_id = 'Chọn khoa quản lý.';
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
        ma_nganh: maNganh.trim(),
        ten_nganh: tenNganh.trim(),
        khoa_id: Number(khoaId),
        dang_hoat_dong: Number(activeFlag),
      };
      if (editing) {
        await api.admin.updateMajor(editing.id, payload);
        notify('Đã cập nhật ngành.', 'success');
      } else {
        await api.admin.createMajor(payload);
        notify('Đã tạo ngành mới.', 'success');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.field) setFieldErrors({ [err.field]: err.message });
        else setFormError(err.message);
      } else {
        setFormError('Không thể lưu dữ liệu ngành.');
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
      await api.admin.deleteMajor(deleteTarget.id);
      notify(`Đã xóa ngành ${deleteTarget.ma_nganh}.`, 'success');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setDeleteError(err instanceof ApiClientError ? err.message : 'Không thể xóa ngành.');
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
      {!loading && faculties.length === 0 && (
        <Alert variant="warning">
          Chưa có Khoa.{' '}
          <Link to="/admin/faculties" className="font-semibold underline">
            Mở danh mục Khoa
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
              placeholder="Tìm mã hoặc tên ngành"
              aria-label="Tìm ngành theo mã hoặc tên"
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="outline">
            Lọc
          </Button>
        </form>

        <Button
          variant="primary"
          onClick={openCreate}
          disabled={faculties.length === 0}
        >
          <Plus size={15} weight="bold" aria-hidden="true" />
          Thêm ngành
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      <Card className="overflow-hidden">
        {loading ? (
          <Spinner label="Đang tải danh sách ngành…" />
        ) : !data || data.items.length === 0 ? (
          <div className="px-5 py-10 text-sm text-muted">
            Chưa có dữ liệu ngành.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="registry-table">
                <thead>
                  <tr>
                    <th>Mã ngành</th>
                    <th>Tên ngành</th>
                    <th>Khoa</th>
                    <th>Trạng thái</th>
                    <th className="text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item) => {
                    const fac = facultyMap.get(item.khoa_id);
                    const facLabel = fac ? `${fac.ten_khoa} (${fac.ma_khoa})` : `Khoa #${item.khoa_id}`;
                    return (
                      <tr key={item.id}>
                        <td className="font-code text-xs font-medium text-ink">
                          {item.ma_nganh}
                        </td>
                        <td className="font-medium text-ink" title={item.ten_nganh}>
                          <span className="cell-clip">{item.ten_nganh}</span>
                        </td>
                        <td className="text-muted" title={facLabel}>
                          <span className="cell-clip">{fac ? fac.ten_khoa : `Khoa #${item.khoa_id}`}</span>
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
                    );
                  })}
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
        title={editing ? 'Chỉnh sửa ngành' : 'Thêm ngành mới'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4" noValidate>
          {formError && <Alert variant="error">{formError}</Alert>}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field id="ma-nganh" label="Mã ngành" required error={fieldErrors.ma_nganh}>
              <Input
                id="ma-nganh"
                name="ma_nganh"
                aria-required="true"
                value={maNganh}
                onChange={(e) => setMaNganh(e.target.value)}
                maxLength={20}
                className="font-code"
                hasError={Boolean(fieldErrors.ma_nganh)}
              />
            </Field>

            <Field id="ten-nganh" label="Tên ngành" required error={fieldErrors.ten_nganh}>
              <Input
                id="ten-nganh"
                name="ten_nganh"
                aria-required="true"
                value={tenNganh}
                onChange={(e) => setTenNganh(e.target.value)}
                maxLength={150}
                hasError={Boolean(fieldErrors.ten_nganh)}
              />
            </Field>

            <Field id="nganh-khoa" label="Khoa quản lý" required error={fieldErrors.khoa_id}>
              <Select
                id="nganh-khoa"
                name="khoa_id"
                aria-required="true"
                value={khoaId}
                onChange={(e) => setKhoaId(e.target.value)}
                hasError={Boolean(fieldErrors.khoa_id)}
              >
                <option value="">Chọn khoa</option>
                {faculties.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.ma_khoa}: {f.ten_khoa}
                  </option>
                ))}
              </Select>
            </Field>

            <Field id="nganh-status" label="Trạng thái" error={fieldErrors.dang_hoat_dong}>
              <Select
                id="nganh-status"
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
              {editing ? 'Lưu' : 'Tạo ngành'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Xác nhận xóa ngành"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Hủy
            </Button>
            <Button variant="danger" loading={deleting} onClick={handleDelete}>
              Xóa ngành
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-muted">
          {deleteError && <Alert variant="error">{deleteError}</Alert>}
          <p>
            Xóa ngành{' '}
            <strong className="text-ink">
              {deleteTarget?.ten_nganh} ({deleteTarget?.ma_nganh})
            </strong>
            ?
          </p>
        </div>
      </Modal>
    </div>
  );
}
