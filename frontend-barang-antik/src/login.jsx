import React, { useState } from 'react';
import API from './api';

export default function Login({ onLoginSuccess }) {
  const [isRegisterMode, setIsRegisterMode] = useState(false); // State untuk tukar halaman
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Mohon isi field ini');
      return;
    }

    try {
      if (isRegisterMode) {
        // JIKA MODE REGISTER: Tembak ke endpoint register backend Anda
        const response = await API.post('/auth/register', { email, password });
        setMessage(response.data.message || 'Registrasi berhasil! Silakan login.');
        setError('');
        setIsRegisterMode(false); // Balikkan ke mode login setelah sukses
      } else {
        // JIKA MODE LOGIN: Tembak ke endpoint login backend Anda
        const response = await API.post('/auth/login', { email, password });
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        onLoginSuccess(response.data.user);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Terjadi kesalahan sistem!');
      setMessage('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md border border-gray-100">
        <h2 className="text-3xl font-semibold text-blue-900 mb-1">
          {isRegisterMode ? 'Register' : 'Login'}
        </h2>
        <p className="text-gray-500 text-sm mb-6">
          {isRegisterMode ? 'Daftarkan akun baru Anda di sini' : 'Masukan username dan password anda'}
        </p>

        {/* Notifikasi Sukses */}
        {message && <p className="bg-emerald-50 text-emerald-600 text-sm p-3 rounded-lg text-center mb-4">{message}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className={`relative flex items-center border rounded-lg p-3 ${error && !email ? 'border-pink-500 bg-pink-50' : 'border-gray-300'}`}>
              <input 
                type="email" 
                placeholder="Username (Email)" 
                className="w-full bg-transparent outline-none text-gray-700"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
              />
              {error && !email && <span className="text-pink-500 font-bold px-2">!</span>}
            </div>
            {error && !email && <p className="text-pink-500 text-xs mt-1">Mohon isi field ini</p>}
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

          <div className="flex items-center justify-between text-sm text-gray-600 pt-2">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" checked={showPassword} onChange={() => setShowPassword(!showPassword)} className="rounded" />
              <span>Lihat Password</span>
            </label>
            {!isRegisterMode && <a href="#" className="hover:underline">Lupa Password</a>}
          </div>

          {error && email && <p className="text-red-500 text-sm text-center">{error}</p>}

          <button type="submit" className="w-full bg-blue-950 hover:bg-blue-900 text-white font-medium py-3 rounded-lg mt-4 transition duration-200">
            {isRegisterMode ? 'Daftar Sekarang' : 'Login'}
          </button>
        </form>

        {/* TOMBOL BERPINDAH MENU REGISTER / LOGIN */}
        <div className="text-center mt-6 text-sm text-gray-600">
          {isRegisterMode ? (
            <p>Sudah punya akun? <button onClick={() => { setIsRegisterMode(false); setError(''); }} className="text-blue-900 font-semibold hover:underline">Login di sini</button></p>
          ) : (
            <p>Belum punya akun? <button onClick={() => { setIsRegisterMode(true); setError(''); }} className="text-blue-900 font-semibold hover:underline">Daftar Baru</button></p>
          )}
        </div>

      </div>
    </div>
  );
}