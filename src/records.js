'use strict';

const { ApiError } = require('./errors');
const { hashPassword } = require('./auth');
const { transaction } = require('./transaction');

const DIRECTORY_COLUMNS = `sv.mssv, sv.ho_ten, l.ma_lop, l.ten_lop,
    n.ma_nganh, n.ten_nganh, k.ma_khoa, k.ten_khoa`;
const STUDENT_FROM = `FROM sinh_vien sv
    JOIN lop l ON l.id = sv.lop_id
    JOIN nganh n ON n.id = l.nganh_id
    JOIN khoa k ON k.id = n.khoa_id`;
const PROFILE_COLUMNS = `sv.*, l.ma_lop, l.ten_lop, l.khoa_hoc, n.id AS nganh_id,
    n.ma_nganh, n.ten_nganh, k.id AS khoa_id, k.ma_khoa, k.ten_khoa`;

// Numeric rules specify the maximum number of characters for a text column.
const STUDENT = {
  table: 'sinh_vien',
  required: ['mssv', 'ho_ten', 'ngay_sinh', 'gioi_tinh', 'lop_id'],
  defaults: ['he_dao_tao', 'trang_thai'],
  fields: {
    mssv: 15, ho_ten: 100, ngay_sinh: 'date', gioi_tinh: ['Nam', 'Nữ', 'Khác'],
    noi_sinh: 100, dan_toc: 30, ton_giao: 30, cccd: 12, ngay_cap_cccd: 'date',
    noi_cap_cccd: 100, email_truong: 100, email_ca_nhan: 100, so_dien_thoai: 15,
    dia_chi_thuong_tru: 255, dia_chi_tam_tru: 255, ho_ten_cha: 100, ho_ten_me: 100,
    sdt_phu_huynh: 15, anh_dai_dien: 255, lop_id: 'id', he_dao_tao: 30,
    ngay_nhap_hoc: 'date', trang_thai: ['Đang học', 'Bảo lưu', 'Thôi học', 'Đã tốt nghiệp'],
  },
};
const CATALOGS = {
  faculties: {
    table: 'khoa', code: 'ma_khoa', name: 'ten_khoa',
    required: ['ma_khoa', 'ten_khoa'], defaults: ['dang_hoat_dong'],
    fields: { ma_khoa: 20, ten_khoa: 150, dang_hoat_dong: 'flag' },
  },
  majors: {
    table: 'nganh', code: 'ma_nganh', name: 'ten_nganh',
    required: ['ma_nganh', 'ten_nganh', 'khoa_id'], defaults: ['dang_hoat_dong'],
    fields: { ma_nganh: 20, ten_nganh: 150, khoa_id: 'id', dang_hoat_dong: 'flag' },
  },
  classes: {
    table: 'lop', code: 'ma_lop', name: 'ten_lop',
    required: ['ma_lop', 'ten_lop', 'nganh_id', 'khoa_hoc'], defaults: ['dang_hoat_dong'],
    fields: {
      ma_lop: 20, ten_lop: 150, nganh_id: 'id', khoa_hoc: 'year',
      co_van_id: 'id', dang_hoat_dong: 'flag',
    },
  },
};

function catalog(resource) {
  if (!Object.hasOwn(CATALOGS, resource)) {
    throw new ApiError(404, 'Không tìm thấy danh mục.');
  }
  return CATALOGS[resource];
}

function positiveInt(value, field, max = 2147483647) {
  const number = typeof value === 'string' && /^[0-9]+$/.test(value) ? Number(value) : value;
  if (!Number.isInteger(number) || number < 1 || number > max) {
    throw new ApiError(422, `Trường ${field} phải là số nguyên từ 1 đến ${max}.`, field);
  }
  return number;
}

