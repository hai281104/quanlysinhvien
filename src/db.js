'use strict';

const {existsSync} = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');

const envFile = path.resolve(__dirname, '../.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const config = {
  host: process.env.PORTAL_DB_HOST || '127.0.0.1',
  port: Number(process.env.PORTAL_DB_PORT || 3306),
  database: process.env.PORTAL_DB_NAME || 'tracuusv',
  user: process.env.PORTAL_DB_USER || 'portal_sv_app',
  password: process.env.PORTAL_DB_PASSWORD || '',
  charset: 'utf8mb4_unicode_ci',
  dateStrings: true,
};

const pool = mysql.createPool({...config, connectionLimit: 10, queueLimit: 100});
module.exports = {config, pool, envFile};
