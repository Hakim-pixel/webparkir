import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function PetugasDashboard() {
  const { logout, user } = useAuth();

  const [types, setTypes] = useState([]);
  const [plateIn, setPlateIn] = useState('');
  const [typeId, setTypeId] = useState('');
  const [plateOut, setPlateOut] = useState('');
  const [bill, setBill] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/jenis-kendaraan').then(res => setTypes(res.data));
  }, []);

  const checkIn = async (e) => {
    e.preventDefault();
    if (!plateIn || !typeId) return;

    try {
      await api.post('/parkir/masuk', {
        no_polisi: plateIn,
        jenis_kendaraan_id: typeId
      });
      setMsg('Kendaraan berhasil masuk');
      setPlateIn('');
      setTypeId('');
    } catch {
      setMsg('Gagal melakukan masuk');
    }
  };

  const checkOut = async (e) => {
    e.preventDefault();
    if (!plateOut) return;

    try {
      const res = await api.post('/parkir/keluar', { no_polisi: plateOut });
      setBill(res.data);
      setPlateOut('');
    } catch {
      setMsg('Kendaraan tidak ditemukan');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800">

      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex justify-between items-center">
        <h1 className="font-bold">Petugas Parkir</h1>
        <div className="flex gap-4 items-center text-sm">
          <span>{user.name}</span>
          <button onClick={logout} className="text-red-600">Keluar</button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto p-6 space-y-6">

        {msg && (
          <div className="bg-yellow-100 border px-4 py-2 text-sm">
            {msg}
          </div>
        )}

        <div className="grid grid-cols-2 gap-6">

          {/* CHECK IN */}
          <form onSubmit={checkIn} className="bg-white border p-4 space-y-4">
            <h2 className="font-bold">Masuk Parkir</h2>

            <input
              placeholder="Nomor Plat"
              className="border px-3 py-2 w-full uppercase"
              value={plateIn}
              onChange={e => setPlateIn(e.target.value.toUpperCase())}
            />

            <select
              className="border px-3 py-2 w-full"
              value={typeId}
              onChange={e => setTypeId(e.target.value)}
            >
              <option value="">Pilih jenis kendaraan</option>
              {types.map(t => (
                <option key={t.id} value={t.id}>
                  {t.nama_kendaraan} - Rp {t.tarif_per_jam}
                </option>
              ))}
            </select>

            <button className="bg-blue-600 text-white px-4 py-2">
              Masuk
            </button>
          </form>

          {/* CHECK OUT */}
          <form onSubmit={checkOut} className="bg-white border p-4 space-y-4">
            <h2 className="font-bold">Keluar Parkir</h2>

            <input
              placeholder="Nomor Plat"
              className="border px-3 py-2 w-full uppercase"
              value={plateOut}
              onChange={e => setPlateOut(e.target.value.toUpperCase())}
            />

            <button className="bg-orange-600 text-white px-4 py-2">
              Proses
            </button>

            {bill && (
              <div className="border-t pt-4 text-sm space-y-1">
                <div>Plat: <b>{bill.transaksi.no_polisi}</b></div>
                <div>Durasi: {bill.duration_hours} jam</div>
                <div>Tarif: Rp {bill.tarif_base}</div>
                <div className="font-bold text-lg">
                  Total: Rp {bill.total_biaya.toLocaleString()}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setBill(null)}
                    className="mt-2 text-blue-600 text-sm"
                  >
                    Transaksi Baru
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      // Open printable receipt in new window
                      if (bill.transaksi?.id_parkir) {
                        window.open(`http://localhost:8000/api/parkir/receipt/${bill.transaksi.id_parkir}`, '_blank');
                      } else {
                        alert('ID struk tidak tersedia');
                      }
                    }}
                    className="mt-2 bg-green-600 text-white px-3 py-1 text-sm"
                  >
                    Cetak Struk
                  </button>
                </div>
              </div>
            )}
          </form>

        </div>
      </div>
    </div>
  );
}
