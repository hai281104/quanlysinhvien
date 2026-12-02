"use strict";

const { randomBytes } = require("node:crypto");

// Run against a test portal with PORTAL_TEST_BASE_URL ending in /api.
// PORTAL_TEST_ADMIN and PORTAL_TEST_PASSWORD belong to an existing administrator.
function check(passed, message) {
  if (!passed) throw new Error(message);
}

class PortalClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.cookies = new Map();
    this.token = null;
  }

  async request(method, path, expected, body, csrf = true) {
    const headers = { Accept: "application/json" };
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (this.token && csrf) headers["X-CSRF-Token"] = this.token;
    if (this.cookies.size) {
      headers.Cookie = Array.from(this.cookies, ([k, v]) => k + "=" + v).join("; ");
    }
    const response = await fetch(this.baseUrl + path, {
      method, headers, body: JSON.stringify(body), redirect: "error",
      signal: AbortSignal.timeout(15_000),
    });
    for (const line of response.headers.getSetCookie()) {
      const pair = line.split(";", 1)[0];
      const separator = pair.indexOf("=");
      const name = pair.slice(0, separator);
      const value = pair.slice(separator + 1);
      if (value) this.cookies.set(name, value);
      else this.cookies.delete(name);
    }
    const text = await response.text();
    check(response.status === expected, method + " " + path + " trả HTTP " + response.status + ", cần " + expected);
    if (expected === 204) {
      check(text === "", "Phản hồi 204 phải rỗng.");
      return;
    }
    const payload = JSON.parse(text);
    if (expected >= 400) {
      check(typeof payload.error?.message === "string", "Thiếu thông báo lỗi cho " + path);
      return;
    }
    check(Object.hasOwn(payload, "data"), "Thiếu trường data cho " + path);
    return payload.data;
  }

  takeToken(account) {
    check(typeof account.csrf_token === "string" && account.csrf_token.length > 0, "Thiếu CSRF token.");
    this.token = account.csrf_token;
  }

  async login(username, password) {
    const account = await this.request("POST", "/auth/login", 200, { username, password });
    this.takeToken(account);
    return account;
  }
}

