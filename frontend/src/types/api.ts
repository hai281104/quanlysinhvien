export type UserRole = 'admin' | 'student';

export interface AuthSession {
  id: number;
  role: UserRole;
  username: string;
  student_id: number | null;
  must_change_password: boolean;
  csrf_token: string;
}

export interface ApiSuccess<T> {
  data: T;
}

export interface ApiErrorPayload {
  error: {
    message: string;
    field?: string | null;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
}

export interface PublicStudentItem {
  mssv: string;
  ho_ten: string;
  ma_lop: string;
  ten_lop: string;
  ma_nganh: string;
  ten_nganh: string;
  ma_khoa: string;
  ten_khoa: string;
}

export type Gender = 'Nam' | 'Nữ' | 'Khác';

export type StudentStatus =
  | 'Đang học'
  | 'Bảo lưu'
  | 'Thôi học'
  | 'Đã tốt nghiệp';

export interface AdminStudentListItem extends PublicStudentItem {
  id: number;
  lop_id: number;
  nganh_id: number;
  khoa_id: number;
  khoa_hoc: number;
  trang_thai: StudentStatus;
}

export interface StudentProfile {
  id: number;
  mssv: string;
  ho_ten: string;
  ngay_sinh: string;
  gioi_tinh: Gender;
  noi_sinh: string | null;
  dan_toc: string | null;
  ton_giao: string | null;
  cccd: string | null;
  ngay_cap_cccd: string | null;
  noi_cap_cccd: string | null;
  email_truong: string | null;
  email_ca_nhan: string | null;
  so_dien_thoai: string | null;
  dia_chi_thuong_tru: string | null;
  dia_chi_tam_tru: string | null;
  ho_ten_cha: string | null;
  ho_ten_me: string | null;
  sdt_phu_huynh: string | null;
  anh_dai_dien: string | null;
  lop_id: number;
  he_dao_tao: string;
  ngay_nhap_hoc: string | null;
  trang_thai: StudentStatus;
  tao_luc: string;
  cap_nhat_luc: string | null;
  ma_lop: string;
  ten_lop: string;
  khoa_hoc: number;
  nganh_id: number;
  ma_nganh: string;
  ten_nganh: string;
  khoa_id: number;
  ma_khoa: string;
  ten_khoa: string;
}

export interface Faculty {
  id: number;
  ma_khoa: string;
  ten_khoa: string;
  dang_hoat_dong: 0 | 1;
}

export interface Major {
  id: number;
  ma_nganh: string;
  ten_nganh: string;
  khoa_id: number;
  dang_hoat_dong: 0 | 1;
}

export interface ClassGroup {
  id: number;
  ma_lop: string;
  ten_lop: string;
  nganh_id: number;
  khoa_hoc: number;
  co_van_id: number | null;
  dang_hoat_dong: 0 | 1;
}

export interface CreateStudentPayload {
  mssv: string;
  ho_ten: string;
  ngay_sinh: string;
  gioi_tinh: Gender;
  lop_id: number;
  password: string;
  noi_sinh?: string | null;
  dan_toc?: string | null;
  ton_giao?: string | null;
  cccd?: string | null;
  ngay_cap_cccd?: string | null;
  noi_cap_cccd?: string | null;
  email_truong?: string | null;
  email_ca_nhan?: string | null;
  so_dien_thoai?: string | null;
  dia_chi_thuong_tru?: string | null;
  dia_chi_tam_tru?: string | null;
  ho_ten_cha?: string | null;
  ho_ten_me?: string | null;
  sdt_phu_huynh?: string | null;
  anh_dai_dien?: string | null;
  he_dao_tao?: string;
  ngay_nhap_hoc?: string | null;
  trang_thai?: StudentStatus;
}

export type UpdateStudentPayload = Partial<Omit<CreateStudentPayload, 'password'>>;