function fieldValue(field, value, rule) {
  if (rule === 'id' || rule === 'year') {
    return positiveInt(value, field, rule === 'year' ? 32767 : 2147483647);
  }
  if (rule === 'flag' && [true, false, 1, 0, '1', '0'].includes(value)) {
    return Number(value);
  }
  if (typeof value === 'string') {
    if (rule === 'date' && /^[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}$/.test(value)) {
      const date = new Date(value + 'T00:00:00.000Z');
      if (!Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value) return value;
    }
    if (Array.isArray(rule) && rule.includes(value)) return value;
    if (typeof rule === 'number' && Array.from(value).length <= rule) {
      if (['email_ca_nhan', 'email_truong'].includes(field) && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/u.test(value)) {
        throw new ApiError(422, `Địa chỉ email trong trường ${field} không hợp lệ.`, field);
      }
      return value;
    }
  }
  throw new ApiError(422, `Giá trị của trường ${field} không hợp lệ.`, field);
}

function validate(input, spec, partial) {
  if (!partial) {
    const missing = spec.required.filter(field => !Object.hasOwn(input, field));
    if (missing.length) {
      throw new ApiError(422, `Thiếu trường bắt buộc ${missing.join(', ')}.`, missing[0]);
    }
  }
  const fields = Object.entries(input);
  if (!fields.length || fields.some(([field]) => !Object.hasOwn(spec.fields, field))) {
    throw new ApiError(422, 'Vui lòng chỉ gửi các trường được phép chỉnh sửa.');
  }
  const result = {};
  for (const [field, raw] of fields) {
    const value = typeof raw === 'string' ? raw.trim() : raw;
    if (value === null || value === '') {
      if (spec.required.includes(field) || spec.defaults.includes(field)) {
        throw new ApiError(422, `Trường ${field} không được để trống.`, field);
      }
      result[field] = null;
    } else {
      result[field] = fieldValue(field, value, spec.fields[field]);
    }
  }
  return result;
}

function searchTerm(query, isPublic) {
  const term = query.q ?? '';
  if (typeof term !== 'string') throw new ApiError(422, 'Từ khóa tra cứu không hợp lệ.', 'q');
  const trimmed = term.trim();
  const length = Array.from(trimmed).length;
  if (isPublic && length < 2) {
    throw new ApiError(422, 'Nhập ít nhất 2 ký tự của MSSV hoặc họ tên để tra cứu.', 'q');
  }
  if (length > 100) throw new ApiError(422, 'Từ khóa tra cứu tối đa 100 ký tự.', 'q');
  return trimmed;
}

// All SQL identifiers come from the projections and catalog definitions above.
async function page(db, columns, from, searchColumns, term, order, query, maxSize) {
  const pageNumber = positiveInt(query.page ?? 1, 'page');
  const size = positiveInt(query.per_page ?? 20, 'per_page', maxSize);
  const offset = (pageNumber - 1) * size;
  const params = [];
  let source = from;
  if (term) {
    const pattern = '%' + term.replace(/[!%_]/g, '!$&') + '%';
    const conditions = searchColumns.map(column => {
      params.push(pattern);
      return `${column} LIKE ? ESCAPE '!'`;
    });
    source += ' WHERE ' + conditions.join(' OR ');
  }
  const [[count]] = await db.execute('SELECT COUNT(*) AS total ' + source, params);
  const [items] = await db.execute(`SELECT ${columns} ${source} ORDER BY ${order} LIMIT ${size} OFFSET ${offset}`, params);
  return { items, total: Number(count.total), page: pageNumber, per_page: size };
}

async function one(db, sql, id) {
  const [rows] = await db.execute(sql, [id]);
  if (!rows.length) throw new ApiError(404, 'Không tìm thấy bản ghi.');
  return rows[0];
}

function studentById(db, id) {
  return one(db, `SELECT ${PROFILE_COLUMNS} ${STUDENT_FROM} WHERE sv.id = ?`, id);
}

