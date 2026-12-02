'use strict';

const { createInterface } = require('node:readline/promises');
const { Writable } = require('node:stream');
const { pool } = require('../src/db');
const { Auth } = require('../src/auth');
const { ApiError } = require('../src/errors');

async function readPassword(fromPipe) {
  if (fromPipe) {
    const input = createInterface({ input: process.stdin, terminal: false, crlfDelay: Infinity });
    try {
      for await (const line of input) return line;
      return '';
    } finally {
      input.close();
    }
  }
  if (!process.stdin.isTTY) {
    throw new ApiError(422, 'Thêm --stdin để đọc mật khẩu từ đầu vào chuyển hướng.');
  }
  process.stderr.write('Mật khẩu mới (ẩn ký tự): ');
  const silent = new Writable({ write(chunk, encoding, done) { done(); } });
  const input = createInterface({ input: process.stdin, output: silent, terminal: true, historySize: 0 });
  const controller = new AbortController();
  input.once('SIGINT', () => controller.abort());
  input.once('close', () => controller.abort());
  try {
    return await input.question('', { signal: controller.signal });
  } finally {
    input.close();
    process.stderr.write('\n');
  }
}

async function main() {
  const [role, identifier, option, ...extra] = process.argv.slice(2);
  if (!['admin', 'student'].includes(role) || !identifier ||
      (option !== undefined && option !== '--stdin') || extra.length) {
    throw new ApiError(422, 'Cú pháp: node bin/account.js admin|student <tên đăng nhập hoặc MSSV> [--stdin]');
  }
  const password = await readPassword(option === '--stdin');
  await new Auth(pool).setPassword(role, identifier, password);
  process.stdout.write('Đã cấp mật khẩu cho tài khoản.\n');
}

main().catch(error => {
  let message = 'Không thể cập nhật tài khoản trong cơ sở dữ liệu.';
  if (error instanceof ApiError) message = error.message;
  if (error.name === 'AbortError') message = 'Đã hủy nhập mật khẩu.';
  if (error.code === 'ER_DUP_ENTRY') message = 'Tên đăng nhập đã được sử dụng.';
  process.stderr.write(message + '\n');
  process.exitCode = 1;
}).finally(() => pool.end());
