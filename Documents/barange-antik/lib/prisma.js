// lib/prisma.js
const { PrismaClient } = require('@prisma/client');
const { PrismaMariaDb } = require('@prisma/adapter-mariadb');

const adapter = new PrismaMariaDb({
  host: 'localhost',
  port: 3306,
  user: 'root',           // ganti jika perlu
  password: '',           // isi jika ada password
  database: 'penjualan_antik',
  connectionLimit: 5,
});

const prisma = new PrismaClient({ adapter });

module.exports = prisma;