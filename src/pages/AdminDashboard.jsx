import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const TABS = ['dashboard', 'users', 'tarif', 'areas', 'logs', 'reports'];
const TAB_LABELS = {
  dashboard: 'Beranda',
  users: 'Pengguna',
  tarif: 'Tarif',
  areas: 'Area Parkir',
  logs: 'Log Aktivitas',
  reports: 'Laporan'
};

export default function AdminDashboard() {
  const { logout, user } = useAuth();
  const [tab, setTab] = useState('dashboard');
  const [showSidebar, setShowSidebar] = useState(false);

  const [data, setData] = useState({
    users: [],
    types: [],
    areas: [],
    logs: [],
    report: {}
  });

  const [userForm, setUserForm] = useState({
    nama_lengkap: '',
    username: '',
    password: '',
    role: 'petugas'
  });

  const [areaForm, setAreaForm] = useState({ nama_area: '', kapasitas: '' });

  const [editingUser, setEditingUser] = useState(null);
  const [editUserForm, setEditUserForm] = useState({ nama_lengkap: '', username: '', password: '', role: 'petugas' });

  const loadData = async () => {
    const [users, types, areas, logs, report] = await Promise.all([
      api.get('/users'),
      api.get('/jenis-kendaraan'),
      api.get('/areas'),
      api.get('/logs'),
      api.get('/laporan')
    ]);

    setData({
      users: users.data,
      types: types.data,
      areas: areas.data,
      logs: logs.data,
      report: report.data
    });
  };

  // We intentionally call loadData on mount. This may set state after fetching.
  useEffect(() => { loadData(); }, []);

  const addUser = async () => {
    await api.post('/users', userForm);
    setUserForm({ nama_lengkap: '', username: '', password: '', role: 'petugas' });
    loadData();
  };

  const addArea = async () => {
    await api.post('/areas', {
      nama_area: areaForm.nama_area,
      kapasitas: parseInt(areaForm.kapasitas)
    });
    setAreaForm({ nama_area: '', kapasitas: '' });
    loadData();
  };

  // Area edit/delete
  const [editingArea, setEditingArea] = useState(null);
  const [editAreaForm, setEditAreaForm] = useState({ nama_area: '', kapasitas: '' });

  const startEditArea = (a) => {
    const id = a.id_area || a.id;
    setEditingArea(id);
    setEditAreaForm({ nama_area: a.nama_area || '', kapasitas: a.kapasitas || '' });
  };

  const saveEditArea = async () => {
    if (!editingArea) return;
    await api.put(`/areas/${editingArea}`, { nama_area: editAreaForm.nama_area, kapasitas: parseInt(editAreaForm.kapasitas) });
    setEditingArea(null);
    setEditAreaForm({ nama_area: '', kapasitas: '' });
    loadData();
  };

  const cancelEditArea = () => {
    setEditingArea(null);
    setEditAreaForm({ nama_area: '', kapasitas: '' });
  };

  const deleteArea = async (id) => {
    if (!confirm('Hapus area ini?')) return;
    await api.delete(`/areas/${id}`);
    loadData();
  };

  const startEditUser = (u) => {
    const id = u.id_user || u.id || u.id_user;
    setEditingUser(id);
    setEditUserForm({ nama_lengkap: u.nama_lengkap || '', username: u.username || '', password: '', role: u.role || 'petugas' });
  };

  const saveEditUser = async () => {
    if (!editingUser) return;
    const payload = { ...editUserForm };
    if (!payload.password) delete payload.password;
    await api.put(`/users/${editingUser}`, payload);
    setEditingUser(null);
    setEditUserForm({ nama_lengkap: '', username: '', password: '', role: 'petugas' });
    loadData();
  };

  const cancelEditUser = () => {
    setEditingUser(null);
    setEditUserForm({ nama_lengkap: '', username: '', password: '', role: 'petugas' });
  };

  const deleteUser = async (id) => {
    if (!confirm('Hapus pengguna ini?')) return;
    await api.delete(`/users/${id}`);
    loadData();
  };

  const deleteLog = async (id) => {
    if (!confirm('Hapus catatan log ini?')) return;
    await api.delete(`/logs/${id}`);
    loadData();
  };

  // Reports state
  const [dailyDate, setDailyDate] = useState(new Date().toISOString().slice(0,10));
  const [dailyData, setDailyData] = useState([]);
  const [dailySummary, setDailySummary] = useState({ total_income: 0 });
  const [dailyLoading, setDailyLoading] = useState(false);

  const [periodStart, setPeriodStart] = useState('');
  const [periodEnd, setPeriodEnd] = useState('');
  const [periodData, setPeriodData] = useState([]);
  const [periodSummary, setPeriodSummary] = useState({ total_income: 0, total_vehicle: 0 });
  const [periodLoading, setPeriodLoading] = useState(false);

  const loadDaily = async (date) => {
    setDailyLoading(true);
    try {
      const res = await api.get('/laporan', { params: { date: date || dailyDate } });
      setDailyData(res.data.data || []);
      setDailySummary({ total_income: res.data.total_income || 0 });
    } catch {
      setDailyData([]);
      setDailySummary({ total_income: 0 });
    } finally {
      setDailyLoading(false);
    }
  };

  const loadPeriod = async () => {
    if (!periodStart || !periodEnd) {
      alert('Pilih tanggal mulai dan akhir');
      return;
    }
    setPeriodLoading(true);
    try {
      const res = await api.get('/laporan/periode', { params: { start_date: periodStart, end_date: periodEnd } });
      setPeriodData(res.data.data || []);
      setPeriodSummary(res.data.summary || { total_income: 0, total_vehicle: 0 });
    } catch {
      setPeriodData([]);
      setPeriodSummary({ total_income: 0, total_vehicle: 0 });
    } finally {
      setPeriodLoading(false);
    }
  };

  const exportPeriodCSV = () => {
    if (!periodStart || !periodEnd) { alert('Pilih periode terlebih dahulu'); return; }
    const url = `${api.defaults.baseURL}/laporan/export?start_date=${periodStart}&end_date=${periodEnd}`;
    window.open(url, '_blank');
  };

  const openPeriodPDF = () => {
    if (!periodStart || !periodEnd) { alert('Pilih periode terlebih dahulu'); return; }
    const url = `${api.defaults.baseURL}/laporan/pdf?start_date=${periodStart}&end_date=${periodEnd}`;
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 flex">

      {/* ================= MOBILE TOP BAR ================= */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b z-20 flex justify-between items-center px-4 py-3">
        <button onClick={() => setShowSidebar(true)} className="font-bold text-lg">
          ☰
        </button>
        <span className="font-bold">Panel Admin</span>
        <button onClick={logout} className="text-red-500 text-sm">
          Keluar
        </button>
      </div>

      {/* ================= MOBILE SIDEBAR ================= */}
      {showSidebar && (
        <div className="fixed inset-0 z-30 md:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowSidebar(false)}
          />
          <aside className="absolute left-0 top-0 h-full w-60 bg-gray-800 text-white p-4">
            <h1 className="font-bold text-lg mb-6">Panel Admin</h1>

            {TABS.map(t => (
              <button
                key={t}
                onClick={() => {
                  setTab(t);
                  setShowSidebar(false);
                }}
                className={`w-full text-left px-3 py-2 rounded mb-1 ${
                  tab === t ? 'bg-blue-600' : 'hover:bg-gray-700'
                }`}
              >
                {TAB_LABELS[t]}
              </button>
            ))}

            <div className="mt-8 border-t border-gray-700 pt-4 text-sm">
              <p className="text-gray-400">{user.name}</p>
          <button onClick={logout} className="text-red-400 mt-2">
            Keluar
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ================= DESKTOP SIDEBAR ================= */}
      <aside className="hidden md:block w-60 bg-gray-800 text-white p-4">
  <h1 className="font-bold text-lg mb-6">Panel Admin</h1>

        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`w-full text-left px-3 py-2 rounded mb-1 ${
              tab === t ? 'bg-blue-600' : 'hover:bg-gray-700'
            }`}
          >
                {TAB_LABELS[t]}
          </button>
        ))}

        <div className="mt-8 border-t border-gray-700 pt-4 text-sm">
          <p className="text-gray-400">{user.name}</p>
          <button onClick={logout} className="text-red-400 mt-2">
            Keluar
          </button>
        </div>
      </aside>

      {/* ================= CONTENT ================= */}
      <main className="flex-1 p-4 md:p-6 mt-14 md:mt-0 overflow-y-auto">

        {tab === 'dashboard' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Stat title="Pendapatan Hari Ini" value={`Rp ${(data.report.total_income || 0).toLocaleString()}`} />
            <Stat title="Pengguna" value={data.users.length} />
            <Stat title="Area" value={data.areas.length} />
          </div>
        )}

        {tab === 'users' && (
          <Section title="Kelola Pengguna">
            <div className="flex flex-col md:flex-row gap-2 mb-4">
              {['nama_lengkap', 'username', 'password'].map(f => (
                <input
                  key={f}
                  type={f === 'password' ? 'password' : 'text'}
                  placeholder={f.replace('_', ' ')}
                  className="border px-2 py-1"
                  value={userForm[f]}
                  onChange={e => setUserForm({ ...userForm, [f]: e.target.value })}
                />
              ))}
              <select
                className="border px-2 py-1"
                value={userForm.role}
                onChange={e => setUserForm({ ...userForm, role: e.target.value })}
              >
                <option>petugas</option>
                <option>admin</option>
                <option>owner</option>
              </select>
              <button onClick={addUser} className="bg-blue-600 text-white px-3 py-1">
                Tambah
              </button>
            </div>

            {/* Edit form shown when editing */}
            {editingUser && (
              <div className="mb-4 bg-yellow-50 p-3 border">
                <h3 className="font-bold mb-2">Ubah Pengguna</h3>
                <div className="flex gap-2 mb-2">
                  <input className="border px-2 py-1" value={editUserForm.nama_lengkap} onChange={e => setEditUserForm({...editUserForm, nama_lengkap: e.target.value})} />
                  <input className="border px-2 py-1" value={editUserForm.username} onChange={e => setEditUserForm({...editUserForm, username: e.target.value})} />
                  <input placeholder="(leave blank to keep)" className="border px-2 py-1" value={editUserForm.password} onChange={e => setEditUserForm({...editUserForm, password: e.target.value})} />
                  <select className="border px-2 py-1" value={editUserForm.role} onChange={e => setEditUserForm({...editUserForm, role: e.target.value})}>
                    <option>petugas</option>
                    <option>admin</option>
                    <option>owner</option>
                  </select>
                  <button onClick={saveEditUser} className="bg-green-600 text-white px-3 py-1">Simpan</button>
                  <button onClick={cancelEditUser} className="bg-gray-300 px-3 py-1">Batal</button>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-sm border-t min-w-[600px]">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="p-2 text-left">Nama</th>
                    <th className="p-2 text-left">Username</th>
                    <th className="p-2 text-left">Peran</th>
                    <th className="p-2 text-left">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {data.users.map((u, i) => (
                    <tr key={i} className="border-t">
                      <td className="p-2">{u.nama_lengkap}</td>
                      <td className="p-2">{u.username}</td>
                      <td className="p-2">{u.role}</td>
                      <td className="p-2">
                        <button onClick={() => startEditUser(u)} className="text-sm mr-2 text-blue-600">Ubah</button>
                        <button onClick={() => deleteUser(u.id_user || u.id)} className="text-sm text-red-600">Hapus</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        )}

        {tab === 'tarif' && (
          <Section title="Tarif / Jenis Kendaraan">
            <TarifManager types={data.types} refresh={loadData} />
          </Section>
        )}

        {tab === 'areas' && (
          <Section title="Area Parkir">
            <div className="flex gap-2 mb-4">
              <input
                placeholder="Nama area"
                className="border px-2 py-1"
                value={areaForm.nama_area}
                onChange={e => setAreaForm({ ...areaForm, nama_area: e.target.value })}
              />
              <input
                type="number"
                placeholder="Kapasitas"
                className="border px-2 py-1 w-32"
                value={areaForm.kapasitas}
                onChange={e => setAreaForm({ ...areaForm, kapasitas: e.target.value })}
              />
              <button onClick={addArea} className="bg-blue-600 text-white px-3 py-1">
                Tambah
              </button>
            </div>

            {/* Areas table with edit/delete */}
            {editingArea && (
              <div className="mb-4 bg-yellow-50 p-3 border">
                <h3 className="font-bold mb-2">Ubah Area</h3>
                <div className="flex gap-2 mb-2">
                  <input className="border px-2 py-1" value={editAreaForm.nama_area} onChange={e => setEditAreaForm({...editAreaForm, nama_area: e.target.value})} />
                  <input type="number" className="border px-2 py-1 w-32" value={editAreaForm.kapasitas} onChange={e => setEditAreaForm({...editAreaForm, kapasitas: e.target.value})} />
                  <button onClick={saveEditArea} className="bg-green-600 text-white px-3 py-1">Simpan</button>
                  <button onClick={cancelEditArea} className="bg-gray-300 px-3 py-1">Batal</button>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-sm border-t min-w-[600px]">
                <thead className="bg-gray-50">
                    <tr>
                    <th className="p-2 text-left">Area</th>
                    <th className="p-2 text-left">Kapasitas</th>
                    <th className="p-2 text-left">Terisi</th>
                    <th className="p-2 text-left">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {data.areas.map((a,i) => (
                    <tr key={i} className="border-t">
                      <td className="p-2">{a.nama_area}</td>
                      <td className="p-2">{a.kapasitas}</td>
                      <td className="p-2">{a.terisi}</td>
                      <td className="p-2">
                        <button onClick={() => startEditArea(a)} className="text-sm mr-2 text-blue-600">Ubah</button>
                        <button onClick={() => deleteArea(a.id_area || a.id)} className="text-sm text-red-600">Hapus</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        )}

        {tab === 'logs' && (
          <Section title="Log Aktivitas">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-t min-w-[700px]">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="p-2 text-left">Waktu</th>
                    <th className="p-2 text-left">Pengguna</th>
                    <th className="p-2 text-left">Aktivitas</th>
                    <th className="p-2 text-left">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {data.logs.map((l, i) => (
                    <tr key={i} className="border-t">
                      <td className="p-2">{l.waktu_aktivitas}</td>
                      <td className="p-2">{l.user?.nama_lengkap}</td>
                      <td className="p-2">{l.aktivitas}</td>
                      <td className="p-2">
                        <button onClick={() => deleteLog(l.id_log || l.id)} className="text-sm text-red-600">Hapus</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        )}

        {tab === 'reports' && (
          <Section title="Laporan & Ekspor">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Daily report */}
              <div className="bg-white border p-4">
                <h3 className="font-bold mb-2">Laporan Harian</h3>
                <div className="flex gap-2 mb-3">
                  <input type="date" className="border px-2 py-1" value={dailyDate} onChange={e => setDailyDate(e.target.value)} />
                  <button onClick={() => loadDaily()} disabled={dailyLoading} className="bg-blue-600 text-white px-3 py-1">{dailyLoading ? 'Memuat...' : 'Tampilkan'}</button>
                </div>
                <p className="text-sm text-gray-600 mb-2">Total Pendapatan: Rp {(dailySummary.total_income || 0).toLocaleString()}</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-t">
                    <thead className="bg-gray-50">
                      <tr><th className="p-2">Plat</th><th className="p-2">Waktu Masuk</th><th className="p-2">Waktu Keluar</th><th className="p-2">Total</th></tr>
                    </thead>
                    <tbody>
                      {dailyData.map((r,i) => (
                        <tr key={i} className="border-t">
                          <td className="p-2">{r.kendaraan?.plat_nomor}</td>
                          <td className="p-2">{r.waktu_masuk}</td>
                          <td className="p-2">{r.waktu_keluar}</td>
                          <td className="p-2">Rp { (r.biaya_total||0).toLocaleString() }</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Period report */}
              <div className="bg-white border p-4">
                <h3 className="font-bold mb-2">Laporan Per Periode</h3>
                <div className="flex gap-2 mb-3">
                  <input type="date" className="border px-2 py-1" value={periodStart} onChange={e => setPeriodStart(e.target.value)} />
                  <input type="date" className="border px-2 py-1" value={periodEnd} onChange={e => setPeriodEnd(e.target.value)} />
                  <button onClick={loadPeriod} disabled={periodLoading} className="bg-blue-600 text-white px-3 py-1">{periodLoading ? 'Memuat...' : 'Tampilkan'}</button>
                </div>
                <div className="mb-3 grid grid-cols-1 gap-2">
                  <div className="text-sm">Total Pendapatan: Rp {(periodSummary.total_income||0).toLocaleString()}</div>
                  <div className="text-sm">Total Kendaraan: {periodSummary.total_vehicle||0}</div>
                  <div className="text-sm">Rata-rata per Kendaraan: Rp { Math.round(((periodSummary.total_income||0) / (periodSummary.total_vehicle||1))) .toLocaleString() }</div>
                </div>
                <div className="flex gap-2 mb-3">
                  <button onClick={exportPeriodCSV} className="bg-green-600 text-white px-3 py-1">Ekspor CSV</button>
                  <button onClick={openPeriodPDF} className="bg-gray-700 text-white px-3 py-1">Buka PDF</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-t">
                    <thead className="bg-gray-50">
                      <tr><th className="p-2">Plat</th><th className="p-2">Waktu Masuk</th><th className="p-2">Waktu Keluar</th><th className="p-2">Total</th></tr>
                    </thead>
                    <tbody>
                      {periodData.map((r,i) => (
                        <tr key={i} className="border-t">
                          <td className="p-2">{r.kendaraan?.plat_nomor}</td>
                          <td className="p-2">{r.waktu_masuk}</td>
                          <td className="p-2">{r.waktu_keluar}</td>
                          <td className="p-2">Rp { (r.biaya_total||0).toLocaleString() }</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </Section>
        )}

      </main>
    </div>
  );
}

/* ================= HELPERS ================= */

const Stat = ({ title, value }) => (
  <div className="bg-white border p-4">
    <p className="text-sm text-gray-500">{title}</p>
    <p className="text-2xl font-bold">{value}</p>
  </div>
);

const Section = ({ title, children }) => (
  <div className="bg-white border p-4">
    <h2 className="font-bold mb-3">{title}</h2>
    {children}
  </div>
);

const Table = ({ headers, rows }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-sm border-t min-w-[600px]">
      <thead className="bg-gray-50">
        <tr>
          {headers.map(h => (
            <th key={h} className="p-2 text-left">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-t">
            {r.map((c, j) => (
              <td key={j} className="p-2">{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/* ================= TARIF ================= */

function TarifManager({ types, refresh }) {
  const [form, setForm] = useState({ nama_kendaraan: '', tarif: '' });
  const [editingTarif, setEditingTarif] = useState(null);
  const [editTarifForm, setEditTarifForm] = useState({ nama_kendaraan: '', tarif: '' });

  const add = async () => {
    await api.post('/jenis-kendaraan', {
      nama_kendaraan: form.nama_kendaraan,
      tarif_per_jam: parseInt(form.tarif)
    });
    setForm({ nama_kendaraan: '', tarif: '' });
    refresh();
  };

  const startEditTarif = (t) => {
    setEditingTarif(t.id || t.id_tarif);
    setEditTarifForm({ nama_kendaraan: t.nama_kendaraan || '', tarif: t.tarif_per_jam || '' });
  };

  const saveEditTarif = async () => {
    if (!editingTarif) return;
    await api.put(`/jenis-kendaraan/${editingTarif}`, { nama_kendaraan: editTarifForm.nama_kendaraan, tarif_per_jam: parseInt(editTarifForm.tarif) });
    setEditingTarif(null);
    setEditTarifForm({ nama_kendaraan: '', tarif: '' });
    refresh();
  };

  const cancelEditTarif = () => {
    setEditingTarif(null);
    setEditTarifForm({ nama_kendaraan: '', tarif: '' });
  };

  const deleteTarif = async (id) => {
    if (!confirm('Hapus tarif ini?')) return;
    await api.delete(`/jenis-kendaraan/${id}`);
    refresh();
  };

  return (
    <>
      <div className="flex gap-2 mb-4">
        <input
          placeholder="Jenis Kendaraan"
          className="border px-2 py-1"
          value={form.nama_kendaraan}
          onChange={e => setForm({ ...form, nama_kendaraan: e.target.value })}
        />
        <input
          placeholder="Tarif / jam"
          type="number"
          className="border px-2 py-1"
          value={form.tarif}
          onChange={e => setForm({ ...form, tarif: e.target.value })}
        />
        <button onClick={add} className="bg-blue-600 text-white px-3 py-1">
          Tambah
        </button>
      </div>

      {editingTarif && (
        <div className="mb-4 bg-yellow-50 p-3 border">
          <h3 className="font-bold mb-2">Ubah Tarif</h3>
          <div className="flex gap-2 mb-2">
            <input className="border px-2 py-1" value={editTarifForm.nama_kendaraan} onChange={e => setEditTarifForm({...editTarifForm, nama_kendaraan: e.target.value})} />
            <input className="border px-2 py-1" value={editTarifForm.tarif} onChange={e => setEditTarifForm({...editTarifForm, tarif: e.target.value})} />
            <button onClick={saveEditTarif} className="bg-green-600 text-white px-3 py-1">Simpan</button>
            <button onClick={cancelEditTarif} className="bg-gray-300 px-3 py-1">Batal</button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-t min-w-[600px]">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-2 text-left">Jenis</th>
              <th className="p-2 text-left">Tarif</th>
              <th className="p-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {types.map((t,i) => (
              <tr key={i} className="border-t">
                <td className="p-2">{t.nama_kendaraan}</td>
                <td className="p-2">Rp {t.tarif_per_jam}</td>
                <td className="p-2">
                  <button onClick={() => startEditTarif(t)} className="text-sm mr-2 text-blue-600">Edit</button>
                  <button onClick={() => deleteTarif(t.id || t.id_tarif)} className="text-sm text-red-600">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
