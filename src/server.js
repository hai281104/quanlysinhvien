'use strict';

const http = require('node:http');
const {pool} = require('./db');
const {Auth} = require('./auth');
const {Records} = require('./records');
const {ApiError} = require('./errors');

const records = new Records(pool);

function allow(req, res, ...methods) {
  if (!methods.includes(req.method)) {
    res.setHeader('Allow', methods.join(', '));
    throw new ApiError(405, 'Phương thức HTTP không được hỗ trợ ở đường dẫn này.');
  }
}

async function readObject(req) {
  const mediaType = (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (mediaType !== 'application/json') {
    throw new ApiError(415, 'Gửi dữ liệu với Content-Type application/json.');
  }
  const limit = 65536;
  let length = 0;
  const chunks = [];
  if (Number(req.headers['content-length']) > limit) {
    throw new ApiError(413, 'Dữ liệu gửi lên vượt quá 64 KiB.');
  }
  for await (const chunk of req) {
    length += chunk.length;
    if (length > limit) throw new ApiError(413, 'Dữ liệu gửi lên vượt quá 64 KiB.');
    chunks.push(chunk);
  }
  let body;
  try {
    body = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(Buffer.concat(chunks)));
  } catch {
    throw new ApiError(400, 'Nội dung yêu cầu phải là JSON hợp lệ, mã hóa UTF-8.');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Nội dung yêu cầu phải là một đối tượng JSON.');
  }
  return body;
}

function requiredText(input, field, message) {
  if (typeof input[field] !== 'string' || input[field].length === 0) {
    throw new ApiError(422, message, field);
  }
  return input[field];
}

function json(res, status, body) {
  res.statusCode = status;
  if (status === 204) return res.end();
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

async function dispatch(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const query = Object.fromEntries(url.searchParams);
  const send = (data, status = 200) => json(res, status, {data});
  const auth = new Auth(pool, req, res);
  switch (path) {
    case '/':
    case '/api':
      allow(req, res, 'GET');
      return send({service: 'Cổng tra cứu mã số sinh viên', health: '/api/health',
        search: '/api/students/search?q=...', login: '/api/auth/login'});
    case '/api/health':
      allow(req, res, 'GET');
      await pool.query('SELECT id FROM tai_khoan LIMIT 0');
      return send({status: 'ok'});
    case '/api/students/search':
      allow(req, res, 'GET');
      return send(await records.searchPublic(query));
    case '/api/auth/login': {
      allow(req, res, 'POST');
      const body = await readObject(req);
      const username = requiredText(body, 'username', 'Nhập mã số sinh viên hoặc tên quản trị viên.');
      const password = requiredText(body, 'password', 'Nhập mật khẩu.');
      return send(await auth.login(username, password));
    }
    case '/api/auth/me':
      allow(req, res, 'GET');
      return send(await auth.current());
    case '/api/auth/logout':
      allow(req, res, 'POST');
      await auth.requireCsrf();
      await auth.logout();
      return send(null, 204);
    case '/api/auth/password': {
      allow(req, res, 'POST');
      await auth.requireCsrf();
      const body = await readObject(req);
      const current = requiredText(body, 'current_password', 'Nhập mật khẩu hiện tại.');
      const next = requiredText(body, 'new_password', 'Nhập mật khẩu mới.');
      return send(await auth.changePassword(current, next));
    }
    case '/api/me': {
      allow(req, res, 'GET');
      const user = await auth.requireRole('student');
      return send(await records.student(user.student_id));
    }
  }
  const reset = /^\/api\/admin\/students\/([1-9]\d{0,9})\/password$/.exec(path);
  if (reset) {
    allow(req, res, 'POST');
    await auth.requireRole('admin');
    await auth.requireCsrf();
    const password = requiredText(await readObject(req), 'password', 'Nhập mật khẩu mới.');
    await auth.setStudentPassword(Number(reset[1]), password);
    return send(null, 204);
  }
  const route = /^\/api\/admin\/(students|faculties|majors|classes)(?:\/([1-9]\d{0,9}))?$/.exec(path);
  if (!route) throw new ApiError(404, 'Đường dẫn API không tồn tại.');
  await auth.requireRole('admin');
  const resource = route[1];
  const id = route[2] ? Number(route[2]) : null;
  const student = resource === 'students';
  allow(req, res, ...(id === null ? ['GET', 'POST'] : ['GET', 'PATCH', 'DELETE']));
  if (req.method !== 'GET') await auth.requireCsrf();
  switch (req.method) {
    case 'GET':
      if (id === null) {
        return send(await (student ? records.listStudents(query) : records.listCatalog(resource, query)));
      }
      return send(await (student ? records.student(id) : records.getCatalog(resource, id)));
    case 'POST': {
      const body = await readObject(req);
      return send(await (student ? records.createStudent(body) : records.createCatalog(resource, body)), 201);
    }
    case 'PATCH': {
      const body = await readObject(req);
      return send(await (student ? records.updateStudent(id, body) : records.updateCatalog(resource, id, body)));
    }
    case 'DELETE':
      if (student) await records.deleteStudent(id);
      else await records.deleteCatalog(resource, id);
      return send(null, 204);
  }
}

function handleError(res, error) {
  if (error instanceof ApiError) {
    return json(res, error.status, {error: {message: error.message, field: error.field}});
  }
  const conflicts = {
    ER_DUP_ENTRY: [409, 'Giá trị đã tồn tại. Kiểm tra lại những trường yêu cầu duy nhất.'],
    ER_ROW_IS_REFERENCED_2: [409, 'Dữ liệu đang được sử dụng. Hãy chuyển các hồ sơ liên quan trước khi xóa.'],
    ER_NO_REFERENCED_ROW_2: [422, 'Bản ghi liên kết không tồn tại. Vui lòng chọn lại.'],
  };
  if (Object.hasOwn(conflicts, error.code)) {
    const [status, message] = conflicts[error.code];
    return json(res, status, {error: {message}});
  }
  console.error('Lỗi xử lý API', error.code || error.name);
  if (['ECONNREFUSED', 'ETIMEDOUT', 'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR', 'ER_NO_SUCH_TABLE',
    'PROTOCOL_CONNECTION_LOST'].includes(error.code)) {
    return json(res, 503, {error: {message: 'Chưa thể truy cập cơ sở dữ liệu.'}});
  }
  return json(res, 500, {error: {message: 'Máy chủ gặp lỗi khi xử lý yêu cầu.'}});
}

const server = http.createServer({requestTimeout: 30000}, (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  dispatch(req, res).catch(error => handleError(res, error));
});
const port = Number(process.env.PORTAL_PORT || 3100);
server.on('error', error => {
  console.error('Không thể mở cổng HTTP.', error.code);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => console.log('Portal đang chạy tại http://127.0.0.1:' + port));
async function stop() {
  server.close(async () => { await pool.end(); });
}
process.once('SIGINT', stop);
process.once('SIGTERM', stop);
