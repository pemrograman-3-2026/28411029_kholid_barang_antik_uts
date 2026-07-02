import React, { useEffect, useState } from 'react';
import API from './api';
import { LayoutDashboard, Package, Tag, LogOut, Pencil, Trash2 } from 'lucide-react';

export default function AdminDashboard({ user, onLogout }) {
  const [antiques, setAntiques] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState('produk'); // 'produk' | 'kategori'

  // --- form produk ---
  const emptyForm = { name: '', description: '', price: '', stock: '', categoryId: '', image: null };
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  // --- form kategori ---
  const [categoryName, setCategoryName] = useState('');

  const loadData = () => {
    API.get('/antiques').then(res => setAntiques(res.data)).catch(err => console.error(err));
    API.get('/categories').then(res => setCategories(res.data)).catch(err => console.error(err));
  };

  useEffect(() => { loadData(); }, []);

  // --- handler produk ---
  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('description', form.description);
      fd.append('price', form.price);
      fd.append('stock', form.stock);
      fd.append('categoryId', form.categoryId);
      if (form.image) fd.append('image', form.image);

      if (editingId) {
        await API.put(`/antiques/${editingId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await API.post('/antiques', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }

      setForm(emptyForm);
      setEditingId(null);
      loadData();
    } catch (err) {
      alert(err.response?.data?.error || 'Gagal menyimpan barang');
    } finally {
      setSaving(false);
    }
  };

  const handleEditProduct = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      description: item.description,
      price: item.price,
      stock: item.stock,
      categoryId: item.categoryId,
      image: null
    });
    setActiveTab('produk');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm('Hapus barang ini?')) return;
    try {
      await API.delete(`/antiques/${id}`);
      loadData();
    } catch (err) {
      alert(err.response?.data?.error || 'Gagal menghapus barang');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  // --- handler kategori ---
  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!categoryName.trim()) return;
    try {
      await API.post('/categories', { name: categoryName });
      setCategoryName('');
      loadData();
    } catch (err) {
      alert(err.response?.data?.error || 'Gagal menambah kategori');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!confirm('Hapus kategori ini? Barang yang memakai kategori ini bisa error kalau masih terhubung.')) return;
    try {
      await API.delete(`/categories/${id}`);
      loadData();
    } catch (err) {
      alert(err.response?.data?.error || 'Gagal menghapus kategori');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans">

      {/* SIDEBAR */}
      <div className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between p-4">
        <div>
          <div className="flex flex-col items-center py-6 border-b border-slate-800 text-center">
            <div className="w-16 h-16 bg-amber-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-3 shadow">
              {user.email[0].toUpperCase()}
            </div>
            <h3 className="font-semibold text-white text-sm truncate w-full px-2">{user.email}</h3>
            <p className="text-xs text-amber-500 mt-1 font-medium">ADMIN</p>
          </div>

          <nav className="mt-6 space-y-1">
            <button
              onClick={() => setActiveTab('produk')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition ${activeTab === 'produk' ? 'bg-slate-800 text-white' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <Package size={18} /> <span>Kelola Produk</span>
            </button>
            <button
              onClick={() => setActiveTab('kategori')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition ${activeTab === 'kategori' ? 'bg-slate-800 text-white' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <Tag size={18} /> <span>Kelola Kategori</span>
            </button>
            <a href="/" className="flex items-center space-x-3 px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg text-sm font-medium transition">
              <LayoutDashboard size={18} /> <span>Lihat Halaman User</span>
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
          <h2 className="text-xl font-medium text-slate-700">Panel Admin — BARANG-ANTIK</h2>
        </header>

        <main className="p-8 flex-1">

          {/* ===== TAB PRODUK ===== */}
          {activeTab === 'produk' && (
            <>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-6">
                <h1 className="text-xl font-bold text-slate-800 mb-4">
                  {editingId ? 'Edit Barang' : 'Tambah Barang Baru'}
                </h1>

                <form onSubmit={handleSubmitProduct} className="grid grid-cols-2 gap-4">
                  <input
                    placeholder="Nama Barang"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    className="border border-slate-300 p-2.5 rounded-lg col-span-2"
                    required
                  />
                  <select
                    value={form.categoryId}
                    onChange={e => setForm({ ...form, categoryId: e.target.value })}
                    className="border border-slate-300 p-2.5 rounded-lg"
                    required
                  >
                    <option value="">Pilih Kategori</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <input
                    type="number"
                    placeholder="Stok"
                    value={form.stock}
                    onChange={e => setForm({ ...form, stock: e.target.value })}
                    className="border border-slate-300 p-2.5 rounded-lg"
                    required
                  />
                  <textarea
                    placeholder="Deskripsi"
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    className="border border-slate-300 p-2.5 rounded-lg col-span-2"
                    rows={3}
                    required
                  />
                  <input
                    type="number"
                    placeholder="Harga (Rp)"
                    value={form.price}
                    onChange={e => setForm({ ...form, price: e.target.value })}
                    className="border border-slate-300 p-2.5 rounded-lg"
                    required
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => setForm({ ...form, image: e.target.files[0] })}
                    className="border border-slate-300 p-2 rounded-lg"
                  />

                  <div className="col-span-2 flex gap-3">
                    <button
                      type="submit"
                      disabled={saving}
                      className="bg-blue-950 text-white py-2.5 px-6 rounded-lg font-medium hover:bg-blue-900 transition disabled:opacity-50"
                    >
                      {saving ? 'Menyimpan...' : editingId ? 'Update Barang' : 'Tambah Barang'}
                    </button>
                    {editingId && (
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="border border-slate-300 py-2.5 px-6 rounded-lg font-medium hover:bg-slate-50 transition"
                      >
                        Batal
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* TABEL DAFTAR PRODUK */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h2 className="text-lg font-bold text-slate-800 mb-4">Daftar Barang ({antiques.length})</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-600 text-sm font-semibold bg-slate-50">
                        <th className="p-3">Nama</th>
                        <th className="p-3">Kategori</th>
                        <th className="p-3">Harga</th>
                        <th className="p-3 text-center">Stok</th>
                        <th className="p-3 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm text-slate-700 divide-y divide-slate-100">
                      {antiques.map(item => (
                        <tr key={item.id} className="hover:bg-slate-50/80">
                          <td className="p-3 font-semibold">{item.name}</td>
                          <td className="p-3">{item.category?.name || '-'}</td>
                          <td className="p-3 text-emerald-600 font-medium">Rp {Number(item.price).toLocaleString('id-ID')}</td>
                          <td className="p-3 text-center">{item.stock}</td>
                          <td className="p-3">
                            <div className="flex justify-center gap-2">
                              <button onClick={() => handleEditProduct(item)} className="p-1.5 text-blue-700 hover:bg-blue-50 rounded">
                                <Pencil size={16} />
                              </button>
                              <button onClick={() => handleDeleteProduct(item.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {antiques.length === 0 && (
                        <tr><td colSpan="5" className="p-6 text-center text-slate-400">Belum ada barang</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ===== TAB KATEGORI ===== */}
          {activeTab === 'kategori' && (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h1 className="text-xl font-bold text-slate-800 mb-4">Kelola Kategori</h1>

              <form onSubmit={handleAddCategory} className="flex gap-3 mb-6">
                <input
                  placeholder="Nama kategori baru (contoh: Keramik)"
                  value={categoryName}
                  onChange={e => setCategoryName(e.target.value)}
                  className="border border-slate-300 p-2.5 rounded-lg flex-1"
                />
                <button type="submit" className="bg-blue-950 text-white px-6 rounded-lg font-medium hover:bg-blue-900 transition">
                  Tambah
                </button>
              </form>

              <div className="divide-y divide-slate-100">
                {categories.map(c => (
                  <div key={c.id} className="flex justify-between items-center py-3">
                    <span className="font-medium text-slate-700">{c.name}</span>
                    <button onClick={() => handleDeleteCategory(c.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
                {categories.length === 0 && (
                  <p className="text-center text-slate-400 py-6">Belum ada kategori</p>
                )}
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}