async function main() {
  const { PORTAL_TEST_BASE_URL, PORTAL_TEST_ADMIN, PORTAL_TEST_PASSWORD } = process.env;
  check(PORTAL_TEST_BASE_URL && PORTAL_TEST_ADMIN && PORTAL_TEST_PASSWORD,
    "Cần đặt PORTAL_TEST_BASE_URL (URL kết thúc bằng /api), PORTAL_TEST_ADMIN và PORTAL_TEST_PASSWORD.");
  const base = PORTAL_TEST_BASE_URL.replace(/\/+$/, "");
  const guest = new PortalClient(base);
  const admin = new PortalClient(base);
  const student = new PortalClient(base);
  const suffix = randomBytes(5).toString("hex").toUpperCase();
  const mssv = "SV" + suffix;
  const name = "Nguyễn Minh Thảo " + suffix;
  const initial = randomBytes(16).toString("hex") + "aA1!";
  const changed = randomBytes(16).toString("hex") + "aA1!";
  const reset = randomBytes(16).toString("hex") + "aA1!";
  const created = new Set();

  async function create(resource, body) {
    const path = "/admin/" + resource;
    const record = await admin.request("POST", path, 201, body);
    check(Number.isSafeInteger(Number(record.id)) && Number(record.id) > 0, "Thiếu ID " + resource);
    created.add(path + "/" + record.id);
    return record.id;
  }

  const search = (query) => guest.request("GET", "/students/search?q=" + encodeURIComponent(query), 200);
  try {
    await guest.request("GET", "/health", 200);
    await guest.request("GET", "/admin/students", 401);
    await guest.request("GET", "/me", 401);
    await guest.request("GET", "/students/search", 422);
    const adminAccount = await admin.login(PORTAL_TEST_ADMIN, PORTAL_TEST_PASSWORD);
    check(adminAccount.role === "admin", "Cần tài khoản quản trị cho kiểm thử.");
    check((await admin.request("GET", "/auth/me", 200)).id === adminAccount.id, "Phiên quản trị bị mất.");

    const faculty = await create("faculties", { ma_khoa: "K" + suffix, ten_khoa: "Khoa " + suffix });
    const major = await create("majors", { ma_nganh: "N" + suffix, ten_nganh: "Ngành " + suffix, khoa_id: faculty });
    const group = await create("classes", {
      ma_lop: "L" + suffix, ten_lop: "Lớp " + suffix, khoa_hoc: 2026, nganh_id: major,
    });
    await admin.request("GET", "/admin/faculties/" + faculty, 200);
    await admin.request("GET", "/admin/majors/" + major, 200);
    await admin.request("DELETE", "/admin/faculties/" + faculty, 409);
    const classPath = "/admin/classes/" + group;
    const className = "Lớp thực hành " + suffix;
    await admin.request("PATCH", classPath, 403, { ten_lop: className }, false);
    await admin.request("PATCH", classPath, 200, { ten_lop: className });
    check((await admin.request("GET", classPath, 200)).ten_lop === className, "Cập nhật tên lớp thất bại.");

    const body = {
      mssv, ho_ten: name, ngay_sinh: "2003-05-20", gioi_tinh: "Nữ", lop_id: group,
      password: initial, email_ca_nhan: suffix.toLowerCase() + "@example.test",
    };
    const studentId = await create("students", body);
    const studentPath = "/admin/students/" + studentId;
    await admin.request("POST", "/admin/students", 409, body);
    await admin.request("DELETE", classPath, 409);
    await admin.request("PATCH", studentPath, 200, { noi_sinh: "Cần Thơ" });
    check((await admin.request("GET", studentPath, 200)).noi_sinh === "Cần Thơ", "Thông tin nơi sinh bị sai.");
    const list = await admin.request("GET", "/admin/students?q=" + mssv, 200);
    check(list.items.length === 1 && list.items[0].mssv === mssv, "Danh sách quản trị trả sai hồ sơ.");

    const publicFields = ["mssv", "ho_ten", "ma_lop", "ten_lop", "ma_nganh", "ten_nganh", "ma_khoa", "ten_khoa"];
    for (const query of [mssv, name]) {
      const result = await search(query);
      check(result.total === 1 && result.items.length === 1, "Tra cứu phải trả đúng một sinh viên.");
      const item = result.items[0];
      check(Object.keys(item).length === publicFields.length && publicFields.every((key) => Object.hasOwn(item, key)),
        "Tập trường công khai không đúng.");
      check(item.mssv === mssv && item.ho_ten === name && item.ten_lop === className, "Thông tin tra cứu bị sai.");
    }

    await student.request("POST", "/auth/login", 401, { username: mssv, password: "invalid-test-value" });
    const account = await student.login(mssv, initial);
    check(account.role === "student" && account.student_id === studentId, "Sai hồ sơ đăng nhập.");
    if (account.must_change_password) await student.request("GET", "/me", 403);
    const updated = await student.request("POST", "/auth/password", 200, {
      current_password: initial, new_password: changed,
    });
    student.takeToken(updated);
    check(updated.must_change_password === false, "Cờ yêu cầu đổi mật khẩu vẫn còn.");
    await student.request("GET", "/admin/students", 403);
    await student.request("DELETE", studentPath, 403);
    const profile = await student.request("GET", "/me", 200);
    check(profile.mssv === mssv && profile.email_ca_nhan === body.email_ca_nhan, "Hồ sơ cá nhân bị sai.");
    const otherId = await create("students", {
      ...body, mssv: "T" + suffix, ho_ten: "Trần Phương " + suffix, email_ca_nhan: "t" + body.email_ca_nhan,
    });
    const scoped = await student.request("GET", "/me?student_id=" + otherId, 200);
    check(scoped.id === studentId && scoped.mssv === mssv, "/me phải dùng sinh viên của phiên hiện tại.");
    await student.request("POST", "/auth/logout", 204);
    await student.request("GET", "/me", 401);
    await student.request("POST", "/auth/login", 401, { username: mssv, password: initial });
    const newMssv = "M" + suffix;
    await admin.request("PATCH", studentPath, 200, { mssv: newMssv });
    await student.request("POST", "/auth/login", 401, { username: mssv, password: changed });
    const renamed = await student.login(newMssv, changed);
    check(renamed.username === newMssv && renamed.student_id === studentId, "Đổi MSSV phải giữ nguyên hồ sơ đăng nhập.");
    check((await search(mssv)).total === 0, "MSSV cũ vẫn xuất hiện khi tra cứu.");
    await admin.request("POST", studentPath + "/password", 204, { password: reset });
    check((await student.request("GET", "/auth/me", 200)) === null, "Phiên cũ vẫn còn sau khi cấp lại mật khẩu.");
    await student.request("GET", "/me", 401);
    check((await student.login(newMssv, reset)).must_change_password === true, "Thiếu yêu cầu đổi mật khẩu.");
    await admin.request("DELETE", studentPath, 204);
    created.delete(studentPath);
    await admin.request("GET", studentPath, 404);
    await student.request("POST", "/auth/login", 401, { username: newMssv, password: reset });
    check((await search(newMssv)).total === 0, "Hồ sơ đã xóa vẫn xuất hiện khi tra cứu.");
  } finally {
    for (const path of Array.from(created).reverse()) {
      try {
        await admin.request("DELETE", path, 204);
      } catch (error) {
        console.error("Cần dọn bản ghi " + path + ". " + error.message);
        process.exitCode = 1;
      }
    }
    if (admin.token) await admin.request("POST", "/auth/logout", 204);
  }
  if (!process.exitCode) console.log("Đạt kiểm thử HTTP cho khách, sinh viên và quản trị viên.");
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
