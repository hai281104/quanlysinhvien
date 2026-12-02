import { useEffect, useState, type FormEvent } from 'react';
import { Copy, Eye, EyeSlash, MagicWand } from '@phosphor-icons/react';
import {
  api,
  ApiClientError,
  validatePasswordLocal,
} from '../../lib/api';
import { generateStrongPassword } from '../../lib/catalogs';
import { normalizeDateInput } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import type {
  ClassGroup,
  CreateStudentPayload,
  Faculty,
  Gender,
  Major,
  StudentProfile,
  StudentStatus,
  UpdateStudentPayload,
} from '../../types/api';
import { Modal } from '../../components/ui/Modal';
import {
  Alert,
  Button,
  Field,
  Input,
  Select,
} from '../../components/ui/Primitives';

interface StudentFormModalProps {
  open: boolean;
  onClose: () => void;
  student: StudentProfile | null;
  classes: ClassGroup[];
  majors: Major[];
  faculties: Faculty[];
  onSaved: () => void;
}

interface FormState {
  mssv: string;
  ho_ten: string;
  ngay_sinh: string;
  gioi_tinh: Gender;
  lop_id: string;
  password: string;
  he_dao_tao: string;
  ngay_nhap_hoc: string;
  trang_thai: StudentStatus;
  noi_sinh: string;
  dan_toc: string;
  ton_giao: string;
  cccd: string;
  ngay_cap_cccd: string;
  noi_cap_cccd: string;
  email_truong: string;
  email_ca_nhan: string;
  so_dien_thoai: string;
  dia_chi_thuong_tru: string;
  dia_chi_tam_tru: string;
  ho_ten_cha: string;
  ho_ten_me: string;
  sdt_phu_huynh: string;
  anh_dai_dien: string;
}

type FormTab = 'academic' | 'personal' | 'contact';

const TAB_FIELDS: Record<FormTab, Array<keyof FormState>> = {
  academic: ['mssv', 'ho_ten', 'lop_id', 'trang_thai', 'he_dao_tao', 'ngay_nhap_hoc', 'password', 'anh_dai_dien'],
  personal: ['ngay_sinh', 'gioi_tinh', 'noi_sinh', 'dan_toc', 'ton_giao', 'cccd', 'ngay_cap_cccd', 'noi_cap_cccd'],
  contact: ['email_truong', 'email_ca_nhan', 'so_dien_thoai', 'dia_chi_thuong_tru', 'dia_chi_tam_tru', 'ho_ten_cha', 'ho_ten_me', 'sdt_phu_huynh'],
};

const TABS: Array<{ id: FormTab; label: string }> = [
  { id: 'academic', label: 'Học vụ' },
  { id: 'personal', label: 'Cá nhân và CCCD' },
  { id: 'contact', label: 'Liên hệ và gia đình' },
];

const GENDERS: Gender[] = ['Nam', 'Nữ', 'Khác'];
const STATUSES: StudentStatus[] = ['Đang học', 'Bảo lưu', 'Thôi học', 'Đã tốt nghiệp'];

function tabForField(field: string): FormTab {
  if (TAB_FIELDS.personal.includes(field as keyof FormState)) return 'personal';
  if (TAB_FIELDS.contact.includes(field as keyof FormState)) return 'contact';
  return 'academic';
}

function toFormState(student: StudentProfile | null, defaultClassId: string): FormState {
  if (!student) {
    return {
      mssv: '',
      ho_ten: '',
      ngay_sinh: '',
      gioi_tinh: 'Nam',
      lop_id: defaultClassId,
      password: '',
      he_dao_tao: 'Chính quy',
      ngay_nhap_hoc: '',
      trang_thai: 'Đang học',
      noi_sinh: '',
      dan_toc: '',
      ton_giao: '',
      cccd: '',
      ngay_cap_cccd: '',
      noi_cap_cccd: '',
      email_truong: '',
      email_ca_nhan: '',
      so_dien_thoai: '',
      dia_chi_thuong_tru: '',
      dia_chi_tam_tru: '',
      ho_ten_cha: '',
      ho_ten_me: '',
      sdt_phu_huynh: '',
      anh_dai_dien: '',
    };
  }
  return {
    mssv: student.mssv,
    ho_ten: student.ho_ten,
    ngay_sinh: normalizeDateInput(student.ngay_sinh),
    gioi_tinh: student.gioi_tinh,
    lop_id: String(student.lop_id),
    password: '',
    he_dao_tao: student.he_dao_tao || 'Chính quy',
    ngay_nhap_hoc: normalizeDateInput(student.ngay_nhap_hoc),
    trang_thai: student.trang_thai,
    noi_sinh: student.noi_sinh ?? '',
    dan_toc: student.dan_toc ?? '',
    ton_giao: student.ton_giao ?? '',
    cccd: student.cccd ?? '',
    ngay_cap_cccd: normalizeDateInput(student.ngay_cap_cccd),
    noi_cap_cccd: student.noi_cap_cccd ?? '',
    email_truong: student.email_truong ?? '',
    email_ca_nhan: student.email_ca_nhan ?? '',
    so_dien_thoai: student.so_dien_thoai ?? '',
    dia_chi_thuong_tru: student.dia_chi_thuong_tru ?? '',
    dia_chi_tam_tru: student.dia_chi_tam_tru ?? '',
    ho_ten_cha: student.ho_ten_cha ?? '',
    ho_ten_me: student.ho_ten_me ?? '',
    sdt_phu_huynh: student.sdt_phu_huynh ?? '',
    anh_dai_dien: student.anh_dai_dien ?? '',
  };
}

