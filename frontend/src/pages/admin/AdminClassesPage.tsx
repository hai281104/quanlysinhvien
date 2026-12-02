import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Trash,
} from '@phosphor-icons/react';
import { api, ApiClientError } from '../../lib/api';
import { fetchAllFaculties, fetchAllMajors } from '../../lib/catalogs';
import { useToast } from '../../context/ToastContext';
import type { ClassGroup, Faculty, Major, PaginatedResponse } from '../../types/api';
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

export function AdminClassesPage() {
  const { notify } = useToast();
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PaginatedResponse<ClassGroup> | null>(null);
  const [majors, setMajors] = useState<Major[]>([]);
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClassGroup | null>(null);
  const [maLop, setMaLop] = useState('');
  const [tenLop, setTenLop] = useState('');
  const [nganhId, setNganhId] = useState('');
  const [khoaHoc, setKhoaHoc] = useState(String(new Date().getFullYear()));
  const [coVanId, setCoVanId] = useState('');
  const [activeFlag, setActiveFlag] = useState('1');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [deleteTarget, setDeleteTarget] = useState<ClassGroup | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const majorMap = useMemo(() => new Map(majors.map((m) => [m.id, m])), [majors]);
  const facultyMap = useMemo(
    () => new Map(faculties.map((f) => [f.id, f])),
    [faculties],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [classesRes, majorsList, facultiesList] = await Promise.all([
        api.admin.listClasses({ q: query, page, per_page: PER_PAGE }),
        fetchAllMajors(),
        fetchAllFaculties(),
      ]);
      setData(classesRes);
      setMajors(majorsList);
      setFaculties(facultiesList);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Không thể tải danh sách lớp.');
    } finally {
      setLoading(false);
    }
  }, [query, page]);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setMaLop('');
    setTenLop('');
    setNganhId(majors[0] ? String(majors[0].id) : '');
    setKhoaHoc(String(new Date().getFullYear()));
    setCoVanId('');
    setActiveFlag('1');
    setFormError(null);
    setFieldErrors({});
    setModalOpen(true);
  }

  function openEdit(item: ClassGroup) {
    setEditing(item);
    setMaLop(item.ma_lop);
    setTenLop(item.ten_lop);
    setNganhId(String(item.nganh_id));
    setKhoaHoc(String(item.khoa_hoc));
    setCoVanId(item.co_van_id ? String(item.co_van_id) : '');
    setActiveFlag(String(item.dang_hoat_dong));
    setFormError(null);
    setFieldErrors({});
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!maLop.trim()) errs.ma_lop = 'Nhập mã lớp.';
    if (!tenLop.trim()) errs.ten_lop = 'Nhập tên lớp.';
    if (!nganhId) errs.nganh_id = 'Chọn ngành đào tạo.';
    const yearNum = Number(khoaHoc);
    if (!Number.isInteger(yearNum) || yearNum < 1 || yearNum > 32767) {
      errs.khoa_hoc = 'Khóa học không hợp lệ.';
    }
    if (coVanId.trim() && !/^[1-9]\d*$/.test(coVanId.trim())) {
      errs.co_van_id = 'ID cố vấn phải là số nguyên dương.';
    }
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
        ma_lop: maLop.trim(),
        ten_lop: tenLop.trim(),
        nganh_id: Number(nganhId),
        khoa_hoc: yearNum,
        co_van_id: coVanId.trim() ? Number(coVanId.trim()) : null,
        dang_hoat_dong: Number(activeFlag),
      };
      if (editing) {
        await api.admin.updateClass(editing.id, payload);
        notify('Đã cập nhật lớp.', 'success');
      } else {
        await api.admin.createClass(payload);
        notify('Đã tạo lớp mới.', 'success');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.field) setFieldErrors({ [err.field]: err.message });
        else setFormError(err.message);
      } else {
        setFormError('Không thể lưu dữ liệu lớp.');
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
      await api.admin.deleteClass(deleteTarget.id);
      notify(`Đã xóa lớp ${deleteTarget.ma_lop}.`, 'success');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setDeleteError(err instanceof ApiClientError ? err.message : 'Không thể xóa lớp.');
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
      {!loading && majors.length === 0 && (
        <Alert variant="warning">
          Chưa có Ngành.{' '}
          <Link to="/admin/majors" className="font-semibold underline">
            Mở danh mục Ngành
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
              placeholder="Tìm mã hoặc tên lớp"
              aria-label="Tìm lớp theo mã hoặc tên"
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
          disabled={majors.length === 0}
        >
          <Plus size={15} weight="bold" aria-hidden="true" />
          Thêm lớp
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      <Card className="overflow-hidden">
        {loading ? (
          <Spinner label="Đang tải danh sách lớp…" />
        ) : !data || data.items.length === 0 ? (
          <div className="px-5 py-10 text-sm text-muted">
            Chưa có dữ liệu lớp học.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="registry-table">
                <thead>
                  <tr>
                    <th>Mã lớp</th>
                    <th>Tên lớp</th>
                    <th>Ngành</th>
                    <th>Khoa</th>
                    <th>Khóa</th>
                    <th>Trạng thái</th>
                    <th className="text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item) => {
                    const major = majorMap.get(item.nganh_id);
                    const faculty = major ? facultyMap.get(major.khoa_id) : undefined;
                    const majorName = major ? major.ten_nganh : `Ngành #${item.nganh_id}`;
                    const facultyName = faculty ? faculty.ten_khoa : '';
                    return (
                      <tr key={item.id}>
                        <td className="font-code text-xs font-medium text-ink">
                          {item.ma_lop}
                        </td>
                        <td className="font-medium text-ink" title={item.ten_lop}>
                          <span className="cell-clip">{item.ten_lop}</span>
                        </td>
                        <td className="text-ink" title={majorName}>
                          <span className="cell-clip">{majorName}</span>
                        </td>
                        <td className="text-muted" title={facultyName}>
                          <span className="cell-clip">{facultyName}</span>
                        </td>
                        <td className="font-code text-xs font-medium text-ink">{item.khoa_hoc}</td>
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
        title={editing ? 'Chỉnh sửa lớp' : 'Thêm lớp mới'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4" noValidate>
          {formError && <Alert variant="error">{formError}</Alert>}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field id="ma-lop" label="Mã lớp" required error={fieldErrors.ma_lop}>
              <Input
                id="ma-lop"
                name="ma_lop"
                aria-required="true"
                value={maLop}
                onChange={(e) => setMaLop(e.target.value)}
                maxLength={20}
                className="font-code"
                hasError={Boolean(fieldErrors.ma_lop)}
              />
            </Field>

            <Field id="ten-lop" label="Tên lớp" required error={fieldErrors.ten_lop} className="sm:col-span-2">
              <Input
                id="ten-lop"
                name="ten_lop"
                aria-required="true"
                value={tenLop}
                onChange={(e) => setTenLop(e.target.value)}
                maxLength={150}
                hasError={Boolean(fieldErrors.ten_lop)}
              />
            </Field>

            <Field id="lop-nganh" label="Ngành đào tạo" required error={fieldErrors.nganh_id} className="sm:col-span-2">
              <Select
                id="lop-nganh"
                name="nganh_id"
                aria-required="true"
                value={nganhId}
                onChange={(e) => setNganhId(e.target.value)}
                hasError={Boolean(fieldErrors.nganh_id)}
              >
                <option value="">Chọn ngành</option>
                {majors.map((m) => {
                  const fac = facultyMap.get(m.khoa_id);
                  return (
                    <option key={m.id} value={m.id}>
                      {m.ma_nganh}: {m.ten_nganh}
                      {fac ? ` (${fac.ma_khoa})` : ''}
                    </option>
                  );
                })}
              </Select>
            </Field>

            <Field id="khoa-hoc" label="Khóa học" required error={fieldErrors.khoa_hoc}>
              <Input
                id="khoa-hoc"
                name="khoa_hoc"
                type="number"
                aria-required="true"
                min={1}
                max={32767}
                value={khoaHoc}
                onChange={(e) => setKhoaHoc(e.target.value)}
                className="font-code"
                hasError={Boolean(fieldErrors.khoa_hoc)}
              />
            </Field>

            <Field id="co-van-id" label="ID cố vấn" error={fieldErrors.co_van_id}>
              <Input
                id="co-van-id"
                name="co_van_id"
                value={coVanId}
                onChange={(e) => setCoVanId(e.target.value)}
                className="font-code"
                hasError={Boolean(fieldErrors.co_van_id)}
              />
            </Field>

            <Field id="lop-status" label="Trạng thái" error={fieldErrors.dang_hoat_dong}>
              <Select
                id="lop-status"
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
              {editing ? 'Lưu' : 'Tạo lớp'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Xác nhận xóa lớp"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Hủy
            </Button>
            <Button variant="danger" loading={deleting} onClick={handleDelete}>
              Xóa lớp
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-muted">
          {deleteError && <Alert variant="error">{deleteError}</Alert>}
          <p>
            Xóa lớp{' '}
            <strong className="text-ink">
              {deleteTarget?.ten_lop} ({deleteTarget?.ma_lop})
            </strong>
            ?
          </p>
        </div>
      </Modal>
    </div>
  );
}
