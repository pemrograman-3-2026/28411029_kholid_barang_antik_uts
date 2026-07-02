import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from './api';

export default function AdminLogin({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Mohon isi field ini');
      return;
    }

    try {
      const response = await API.post('/auth/login', { email, password });

      if (response.data.user.role !== 'ADMIN') {
        setError('Akun ini bukan admin. Gunakan login biasa.');
        return;
      }

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      onLoginSuccess(response.data.user);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Terjadi kesalahan sistem!');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md border border-gray-100">
        <h2 className="text-3xl font-semibold text-blue-900 mb-1">Login Admin</h2>
        <p className="text-gray-500 text-sm mb-6">Khusus untuk pengelola sistem BARANG-ANTIK</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className={`relative flex items-center border rounded-lg p-3 ${error && !email ? 'border-pink-500 bg-pink-50' : 'border-gray-300'}`}>
              <input
                type="email"
                placeholder="Email Admin"
                className="w-full bg-transparent outline-none text-gray-700"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
              />
            </div>
          </div>

          <div>
            <div className="border border-gray-300 rounded-lg p-3">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                className="w-full bg-transparent outline-none text-gray-700"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <label className="flex items-center space-x-2 cursor-pointer text-sm text-gray-600">
            <input type="checkbox" checked={showPassword} onChange={() => setShowPassword(!showPassword)} className="rounded" />
            <span>Lihat Password</span>
          </label>

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          <button type="submit" className="w-full bg-blue-950 hover:bg-blue-900 text-white font-medium py-3 rounded-lg mt-4 transition duration-200">
            Masuk sebagai Admin
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-gray-600">
          <a href="/" className="text-blue-900 hover:underline">← Kembali ke halaman user</a>
        </div>
      </div>
    </div>
  );
}