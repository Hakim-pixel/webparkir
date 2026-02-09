import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function OwnerDashboard() {
  const { logout, user } = useAuth();

  const [stats, setStats] = useState({ income: 0, vehicles: 0 });
  const [period, setPeriod] = useState({ start: '', end: '' });
  const [reportData, setReportData] = useState([]);
  const [reportError, setReportError] = useState('');
  const [reportLoading, setReportLoading] = useState(false);
  const [reportSummary, setReportSummary] = useState(null);
  const [pass, setPass] = useState('');

  const fetchDaily = async () => {
    const res = await api.get('/laporan');
    setStats({
      income: res.data.total_income,
      vehicles: res.data.data.length
    });
  };

  useEffect(() => { fetchDaily(); }, []);

  const fetchPeriod = async () => {
    setReportError('');
    if (!period.start || !period.end) {
      setReportError('Pilih tanggal mulai dan akhir');
      setReportData([]);
      return;
    }
    setReportLoading(true);
    try {
      const res = await api.get(
        `/laporan/periode?start_date=${period.start}&end_date=${period.end}`
      );
      if (!res.data || !Array.isArray(res.data.data) || res.data.data.length === 0) {
        setReportData([]);
        setReportSummary(res.data?.summary ?? null);
        setReportError('Tidak ada data untuk periode yang dipilih');
      } else {
        setReportData(res.data.data);
        setReportSummary(res.data.summary ?? null);
      }
    } catch {
      setReportError('Gagal memuat laporan');
      setReportData([]);
    } finally {
      setReportLoading(false);
    }
  };

  const handlePassword = async () => {
    if (!pass) return;
    await api.post('/change-password', { password: pass });
    alert('Kata sandi telah diubah');
    setPass('');
  };

  const downloadCSV = () => {
    let csv = 'Plate,In,Out,Cost\n';
    reportData.forEach(r => {
      csv += `${r.kendaraan?.plat_nomor || '-'},${r.waktu_masuk},${r.waktu_keluar},${r.biaya_total}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'report.csv';
    a.click();
  };

  const downloadServerCSV = () => {
    const s = period.start || '';
    const e = period.end || '';
    window.open(
      `http://localhost:8000/api/laporan/export?start_date=${s}&end_date=${e}`,
      '_blank'
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800">

      {/* NAVBAR */}
      <nav className="bg-white px-4 md:px-6 py-4 flex flex-col md:flex-row md:justify-between gap-2 shadow-sm">
        <h1 className="font-bold text-lg md:text-xl">Dashboard Pemilik</h1>
        <div className="flex gap-3 items-center text-sm">
          <span>{user.name}</span>
          <button onClick={logout} className="text-red-500">
            Keluar
          </button>
        </div>
      </nav>

      <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">

        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-5 border-l-4 border-green-500">
            <p className="text-gray-500 text-sm">Pendapatan Hari Ini</p>
            <p className="text-2xl md:text-3xl font-bold">
              Rp {stats.income.toLocaleString()}
            </p>
          </div>

          <div className="bg-white p-5 border-l-4 border-blue-500">
            <p className="text-gray-500 text-sm">Volume Hari Ini</p>
            <p className="text-2xl md:text-3xl font-bold">
              {stats.vehicles}
            </p>
          </div>
        </div>

        {/* PERIOD REPORT */}
        <div className="bg-white p-4 md:p-6 border">
          <h3 className="font-bold mb-4">
            Laporan Periode
          </h3>

          <div className="flex flex-col md:flex-row gap-2 md:gap-4 mb-4">
            <input
              type="date"
              className="border p-2 w-full md:w-auto"
              onChange={e => setPeriod({ ...period, start: e.target.value })}
            />
            <input
              type="date"
              className="border p-2 w-full md:w-auto"
              onChange={e => setPeriod({ ...period, end: e.target.value })}
            />

            <button
              onClick={fetchPeriod}
              className="bg-blue-600 text-white px-4 py-2 w-full md:w-auto"
            >
              Tampilkan
            </button>

            <button
              onClick={downloadCSV}
              className="bg-green-600 text-white px-4 py-2 w-full md:w-auto"
            >
              Ekspor CSV
            </button>

            <button
              onClick={downloadServerCSV}
              className="bg-indigo-600 text-white px-4 py-2 w-full md:w-auto"
            >
              Ekspor (Server)
            </button>
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">
            {/* Period Summary Stats */}
            {reportSummary && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="bg-white p-4 border rounded">
                  <div className="text-sm text-gray-500">Total Pendapatan (periode)</div>
                    <div className="text-xl font-bold">Rp {parseInt(reportSummary.total_income || 0).toLocaleString()}</div>
                </div>
                <div className="bg-white p-4 border rounded">
                    <div className="text-sm text-gray-500">Total Kendaraan (periode)</div>
                  <div className="text-xl font-bold">{reportSummary.total_vehicle || 0}</div>
                </div>
                <div className="bg-white p-4 border rounded">
                    <div className="text-sm text-gray-500">Rata-rata Pendapatan / Kendaraan</div>
                  <div className="text-xl font-bold">Rp {parseInt((reportSummary.total_vehicle > 0 ? (reportSummary.total_income / reportSummary.total_vehicle) : 0)).toLocaleString()}</div>
                </div>
              </div>
            )}
            <table className="w-full text-sm border min-w-[600px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-2 text-left">Plat</th>
                  <th className="p-2 text-left">Masuk</th>
                  <th className="p-2 text-left">Keluar</th>
                  <th className="p-2 text-right">Biaya</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map(r => (
                  <tr key={r.id_parkir} className="border-t">
                    <td className="p-2">{r.kendaraan?.plat_nomor || '-'}</td>
                    <td className="p-2">{r.waktu_masuk}</td>
                    <td className="p-2">{r.waktu_keluar}</td>
                    <td className="p-2 text-right">
                      Rp {parseInt(r.biaya_total).toLocaleString()}
                    </td>
                  </tr>
                ))}
                {reportData.length === 0 && (
                  <tr>
                    <td colSpan="4" className="p-4 text-center text-gray-500">
                      {reportLoading ? 'Loading...' : (reportError || 'Tidak ada data')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* CHANGE PASSWORD */}
        <div className="bg-white p-4 md:p-6 border max-w-md">
            <h3 className="font-bold mb-3">Ganti Kata Sandi</h3>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="password"
              placeholder="Kata Sandi Baru"
              className="border p-2 flex-1"
              value={pass}
              onChange={e => setPass(e.target.value)}
            />
            <button
              onClick={handlePassword}
              className="bg-gray-800 text-white px-4 py-2 w-full sm:w-auto"
            >
              Perbarui
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