async function insertRow(db, table, fields) {
  const names = Object.keys(fields);
  const placeholders = names.map(() => '?').join(', ');
  const [result] = await db.execute(
    `INSERT INTO ${table} (${names.join(', ')}) VALUES (${placeholders})`, Object.values(fields)
  );
  return result.insertId;
}

async function updateRow(db, table, id, fields) {
  await one(db, `SELECT id FROM ${table} WHERE id = ? FOR UPDATE`, id);
  const assignments = Object.keys(fields).map(field => field + ' = ?');
  if (table === 'sinh_vien') assignments.push('cap_nhat_luc = CURRENT_TIMESTAMP(6)');
  await db.execute(`UPDATE ${table} SET ${assignments.join(', ')} WHERE id = ?`, [...Object.values(fields), id]);
}

async function deleteRow(db, table, id) {
  const [result] = await db.execute(`DELETE FROM ${table} WHERE id = ?`, [id]);
  if (!result.affectedRows) throw new ApiError(404, 'Không tìm thấy bản ghi.');
}

class Records {
  constructor(pool) {
    this.pool = pool;
  }

  searchPublic(query = {}) {
    return page(this.pool, DIRECTORY_COLUMNS, STUDENT_FROM, ['sv.mssv', 'sv.ho_ten'],
      searchTerm(query, true), 'sv.mssv', query, 25);
  }

  listStudents(query = {}) {
    const columns = DIRECTORY_COLUMNS + ', sv.id, sv.lop_id, n.id AS nganh_id, k.id AS khoa_id, l.khoa_hoc, sv.trang_thai';
    return page(this.pool, columns, STUDENT_FROM, ['sv.mssv', 'sv.ho_ten'],
      searchTerm(query, false), 'sv.mssv', query, 100);
  }

  student(id) {
    return studentById(this.pool, id);
  }

  async createStudent({ password, ...input }) {
    const fields = validate(input, STUDENT, false);
    const hash = await hashPassword(password);
    return transaction(this.pool, async db => {
      const id = await insertRow(db, STUDENT.table, fields);
      await db.execute(
        "INSERT INTO tai_khoan (ten_dang_nhap, mat_khau_hash, vai_tro, sinh_vien_id) VALUES (?, ?, 'SinhVien', ?)",
        [fields.mssv, hash, id]
      );
      return studentById(db, id);
    });
  }

  async updateStudent(id, input) {
    const fields = validate(input, STUDENT, true);
    return transaction(this.pool, async db => {
      await updateRow(db, STUDENT.table, id, fields);
      if (fields.mssv !== undefined) {
        await db.execute("UPDATE tai_khoan SET ten_dang_nhap = ? WHERE sinh_vien_id = ? AND vai_tro = 'SinhVien'",
          [fields.mssv, id]);
      }
      return studentById(db, id);
    });
  }

  deleteStudent(id) {
    return deleteRow(this.pool, STUDENT.table, id);
  }

  listCatalog(resource, query = {}) {
    const spec = catalog(resource);
    return page(this.pool, '*', 'FROM ' + spec.table, [spec.code, spec.name],
      searchTerm(query, false), spec.code, query, 100);
  }

  getCatalog(resource, id) {
    return one(this.pool, `SELECT * FROM ${catalog(resource).table} WHERE id = ?`, id);
  }

  async createCatalog(resource, input) {
    const spec = catalog(resource);
    const fields = validate(input, spec, false);
    return transaction(this.pool, async db => {
      const id = await insertRow(db, spec.table, fields);
      return one(db, `SELECT * FROM ${spec.table} WHERE id = ?`, id);
    });
  }

  async updateCatalog(resource, id, input) {
    const spec = catalog(resource);
    const fields = validate(input, spec, true);
    return transaction(this.pool, async db => {
      await updateRow(db, spec.table, id, fields);
      return one(db, `SELECT * FROM ${spec.table} WHERE id = ?`, id);
    });
  }

  deleteCatalog(resource, id) {
    return deleteRow(this.pool, catalog(resource).table, id);
  }
}

module.exports = { Records };