const NULLABLE_TEXT_FIELDS: Array<keyof Omit<FormState, 'password' | 'lop_id' | 'gioi_tinh' | 'trang_thai'>> = [
  'noi_sinh',
  'dan_toc',
  'ton_giao',
  'cccd',
  'ngay_cap_cccd',
  'noi_cap_cccd',
  'email_truong',
  'email_ca_nhan',
  'so_dien_thoai',
  'dia_chi_thuong_tru',
  'dia_chi_tam_tru',
  'ho_ten_cha',
  'ho_ten_me',
  'sdt_phu_huynh',
  'anh_dai_dien',
  'ngay_nhap_hoc',
];

export function StudentFormModal({
  open,
  onClose,
  student,
  classes,
  majors,
  faculties,
  onSaved,
}: StudentFormModalProps) {
  const { notify } = useToast();
  const isEdit = Boolean(student);
  const defaultClassId = classes[0] ? String(classes[0].id) : '';

  const [activeTab, setActiveTab] = useState<FormTab>('academic');
  const [form, setForm] = useState<FormState>(() => toFormState(student, defaultClassId));
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      setActiveTab('academic');
      setForm(toFormState(student, classes[0] ? String(classes[0].id) : ''));
      setShowPassword(false);
      setFormError(null);
      setFieldErrors({});
    }
  }, [open, student, classes]);

  const majorMap = new Map(majors.map((m) => [m.id, m]));
  const facultyMap = new Map(faculties.map((f) => [f.id, f]));

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleGeneratePassword() {
    const pw = generateStrongPassword(14);
    updateField('password', pw);
    setShowPassword(true);
  }

  async function handleCopyPassword() {
    if (!form.password) return;
    try {
      await navigator.clipboard.writeText(form.password);
      notify('Đã sao chép mật khẩu.', 'info');
    } catch {
      notify('Không thể tự động sao chép.', 'info');
    }
  }

  function tabErrorCount(tab: FormTab): number {
    return TAB_FIELDS[tab].filter((field) => Boolean(fieldErrors[field])).length;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.mssv.trim()) errs.mssv = 'Nhập MSSV.';
    if (!form.ho_ten.trim()) errs.ho_ten = 'Nhập họ tên.';
    if (!form.ngay_sinh) errs.ngay_sinh = 'Chọn ngày sinh.';
    if (!form.lop_id) errs.lop_id = 'Chọn lớp.';
    if (!form.he_dao_tao.trim()) errs.he_dao_tao = 'Không được để trống.';

    if (!isEdit) {
      const pwErr = validatePasswordLocal(form.password);
      if (pwErr) errs.password = pwErr;
    }

    const firstErrorField = Object.keys(errs)[0];
    if (firstErrorField) {
      setFieldErrors(errs);
      setFormError(null);
      setActiveTab(tabForField(firstErrorField));
      return;
    }

    setSaving(true);
    setFieldErrors({});
    setFormError(null);

    try {
      if (!isEdit) {
        const payload: CreateStudentPayload = {
          mssv: form.mssv.trim(),
          ho_ten: form.ho_ten.trim(),
          ngay_sinh: form.ngay_sinh,
          gioi_tinh: form.gioi_tinh,
          lop_id: Number(form.lop_id),
          password: form.password,
          he_dao_tao: form.he_dao_tao.trim(),
          trang_thai: form.trang_thai,
        };
        for (const key of NULLABLE_TEXT_FIELDS) {
          const val = form[key].trim();
          if (val !== '') {
            (payload as unknown as Record<string, unknown>)[key] = val;
          }
        }
        await api.admin.createStudent(payload);
        notify(`Đã thêm sinh viên ${payload.mssv}.`, 'success');
      } else if (student) {
        const baseline = toFormState(student, defaultClassId);
        const patch: UpdateStudentPayload = {};

        if (form.mssv.trim() !== baseline.mssv) patch.mssv = form.mssv.trim();
        if (form.ho_ten.trim() !== baseline.ho_ten) patch.ho_ten = form.ho_ten.trim();
        if (form.ngay_sinh !== baseline.ngay_sinh) patch.ngay_sinh = form.ngay_sinh;
        if (form.gioi_tinh !== baseline.gioi_tinh) patch.gioi_tinh = form.gioi_tinh;
        if (form.lop_id !== baseline.lop_id) patch.lop_id = Number(form.lop_id);
        if (form.he_dao_tao.trim() !== baseline.he_dao_tao) {
          patch.he_dao_tao = form.he_dao_tao.trim();
        }
        if (form.trang_thai !== baseline.trang_thai) patch.trang_thai = form.trang_thai;

        for (const key of NULLABLE_TEXT_FIELDS) {
          const nextVal = form[key].trim();
          if (nextVal !== baseline[key].trim()) {
            (patch as unknown as Record<string, unknown>)[key] = nextVal === '' ? null : nextVal;
          }
        }

        if (Object.keys(patch).length === 0) {
          onClose();
          return;
        }

        await api.admin.updateStudent(student.id, patch);
        notify('Đã cập nhật hồ sơ sinh viên.', 'success');
      }

      onSaved();
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.field) {
          setFieldErrors({ [err.field]: err.message });
          setFormError(null);
          setActiveTab(tabForField(err.field));
        } else {
          setFormError(err.message);
        }
      } else {
        setFormError('Không thể lưu hồ sơ sinh viên.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={isEdit ? `Chỉnh sửa hồ sơ (${student?.mssv})` : 'Thêm sinh viên mới'}
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Sunken groove tab selector */}
        <div
          role="tablist"
          aria-label="Nhóm thông tin hồ sơ"
          className="groove-track flex items-center gap-1 overflow-x-auto p-1"
        >
          {TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            const errCount = tabErrorCount(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className="groove-tab flex-1 px-3.5 py-2 text-sm font-medium"
              >
                <span>{tab.label}</span>
                {errCount > 0 && (
                  <span className="font-code ml-1.5 rounded-input bg-error-surface px-1.5 py-0.5 text-xs font-semibold text-error">
                    {errCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {formError && <Alert variant="error">{formError}</Alert>}

        {/* Tab 1: Academic & Account */}
        {activeTab === 'academic' && (
          <div role="tabpanel" className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field id="sv-mssv" label="MSSV" required error={fieldErrors.mssv}>
                <Input
                  id="sv-mssv"
                  name="mssv"
                  aria-required="true"
                  value={form.mssv}
                  onChange={(e) => updateField('mssv', e.target.value)}
                  maxLength={15}
                  className="font-code"
                  hasError={Boolean(fieldErrors.mssv)}
                />
              </Field>

              <Field
                id="sv-ho-ten"
                label="Họ và tên"
                required
                error={fieldErrors.ho_ten}
                className="sm:col-span-2"
              >
                <Input
                  id="sv-ho-ten"
                  name="ho_ten"
                  aria-required="true"
                  value={form.ho_ten}
                  onChange={(e) => updateField('ho_ten', e.target.value)}
                  maxLength={100}
                  hasError={Boolean(fieldErrors.ho_ten)}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field
                id="sv-lop"
                label="Lớp sinh viên"
                required
                error={fieldErrors.lop_id}
                className="sm:col-span-2"
              >
                <Select
                  id="sv-lop"
                  name="lop_id"
                  aria-required="true"
                  value={form.lop_id}
                  onChange={(e) => updateField('lop_id', e.target.value)}
                  hasError={Boolean(fieldErrors.lop_id)}
                >
                  <option value="">Chọn lớp</option>
                  {classes.map((c) => {
                    const major = majorMap.get(c.nganh_id);
                    const fac = major ? facultyMap.get(major.khoa_id) : undefined;
                    return (
                      <option key={c.id} value={c.id}>
                        {c.ma_lop}: {c.ten_lop} (K{c.khoa_hoc}
                        {major ? `, ${major.ma_nganh}` : ''}
                        {fac ? `/${fac.ma_khoa}` : ''})
                      </option>
                    );
                  })}
                </Select>
              </Field>

              <Field id="sv-trang-thai" label="Trạng thái" error={fieldErrors.trang_thai}>
                <Select
                  id="sv-trang-thai"
                  name="trang_thai"
                  value={form.trang_thai}
                  onChange={(e) => updateField('trang_thai', e.target.value as StudentStatus)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field id="sv-he-dao-tao" label="Hệ đào tạo" error={fieldErrors.he_dao_tao}>
                <Input
                  id="sv-he-dao-tao"
                  name="he_dao_tao"
                  value={form.he_dao_tao}
                  onChange={(e) => updateField('he_dao_tao', e.target.value)}
                  maxLength={30}
                  hasError={Boolean(fieldErrors.he_dao_tao)}
                />
              </Field>

              <Field id="sv-ngay-nhap-hoc" label="Ngày nhập học" error={fieldErrors.ngay_nhap_hoc}>
                <Input
                  id="sv-ngay-nhap-hoc"
                  name="ngay_nhap_hoc"
                  type="date"
                  value={form.ngay_nhap_hoc}
                  onChange={(e) => updateField('ngay_nhap_hoc', e.target.value)}
                  hasError={Boolean(fieldErrors.ngay_nhap_hoc)}
                />
              </Field>

              <Field id="sv-avatar" label="Ảnh đại diện (URL)" error={fieldErrors.anh_dai_dien}>
                <Input
                  id="sv-avatar"
                  name="anh_dai_dien"
                  value={form.anh_dai_dien}
                  onChange={(e) => updateField('anh_dai_dien', e.target.value)}
                  maxLength={255}
                />
              </Field>
            </div>

            {!isEdit && (
              <div className="rounded-input bg-paper-2 p-4">
                <Field
                  id="sv-password"
                  label="Mật khẩu khởi tạo (tối thiểu 10 ký tự)"
                  required
                  error={fieldErrors.password}
                >
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative flex-1">
                      <Input
                        id="sv-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        aria-required="true"
                        value={form.password}
                        onChange={(e) => updateField('password', e.target.value)}
                        className="font-code pr-11"
                        hasError={Boolean(fieldErrors.password)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                        className="icon-hit absolute top-1/2 right-2.5 -translate-y-1/2 rounded-input p-1 text-muted hover:bg-paper-3 hover:text-ink"
                      >
                        {showPassword ? (
                          <EyeSlash size={15} aria-hidden="true" />
                        ) : (
                          <Eye size={15} aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="md" onClick={handleGeneratePassword}>
                        <MagicWand size={14} aria-hidden="true" />
                        Tạo ngẫu nhiên
                      </Button>
                      {form.password && (
                        <Button variant="outline" size="md" onClick={handleCopyPassword}>
                          <Copy size={14} aria-hidden="true" />
                          Chép
                        </Button>
                      )}
                    </div>
                  </div>
                </Field>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Personal & ID */}
        {activeTab === 'personal' && (
          <div role="tabpanel" className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field id="sv-ngay-sinh" label="Ngày sinh" required error={fieldErrors.ngay_sinh}>
                <Input
                  id="sv-ngay-sinh"
                  name="ngay_sinh"
                  type="date"
                  aria-required="true"
                  value={form.ngay_sinh}
                  onChange={(e) => updateField('ngay_sinh', e.target.value)}
                  hasError={Boolean(fieldErrors.ngay_sinh)}
                />
              </Field>

              <Field id="sv-gioi-tinh" label="Giới tính" required error={fieldErrors.gioi_tinh}>
                <Select
                  id="sv-gioi-tinh"
                  name="gioi_tinh"
                  aria-required="true"
                  value={form.gioi_tinh}
                  onChange={(e) => updateField('gioi_tinh', e.target.value as Gender)}
                >
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field id="sv-noi-sinh" label="Nơi sinh" error={fieldErrors.noi_sinh}>
                <Input
                  id="sv-noi-sinh"
                  name="noi_sinh"
                  value={form.noi_sinh}
                  onChange={(e) => updateField('noi_sinh', e.target.value)}
                  maxLength={100}
                />
              </Field>

              <Field id="sv-dan-toc" label="Dân tộc" error={fieldErrors.dan_toc}>
                <Input
                  id="sv-dan-toc"
                  name="dan_toc"
                  value={form.dan_toc}
                  onChange={(e) => updateField('dan_toc', e.target.value)}
                  maxLength={30}
                />
              </Field>

              <Field id="sv-ton-giao" label="Tôn giáo" error={fieldErrors.ton_giao}>
                <Input
                  id="sv-ton-giao"
                  name="ton_giao"
                  value={form.ton_giao}
                  onChange={(e) => updateField('ton_giao', e.target.value)}
                  maxLength={30}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-rule pt-4 sm:grid-cols-3">
              <Field id="sv-cccd" label="Số CCCD" error={fieldErrors.cccd}>
                <Input
                  id="sv-cccd"
                  name="cccd"
                  value={form.cccd}
                  onChange={(e) => updateField('cccd', e.target.value)}
                  maxLength={12}
                  className="font-code"
                  hasError={Boolean(fieldErrors.cccd)}
                />
              </Field>

              <Field id="sv-ngay-cap" label="Ngày cấp CCCD" error={fieldErrors.ngay_cap_cccd}>
                <Input
                  id="sv-ngay-cap"
                  name="ngay_cap_cccd"
                  type="date"
                  value={form.ngay_cap_cccd}
                  onChange={(e) => updateField('ngay_cap_cccd', e.target.value)}
                />
              </Field>

              <Field id="sv-noi-cap" label="Nơi cấp CCCD" error={fieldErrors.noi_cap_cccd}>
                <Input
                  id="sv-noi-cap"
                  name="noi_cap_cccd"
                  value={form.noi_cap_cccd}
                  onChange={(e) => updateField('noi_cap_cccd', e.target.value)}
                  maxLength={100}
                />
              </Field>
            </div>
          </div>
        )}

        {/* Tab 3: Contact & Family */}
        {activeTab === 'contact' && (
          <div role="tabpanel" className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field id="sv-email-truong" label="Email trường" error={fieldErrors.email_truong}>
                <Input
                  id="sv-email-truong"
                  name="email_truong"
                  type="email"
                  value={form.email_truong}
                  onChange={(e) => updateField('email_truong', e.target.value)}
                  maxLength={100}
                  hasError={Boolean(fieldErrors.email_truong)}
                />
              </Field>

              <Field id="sv-email-cn" label="Email cá nhân" error={fieldErrors.email_ca_nhan}>
                <Input
                  id="sv-email-cn"
                  name="email_ca_nhan"
                  type="email"
                  value={form.email_ca_nhan}
                  onChange={(e) => updateField('email_ca_nhan', e.target.value)}
                  maxLength={100}
                  hasError={Boolean(fieldErrors.email_ca_nhan)}
                />
              </Field>

              <Field id="sv-sdt" label="Số điện thoại" error={fieldErrors.so_dien_thoai}>
                <Input
                  id="sv-sdt"
                  name="so_dien_thoai"
                  value={form.so_dien_thoai}
                  onChange={(e) => updateField('so_dien_thoai', e.target.value)}
                  maxLength={15}
                  className="font-code"
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="sv-dc-thuong-tru" label="Địa chỉ thường trú" error={fieldErrors.dia_chi_thuong_tru}>
                <Input
                  id="sv-dc-thuong-tru"
                  name="dia_chi_thuong_tru"
                  value={form.dia_chi_thuong_tru}
                  onChange={(e) => updateField('dia_chi_thuong_tru', e.target.value)}
                  maxLength={255}
                />
              </Field>

              <Field id="sv-dc-tam-tru" label="Địa chỉ tạm trú" error={fieldErrors.dia_chi_tam_tru}>
                <Input
                  id="sv-dc-tam-tru"
                  name="dia_chi_tam_tru"
                  value={form.dia_chi_tam_tru}
                  onChange={(e) => updateField('dia_chi_tam_tru', e.target.value)}
                  maxLength={255}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-rule pt-4 sm:grid-cols-3">
              <Field id="sv-cha" label="Họ tên cha" error={fieldErrors.ho_ten_cha}>
                <Input
                  id="sv-cha"
                  name="ho_ten_cha"
                  value={form.ho_ten_cha}
                  onChange={(e) => updateField('ho_ten_cha', e.target.value)}
                  maxLength={100}
                />
              </Field>

              <Field id="sv-me" label="Họ tên mẹ" error={fieldErrors.ho_ten_me}>
                <Input
                  id="sv-me"
                  name="ho_ten_me"
                  value={form.ho_ten_me}
                  onChange={(e) => updateField('ho_ten_me', e.target.value)}
                  maxLength={100}
                />
              </Field>

              <Field id="sv-sdt-ph" label="SĐT phụ huynh" error={fieldErrors.sdt_phu_huynh}>
                <Input
                  id="sv-sdt-ph"
                  name="sdt_phu_huynh"
                  value={form.sdt_phu_huynh}
                  onChange={(e) => updateField('sdt_phu_huynh', e.target.value)}
                  maxLength={15}
                  className="font-code"
                />
              </Field>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 border-t border-rule pt-4">
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" loading={saving}>
            {isEdit ? 'Lưu thay đổi' : 'Tạo sinh viên'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
