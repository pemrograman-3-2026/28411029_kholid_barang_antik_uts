import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './login.jsx';
import AdminLogin from './AdminLogin.jsx';
import Dashboard from './Dashboard.jsx';
import AdminDashboard from './AdminDashboard.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (savedUser && token) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Memuat aplikasi...</div>;
  }

  return (
    <Routes>
      {/* Halaman utama untuk user biasa */}
      <Route
        path="/"
        element={
          user ? <Dashboard user={user} onLogout={handleLogout} /> : <Login onLoginSuccess={setUser} />
        }
      />

      {/* Login khusus admin */}
      <Route
        path="/admin/login"
        element={
          user?.role === 'ADMIN'
            ? <Navigate to="/admin/dashboard" />
            : <AdminLogin onLoginSuccess={setUser} />
        }
      />

      {/* Dashboard admin, hanya boleh diakses kalau role ADMIN */}
      <Route
        path="/admin/dashboard"
        element={
          user?.role === 'ADMIN'
            ? <AdminDashboard user={user} onLogout={handleLogout} />
            : <Navigate to="/admin/login" />
        }
      />

      {/* Fallback: path tidak dikenal, lempar ke halaman utama */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}