// index.js
const { Hono } = require('hono');
const { cors } = require('hono/cors');
const { serve } = require('@hono/node-server');
const antiqueController = require('./controllers/antique.controller');
const { register, login } = require('./controllers/auth.controller'); // 1. Import Auth Controller
const prisma = require('./lib/prisma');
const jwt = require('jsonwebtoken'); // Diperlukan untuk verifikasi token langsung di middleware

const app = new Hono();
app.use('*', cors());

// ==========================================
// 2. MIDDLEWARE KEAMANAN (KONTROL AKSES)
// ==========================================

// Middleware untuk mengecek apakah user sudah login
const isAuthenticated = async (c, next) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Akses ditolak, token tidak ditemukan!' }, 401);
  }

  const token = authHeader.split(' ')[1];
  try {
    const secretKey = process.env.JWT_SECRET || 'KunciRahasiaSuperAman123';
    const decoded = jwt.verify(token, secretKey);
    
    // Simpan data user yang login ke dalam context Hono agar bisa dipakai di controller
    c.set('user', decoded); 
    await next();
  } catch (error) {
    return c.json({ error: 'Token tidak valid atau telah kedaluwarsa!' }, 401);
  }
};

// Middleware untuk memastikan hanya ADMIN yang bisa lewat
const isAdmin = async (c, next) => {
  const user = c.get('user');
  if (!user || user.role !== 'ADMIN') {
    return c.json({ error: 'Akses ditolak, fitur ini hanya untuk Admin!' }, 403);
  }
  await next();
};


// ==========================================
// 3. ROUTES / ENDPOINT API
// ==========================================

// Rute Autentikasi (Bisa diakses publik)
app.post('/api/auth/register', register);
app.post('/api/auth/login', login);

// Rute Barang Antik (Melihat barang bisa tanpa login)
app.get('/api/antiques', antiqueController.getAllAntiques);
app.get('/api/antiques/:id', antiqueController.getAntiqueById);

// Kontrol Admin: Hanya ADMIN yang boleh Tambah, Edit, dan Hapus barang antik
app.post('/api/antiques', isAuthenticated, isAdmin, antiqueController.createAntique);
app.put('/api/antiques/:id', isAuthenticated, isAdmin, antiqueController.updateAntique);
app.delete('/api/antiques/:id', isAuthenticated, isAdmin, antiqueController.deleteAntique);

// Rute Kategori
app.get('/api/categories', async (c) => {
  const categories = await prisma.category.findMany();
  return c.json(categories);
});

// 4. Rute Pemesanan Barang (Hanya untuk USER/ADMIN yang sudah login)
app.post('/api/orders', isAuthenticated, async (c) => {
  try {
    const user = c.get('user'); // Ambil info user dari token
    const body = await c.req.json();
    const { antiqueItemId, quantity } = body;

    if (!antiqueItemId || !quantity) {
      return c.json({ error: 'ID Barang dan jumlah pesanan wajib diisi!' }, 400);
    }

    // Cek apakah barang antik tersedia dan stoknya cukup
    const antique = await prisma.antiqueItem.findUnique({ where: { id: Number(antiqueItemId) } });
    if (!antique) {
      return c.json({ error: 'Barang antik tidak ditemukan!' }, 404);
    }
    if (antique.stock < quantity) {
      return c.json({ error: `Stok tidak mencukupi! Sisa stok saat ini: ${antique.stock}` }, 400);
    }

    // Hitung total harga
    const totalPrice = Number(antique.price) * quantity;

    // Transaksi database: Membuat pesanan sekaligus mengurangi stok barang
    const order = await prisma.$transaction(async (tx) => {
      // 1. Kurangi stok barang
      await tx.antiqueItem.update({
        where: { id: Number(antiqueItemId) },
        data: { stock: antique.stock - quantity }
      });

      // 2. Buat data Order beserta detail itemnya
      return await tx.order.create({
        data: {
          userId: user.id,
          totalPrice: totalPrice,
          status: 'PENDING',
          orderItems: {
            create: {
              antiqueItemId: Number(antiqueItemId),
              quantity: quantity,
              priceAtBuy: antique.price
            }
          }
        },
        include: { orderItems: true }
      });
    });

    return c.json({ message: 'Pemesanan berhasil dibuat!', order }, 201);

  } catch (error) {
    return c.json({ error: 'Gagal membuat pesanan: ' + error.message }, 500);
  }
});


// ==========================================
// 4. JALANKAN SERVER
// ==========================================
const port = process.env.PORT || 3000;
serve({ fetch: app.fetch, port }, () => {
  console.log(` Server berjalan di http://localhost:${port}`);
});