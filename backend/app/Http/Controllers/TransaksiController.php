<?php

namespace App\Http\Controllers;

use App\Models\TbTransaksi;
use App\Models\TbTarif;
use App\Models\TbKendaraan;
use App\Models\TbAreaParkir;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class TransaksiController extends Controller
{
    public function index()
    {
        // Not used heavily by current frontend, but keep for debug
        return TbTransaksi::with(['kendaraan', 'tarif', 'area'])->latest('waktu_masuk')->get();
    }

    public function masuk(Request $request)
    {
        $validated = $request->validate([
            'no_polisi' => 'required|string',
            'jenis_kendaraan_id' => 'required|exists:tb_tarif,id_tarif',
        ]);

        $user = Auth::user();

        // 1. Find or Create Kendaraan
        $kendaraan = TbKendaraan::firstOrCreate(
            ['plat_nomor' => $validated['no_polisi']],
            [
                'jenis_kendaraan' => 'unknown', // Default, maybe update later
                'warna' => '-',
                'pemilik' => 'Tamu'
            ]
        );

        // 2. Get Area (Simplification: just get first area or default)
        $area = TbAreaParkir::first();
        if (!$area) {
            $area = TbAreaParkir::create(['nama_area' => 'Utama', 'kapasitas' => 100, 'terisi' => 0]);
        }

        // 3. Create Transaksi
        $transaksi = TbTransaksi::create([
            'id_kendaraan' => $kendaraan->id_kendaraan,
            'id_tarif' => $validated['jenis_kendaraan_id'],
            'waktu_masuk' => Carbon::now(),
            'status' => 'masuk',
            'id_user' => $user->id_user,
            'id_area' => $area->id_area
        ]);

        // Update Area Terisi
        $area->increment('terisi');

        return response()->json($transaksi, 201);
    }

    public function keluar(Request $request)
    {
        $request->validate([
            'no_polisi' => 'required'
        ]);

        // Find active transaction via Kendaraan
        $transaksi = TbTransaksi::where('status', 'masuk')
            ->whereHas('kendaraan', function ($q) use ($request) {
                $q->where('plat_nomor', $request->no_polisi);
            })
            ->with(['kendaraan', 'tarif', 'area'])
            ->first();

        if (!$transaksi) {
            return response()->json(['message' => 'Kendaraan tidak ditemukan atau sudah keluar'], 404);
        }

        $transaksi->waktu_keluar = Carbon::now();
        $start = Carbon::parse($transaksi->waktu_masuk);
        $end = Carbon::parse($transaksi->waktu_keluar);

        $duration = $start->diffInHours($end);
        if ($start->diffInMinutes($end) % 60 > 0 || $duration == 0) {
            $duration++;
        }

        $tarif = $transaksi->tarif->tarif_per_jam;
        $total = $duration * $tarif;

        $transaksi->durasi_jam = $duration;
        $transaksi->biaya_total = $total;
        $transaksi->status = 'keluar';
        $transaksi->save();

        // Decrement area
        if ($transaksi->area) {
            $transaksi->area->decrement('terisi');
        }

        // Map response specifically for frontend
        return response()->json([
            'transaksi' => [
                'id_parkir' => $transaksi->id_parkir,
                'no_polisi' => $transaksi->kendaraan->plat_nomor,
                'waktu_masuk' => $transaksi->waktu_masuk,
                'waktu_keluar' => $transaksi->waktu_keluar,
            ],
            'duration_hours' => $duration,
            'tarif_base' => $tarif,
            'total_biaya' => $total
        ]);
    }

    /**
     * Return a printable receipt (HTML) for a transaction.
     */
    public function receipt($id)
    {
        $transaksi = TbTransaksi::with(['kendaraan', 'tarif', 'area', 'user'])->findOrFail($id);
        return view('receipt', compact('transaksi'));
    }

    public function laporan(Request $request)
    {
        $date = $request->input('date', Carbon::today()->toDateString());

        $transaksis = TbTransaksi::with(['kendaraan'])
            ->whereDate('waktu_keluar', $date)
            ->where('status', 'keluar')
            ->get();

        return response()->json([
            'date' => $date,
            'data' => $transaksis,
            'total_income' => $transaksis->sum('biaya_total')
        ]);
    }
}
