import type {
  AdminStudentListItem,
  ApiErrorPayload,
  ApiSuccess,
  AuthSession,
  ClassGroup,
  CreateStudentPayload,
  Faculty,
  Major,
  PaginatedResponse,
  PublicStudentItem,
  StudentProfile,
  UpdateStudentPayload,
} from '../types/api';

export class ApiClientError extends Error {
  status: number;
  field?: string | null;

  constructor(status: number, message: string, field?: string | null) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.field = field;
  }
}

let csrfToken: string | null = null;
let onUnauthorizedHandler: (() => void) | null = null;

export function setCsrfToken(token: string | null) {
  csrfToken = token;
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorizedHandler = handler;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  requireCsrf?: boolean;
  skipUnauthorizedHook?: boolean;
  signal?: AbortSignal;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {
    method = 'GET',
    body,
    requireCsrf = method !== 'GET',
    skipUnauthorizedHook = false,
    signal,
  } = options;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (requireCsrf && csrfToken) {
    headers['X-CSRF-Token'] = csrfToken;
  }

  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      credentials: 'same-origin',
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new ApiClientError(0, 'Không thể kết nối tới máy chủ API. Hãy kiểm tra dịch vụ backend đang chạy.');
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    if (!response.ok) {
      throw new ApiClientError(response.status, `Máy chủ trả về mã lỗi HTTP ${response.status}.`);
    }
    throw new ApiClientError(response.status, 'Phản hồi từ máy chủ không đúng định dạng JSON.');
  }

  if (!response.ok) {
    const errPayload = payload as Partial<ApiErrorPayload>;
    const message = errPayload?.error?.message || `Yêu cầu thất bại (HTTP ${response.status}).`;
    const field = errPayload?.error?.field ?? null;
    if (response.status === 401 && !skipUnauthorizedHook && onUnauthorizedHandler) {
      onUnauthorizedHandler();
    }
    throw new ApiClientError(response.status, message, field);
  }

  return (payload as ApiSuccess<T>).data;
}

function buildQuery(params: Record<string, string | number | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export const api = {
  health: () => request<{ status: string }>('/health', { skipUnauthorizedHook: true }),

  searchPublicStudents: (
    params: { q: string; page?: number; per_page?: number },
    signal?: AbortSignal,
  ) =>
    request<PaginatedResponse<PublicStudentItem>>(
      `/students/search${buildQuery(params)}`,
      { signal, skipUnauthorizedHook: true },
    ),

  auth: {
    me: () => request<AuthSession | null>('/auth/me', { skipUnauthorizedHook: true }),
    login: (username: string, password: string) =>
      request<AuthSession>('/auth/login', {
        method: 'POST',
        body: { username, password },
        requireCsrf: false,
        skipUnauthorizedHook: true,
      }),
    logout: () => request<void>('/auth/logout', { method: 'POST', requireCsrf: true }),
    changePassword: (current_password: string, new_password: string) =>
      request<AuthSession>('/auth/password', {
        method: 'POST',
        body: { current_password, new_password },
        requireCsrf: true,
      }),
  },

  student: {
    me: () => request<StudentProfile>('/me'),
  },

  admin: {
    listFaculties: (params: { q?: string; page?: number; per_page?: number } = {}) =>
      request<PaginatedResponse<Faculty>>(`/admin/faculties${buildQuery(params)}`),
    getFaculty: (id: number) => request<Faculty>(`/admin/faculties/${id}`),
    createFaculty: (body: { ma_khoa: string; ten_khoa: string; dang_hoat_dong?: number }) =>
      request<Faculty>('/admin/faculties', { method: 'POST', body }),
    updateFaculty: (
      id: number,
      body: Partial<{ ma_khoa: string; ten_khoa: string; dang_hoat_dong: number }>,
    ) => request<Faculty>(`/admin/faculties/${id}`, { method: 'PATCH', body }),
    deleteFaculty: (id: number) =>
      request<void>(`/admin/faculties/${id}`, { method: 'DELETE' }),

    listMajors: (params: { q?: string; page?: number; per_page?: number } = {}) =>
      request<PaginatedResponse<Major>>(`/admin/majors${buildQuery(params)}`),
    getMajor: (id: number) => request<Major>(`/admin/majors/${id}`),
    createMajor: (body: {
      ma_nganh: string;
      ten_nganh: string;
      khoa_id: number;
      dang_hoat_dong?: number;
    }) => request<Major>('/admin/majors', { method: 'POST', body }),
    updateMajor: (
      id: number,
      body: Partial<{
        ma_nganh: string;
        ten_nganh: string;
        khoa_id: number;
        dang_hoat_dong: number;
      }>,
    ) => request<Major>(`/admin/majors/${id}`, { method: 'PATCH', body }),
    deleteMajor: (id: number) => request<void>(`/admin/majors/${id}`, { method: 'DELETE' }),

    listClasses: (params: { q?: string; page?: number; per_page?: number } = {}) =>
      request<PaginatedResponse<ClassGroup>>(`/admin/classes${buildQuery(params)}`),
    getClass: (id: number) => request<ClassGroup>(`/admin/classes/${id}`),
    createClass: (body: {
      ma_lop: string;
      ten_lop: string;
      nganh_id: number;
      khoa_hoc: number;
      co_van_id?: number | null;
      dang_hoat_dong?: number;
    }) => request<ClassGroup>('/admin/classes', { method: 'POST', body }),
    updateClass: (
      id: number,
      body: Partial<{
        ma_lop: string;
        ten_lop: string;
        nganh_id: number;
        khoa_hoc: number;
        co_van_id: number | null;
        dang_hoat_dong: number;
      }>,
    ) => request<ClassGroup>(`/admin/classes/${id}`, { method: 'PATCH', body }),
    deleteClass: (id: number) => request<void>(`/admin/classes/${id}`, { method: 'DELETE' }),

    listStudents: (params: { q?: string; page?: number; per_page?: number } = {}) =>
      request<PaginatedResponse<AdminStudentListItem>>(`/admin/students${buildQuery(params)}`),
    getStudent: (id: number) => request<StudentProfile>(`/admin/students/${id}`),
    createStudent: (body: CreateStudentPayload) =>
      request<StudentProfile>('/admin/students', { method: 'POST', body }),
    updateStudent: (id: number, body: UpdateStudentPayload) =>
      request<StudentProfile>(`/admin/students/${id}`, { method: 'PATCH', body }),
    deleteStudent: (id: number) =>
      request<void>(`/admin/students/${id}`, { method: 'DELETE' }),
    resetStudentPassword: (id: number, password: string) =>
      request<void>(`/admin/students/${id}/password`, {
        method: 'POST',
        body: { password },
      }),
  },
};

export function utf8ByteLength(value: string): number {
  return new TextEncoder().encode(value).length;
}

export function validatePasswordLocal(value: string): string | null {
  const charCount = Array.from(value).length;
  const byteLen = utf8ByteLength(value);
  if (charCount < 10) {
    return 'Mật khẩu cần ít nhất 10 ký tự.';
  }
  if (byteLen > 72) {
    return 'Mật khẩu tối đa 72 byte UTF-8.';
  }
  return null;
}
