import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(form.username, form.password);
      navigate('/');
    } catch {
      setError('Username atau password salah');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="bg-white border p-6 w-full max-w-sm"
      >
        <h2 className="text-xl font-bold mb-4 text-center">
          Sistem Parkir
        </h2>

        {error && (
          <div className="text-red-600 text-sm mb-3">
            {error}
          </div>
        )}

        <div className="mb-3">
          <label className="text-sm text-gray-600">Nama Pengguna</label>
          <input
            className="w-full border px-3 py-2 mt-1"
            value={form.username}
            onChange={e => setForm({ ...form, username: e.target.value })}
          />
        </div>

        <div className="mb-4">
          <label className="text-sm text-gray-600">Kata Sandi</label>
          <input
            type="password"
            className="w-full border px-3 py-2 mt-1"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
          />
        </div>

        <button className="w-full bg-blue-600 text-white py-2">
          Masuk
        </button>
      </form>
    </div>
  );
}
