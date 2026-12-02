'use strict';

const { createHash, randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const { ApiError } = require('./errors');
const { transaction } = require('./transaction');

const derive = promisify(scrypt);
const scryptOptions = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const hashPrefix = 'scrypt$32768$8$3$';
const loginFailure = 'Thông tin đăng nhập không hợp lệ hoặc tài khoản đang bị khóa.';
const accountFields = 't.id, t.ten_dang_nhap, t.vai_tro, t.sinh_vien_id, t.dang_hoat_dong, t.bat_buoc_doi_mat_khau';
const cookieName = 'PORTALSESSID';
const sessionLifetime = 8 * 60 * 60;

function usablePassword(value) {
  return typeof value === 'string' && value.isWellFormed() && !value.includes('\0') &&
    Buffer.byteLength(value) <= 72;
}

async function hashPassword(password, field = 'password') {
  if (!usablePassword(password) || [...password].length < 10) {
    throw new ApiError(422, 'Mật khẩu cần ít nhất 10 ký tự và tối đa 72 byte UTF-8.', field);
  }
  const salt = randomBytes(16);
  const key = await derive(password, salt, 64, scryptOptions);
  return hashPrefix + salt.toString('hex') + '$' + key.toString('hex');
}

async function verifyPassword(password, encoded) {
  if (!usablePassword(password)) return false;
  const match = /^scrypt\$32768\$8\$3\$([a-f0-9]{32})\$([a-f0-9]{128})$/.exec(encoded || '');
  // The same KDF runs for valid accounts, unknown accounts and unrecognized stored hashes.
  const salt = match ? Buffer.from(match[1], 'hex') : Buffer.alloc(16);
  const actual = await derive(password, salt, 64, scryptOptions);
  return Boolean(match && timingSafeEqual(actual, Buffer.from(match[2], 'hex')));
}

function tokenDigest(token) {
  return createHash('sha256').update(token, 'ascii').digest();
}

function enabled(account) {
  return Boolean(account && account.dang_hoat_dong &&
    ((account.vai_tro === 'Admin' && account.sinh_vien_id === null) ||
     (account.vai_tro === 'SinhVien' && account.sinh_vien_id !== null)));
}

function identity(account, csrfToken) {
  return {
    id: account.id,
    role: account.vai_tro === 'Admin' ? 'admin' : 'student',
    username: account.ten_dang_nhap,
    student_id: account.sinh_vien_id,
    must_change_password: Boolean(account.bat_buoc_doi_mat_khau),
    csrf_token: csrfToken,
  };
}

class Auth {
  constructor(pool, req, res) {
    this.pool = pool;
    this.req = req;
    this.res = res;
    const cookie = req?.headers.cookie || '';
    const match = /(?:^|;\s*)PORTALSESSID=([a-f0-9]{64})(?=;|$)/.exec(cookie);
    this.tokenHash = match ? tokenDigest(match[1]) : null;
  }

  sendCookie(token) {
    const secure = this.req.socket.encrypted ? '; Secure' : '';
    this.res.setHeader('Set-Cookie', cookieName + '=' + token + '; Max-Age=' +
      (token ? sessionLifetime : 0) + '; Path=/; HttpOnly; SameSite=Lax' + secure);
  }

  async newSession(db, account) {
    const token = randomBytes(32).toString('hex');
    const csrf = randomBytes(32).toString('hex');
    if (this.tokenHash) {
      await db.execute('DELETE FROM phien_dang_nhap WHERE token_hash = ?', [this.tokenHash]);
    }
    await db.execute(`DELETE FROM phien_dang_nhap
      WHERE tai_khoan_id = ? AND het_han_luc <= CURRENT_TIMESTAMP`, [account.id]);
    await db.execute(`INSERT INTO phien_dang_nhap (token_hash, tai_khoan_id, csrf_token, het_han_luc)
      VALUES (?, ?, ?, TIMESTAMPADD(SECOND, ?, CURRENT_TIMESTAMP))`,
    [tokenDigest(token), account.id, csrf, sessionLifetime]);
    return { token, user: identity(account, csrf) };
  }

  async login(identifier, password) {
    const session = await transaction(this.pool, async db => {
      const [[account]] = await db.execute(`SELECT ${accountFields}, t.mat_khau_hash, t.so_lan_sai,
        (t.khoa_den > CURRENT_TIMESTAMP) AS is_locked FROM tai_khoan t
        WHERE t.ten_dang_nhap = ? FOR UPDATE`, [identifier.trim()]);
      const valid = await verifyPassword(password, account?.mat_khau_hash);
      if (!enabled(account) || account.is_locked) return null;
      if (!valid) {
        if (account.so_lan_sai + 1 >= 5) {
          await db.execute(`UPDATE tai_khoan SET so_lan_sai = 0,
            khoa_den = DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 15 MINUTE) WHERE id = ?`, [account.id]);
        } else {
          await db.execute('UPDATE tai_khoan SET so_lan_sai = so_lan_sai + 1 WHERE id = ?', [account.id]);
        }
        return null;
      }
      await db.execute(`UPDATE tai_khoan SET so_lan_sai = 0, khoa_den = NULL,
        dang_nhap_cuoi = CURRENT_TIMESTAMP WHERE id = ?`, [account.id]);
      return this.newSession(db, account);
    });
    if (!session) throw new ApiError(401, loginFailure);
    this.sendCookie(session.token);
    return session.user;
  }

  async current() {
    if (!this.tokenHash) return null;
    const [[account]] = await this.pool.execute(`SELECT ${accountFields}, p.csrf_token
      FROM phien_dang_nhap p JOIN tai_khoan t ON t.id = p.tai_khoan_id
      WHERE p.token_hash = ? AND p.het_han_luc > CURRENT_TIMESTAMP`, [this.tokenHash]);
    return enabled(account) ? identity(account, account.csrf_token) : null;
  }

  async requireIdentity() {
    const user = await this.current();
    if (!user) throw new ApiError(401, 'Vui lòng đăng nhập.');
    return user;
  }

  async requireRole(role) {
    const user = await this.requireIdentity();
    if (user.role !== role) throw new ApiError(403, 'Tài khoản không có quyền thực hiện thao tác này.');
    if (user.must_change_password) throw new ApiError(403, 'Vui lòng đổi mật khẩu trước khi tiếp tục.');
    return user;
  }

  async requireCsrf() {
    const user = await this.requireIdentity();
    const supplied = this.req.headers['x-csrf-token'];
    if (typeof supplied !== 'string' || !/^[0-9a-f]{64}$/.test(supplied) ||
        !timingSafeEqual(Buffer.from(user.csrf_token, 'ascii'), Buffer.from(supplied, 'ascii'))) {
      throw new ApiError(403, 'Mã xác nhận phiên không hợp lệ.');
    }
  }

  async logout() {
    if (this.tokenHash) {
      await this.pool.execute('DELETE FROM phien_dang_nhap WHERE token_hash = ?', [this.tokenHash]);
    }
    this.sendCookie('');
  }

  async changePassword(current, next) {
    const session = await transaction(this.pool, async db => {
      const [[account]] = await db.execute(`SELECT ${accountFields}, t.mat_khau_hash
        FROM phien_dang_nhap p JOIN tai_khoan t ON t.id = p.tai_khoan_id
        WHERE p.token_hash = ? AND p.het_han_luc > CURRENT_TIMESTAMP FOR UPDATE`, [this.tokenHash]);
      if (!enabled(account)) throw new ApiError(401, 'Vui lòng đăng nhập lại.');
      if (!(await verifyPassword(current, account.mat_khau_hash))) {
        throw new ApiError(422, 'Mật khẩu hiện tại không đúng.', 'current_password');
      }
      if (current === next) throw new ApiError(422, 'Mật khẩu mới cần khác mật khẩu hiện tại.', 'new_password');
      const hash = await hashPassword(next, 'new_password');
      await this.updatePassword(db, account.id, hash, false);
      account.bat_buoc_doi_mat_khau = 0;
      return this.newSession(db, account);
    });
    this.sendCookie(session.token);
    return session.user;
  }

  async updatePassword(db, accountId, hash, mustChange) {
    await db.execute(`UPDATE tai_khoan SET mat_khau_hash = ?, bat_buoc_doi_mat_khau = ?, so_lan_sai = 0,
      khoa_den = NULL, mat_khau_doi_luc = CURRENT_TIMESTAMP WHERE id = ?`, [hash, Number(mustChange), accountId]);
    await db.execute('DELETE FROM phien_dang_nhap WHERE tai_khoan_id = ?', [accountId]);
  }

  async setStudentPassword(studentId, password) {
    await this.provision('student', null, studentId, password, true);
  }

  async setPassword(role, identifier, password) {
    identifier = identifier.trim();
    if (!['admin', 'student'].includes(role) || !/^[^\p{C}]{1,50}$/u.test(identifier)) {
      throw new ApiError(422, 'Vai trò hoặc tên đăng nhập không hợp lệ.');
    }
    await this.provision(role, identifier, null, password, false);
  }

  async provision(role, identifier, studentId, password, mustChange) {
    const hash = await hashPassword(password);
    await transaction(this.pool, async db => {
      let account;
      const storedRole = role === 'student' ? 'SinhVien' : 'Admin';
      if (role === 'student') {
        const byId = studentId !== null;
        const [[student]] = await db.execute('SELECT id, mssv FROM sinh_vien WHERE ' +
          (byId ? 'id' : 'mssv') + ' = ? FOR UPDATE', [byId ? studentId : identifier]);
        if (!student) throw new ApiError(404, 'Không tìm thấy sinh viên.');
        studentId = student.id;
        identifier = student.mssv;
        [[account]] = await db.execute('SELECT id, vai_tro FROM tai_khoan WHERE sinh_vien_id = ? FOR UPDATE', [studentId]);
      } else {
        [[account]] = await db.execute('SELECT id, vai_tro FROM tai_khoan WHERE ten_dang_nhap = ? FOR UPDATE', [identifier]);
      }
      if (account) {
        if (account.vai_tro !== storedRole) throw new ApiError(409, 'Tên đăng nhập đang thuộc về vai trò khác.');
        await this.updatePassword(db, account.id, hash, mustChange);
      } else {
        await db.execute(`INSERT INTO tai_khoan
          (ten_dang_nhap, mat_khau_hash, vai_tro, sinh_vien_id, bat_buoc_doi_mat_khau, mat_khau_doi_luc)
          VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`, [identifier, hash, storedRole, studentId, Number(mustChange)]);
      }
    });
  }
}

module.exports = { Auth, hashPassword };
