'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const {randomBytes} = require('node:crypto');
const mysql = require('mysql2/promise');
const {config, pool, envFile} = require('../src/db');

async function setup() {
  if (!/^[a-zA-Z0-9_]{1,64}$/.test(config.database)) throw new Error('Tên database không hợp lệ.');
  if (config.host !== '127.0.0.1' || config.user !== 'portal_sv_app') {
    throw new Error('Script cài WAMP dùng 127.0.0.1 và tài khoản ứng dụng portal_sv_app. Với máy chủ khác, nhập database/schema.sql vào database đã chọn.');
  }
  const admin = await mysql.createConnection({
    host: config.host, port: config.port, charset: config.charset,
    user: process.env.PORTAL_SETUP_USER || 'root',
    password: process.env.PORTAL_SETUP_PASSWORD || '',
  });
  try {
    const db = mysql.escapeId(config.database);
    await admin.query('CREATE DATABASE IF NOT EXISTS ' + db + ' CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    await admin.query('USE ' + db);
    const sql = await fs.readFile(path.join(__dirname, '../database/schema.sql'), 'utf8');
    for (const statement of sql.split(/;[ \t]*(?:\r?\n|$)/)) {
      if (statement.trim()) await admin.query(statement);
    }
    const account = "'portal_sv_app'@'localhost'";
    const [[{present}]] = await admin.query("SELECT COUNT(*) AS present FROM mysql.user WHERE User='portal_sv_app' AND Host='localhost'");
    let password = config.password;
    if (!password) {
      if (present) throw new Error('Điền mật khẩu MySQL của portal_sv_app vào PORTAL_DB_PASSWORD trong .env.');
      password = randomBytes(32).toString('hex');
      // Save the password before creating the account so interrupted installs can resume.
      const env = 'PORTAL_DB_HOST=127.0.0.1\nPORTAL_DB_PORT=' + config.port +
        '\nPORTAL_DB_NAME=' + config.database + '\nPORTAL_DB_USER=portal_sv_app\nPORTAL_DB_PASSWORD=' + password + '\n';
      try {
        await fs.writeFile(envFile, env, {flag: 'wx', mode: 0o600});
      } catch (err) {
        if (err.code !== 'EEXIST') throw err;
        throw new Error('Điền PORTAL_DB_PASSWORD trong tệp .env hiện có, sau đó chạy lại.');
      }
    }
    if (present) {
      const previous = await mysql.createConnection({...config, database: undefined, password});
      await previous.end();
    } else {
      await admin.query('CREATE USER ' + account + ' IDENTIFIED BY ?', [password]);
    }
    const grantDb = mysql.escapeId(config.database.replace(/_/g, '\\_'));
    await admin.query('GRANT SELECT, INSERT, UPDATE, DELETE ON ' + grantDb + '.* TO ' + account);
    const app = await mysql.createConnection({...config, password});
    try {
      await app.query('SELECT tai_khoan_id FROM phien_dang_nhap LIMIT 0');
    } finally {
      await app.end();
    }
    console.log('Database ' + config.database + ' đã sẵn sàng.');
  } finally {
    await admin.end();
    await pool.end();
  }
}

setup().catch(error => {
  console.error('Thiết lập thất bại.', error.code || error.message);
  process.exitCode = 1;
});
