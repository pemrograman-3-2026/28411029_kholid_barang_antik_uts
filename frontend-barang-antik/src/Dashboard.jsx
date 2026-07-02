import React, { useEffect, useState } from 'react';
import API from './api';
import { LayoutDashboard, Rss, Award, LogOut, ShoppingCart } from 'lucide-react';

export default function Dashboard({ user, onLogout }) {
  const [antiques, setAntiques] = useState([]);
  const [orderingId, setOrderingId] = useState(null); // untuk loading state per tombol

  const loadAntiques = () => {
    API.get('/antiques')
      .then(res => setAntiques(res.data))
      .catch(err => console.error("Gagal mengambil data barang:", err));
  };

  useEffect(() => {
    loadAntiques();
  }, []);

  const handleOrder = async (item) => {
    if (item.stock < 1) return;
    setOrderingId(item.id);
    try {
      await API.post('/orders', { antiqueItemId: item.id, quantity: 1 });
      alert(`Pesanan untuk "${item.name}" berhasil dibuat!`);
      loadAntiques(); // refresh biar stok ter-update di layar
    } catch (err) {
      alert(err.response?.data?.error || 'Gagal membuat pesanan');
    } finally {
      setOrderingId(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans">

      {/* SIDEBAR */}
      <div className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between p-4">
        <div>
          <div className="flex flex-col items-center py-6 border-b border-slate-800 text-center">
            <div className="w-16 h-16 bg-blue-900 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-3 shadow">
              {user.email[0].toUpperCase()}
            </div>
            <h3 className="font-semibold text-white text-sm truncate w-full px-2">{user.email}</h3>
            <p className="text-xs text-slate-500 mt-1">ID: {user.id} - Role: {user.role}</p>
          </div>

          <nav className="mt-6 space-y-1">
            <a href="#" className="flex items-center space-x-3 px-4 py-3 bg-slate-800 text-white rounded-lg text-sm font-medium">
              <LayoutDashboard size={18} /> <span>Dashboard</span>
            </a>
            <a href="#" className="flex items-center space-x-3 px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg text-sm font-medium transition">
              <Rss size={18} /> <span>Feed Barang</span>
            </a>
            <a href="#" className="flex items-center space-x-3 px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg text-sm font-medium transition">
              <Award size={18} /> <span>Kategori</span>
            </a>
          </nav>
        </div>

        <button onClick={onLogout} className="flex items-center space-x-3 px-4 py-3 hover:bg-red-900/40 hover:text-red-400 rounded-lg text-sm font-medium transition w-full text-left">
          <LogOut size={18} /> <span>Keluar Sistem</span>
        </button>
      </div>

      {/* KONTEN UTAMA */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow-sm px-8 py-4 flex justify-between items-center border-b">
          <h2 className="text-xl font-medium text-slate-700">Aplikasi Barang Antik (BARANGE-ANTIK)</h2>
          <div className="text-sm text-slate-500">Selamat datang kembali, <span className="font-semibold text-slate-800">{user.role}</span></div>
        </header>

        <main className="p-8 flex-1">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-800">Katalog Barang Antik</h1>
            <p className="text-slate-500 text-sm">Data realtime tersambung ke database via Prisma Client</p>
          </div>

          {/* GRID KARTU PRODUK */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {antiques.map((item) => (
              <div key={item.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition flex flex-col">

                {/* Gambar Produk */}
                <div className="w-full h-40 bg-slate-100 flex items-center justify-center overflow-hidden">
                  {item.imageUrl ? (
                    <img
                      src={`http://localhost:3000${item.imageUrl}`}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-slate-400 text-xs">Tidak ada gambar</span>
                  )}
                </div>

                {/* Detail Produk */}
                <div className="p-4 flex flex-col flex-1">
                  <span className="bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-full font-medium w-fit">
                    {item.category?.name || 'Umum'}
                  </span>

                  <h3 className="font-semibold text-slate-900 mt-2 truncate" title={item.name}>
                    {item.name}
                  </h3>

                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 flex-1">
                    {item.description}
                  </p>

                  <p className="text-emerald-600 font-semibold mt-3">
                    Rp {Number(item.price).toLocaleString('id-ID')}
                  </p>

                  <p className="text-xs text-slate-400 mt-0.5">
                    Stok: {item.stock > 0 ? item.stock : 'Habis'}
                  </p>

                  <button
                    onClick={() => handleOrder(item)}
                    disabled={item.stock < 1 || orderingId === item.id}
                    className="mt-3 w-full bg-blue-950 text-white text-xs px-4 py-2 rounded-md font-medium hover:bg-blue-900 transition shadow-sm disabled:bg-slate-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <ShoppingCart size={14} />
                    {orderingId === item.id ? 'Memproses...' : item.stock < 1 ? 'Stok Habis' : 'Pesan'}
                  </button>
                </div>
              </div>
            ))}

            {antiques.length === 0 && (
              <div className="col-span-full p-8 text-center text-slate-400 bg-white rounded-xl border border-slate-200">
                Belum ada data barang antik di database.
              </div>
            )}
          </div>
        </main>
      </div>

    </div>
  );
}