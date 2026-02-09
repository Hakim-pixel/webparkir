<?php

namespace App\Http\Controllers;

use App\Models\TbTransaksi;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

class ReportController extends Controller
{
    // Feature 13 (Laporan Per Periode) & 14 (Rekap)
    public function period(Request $request)
    {
        $start = $this->normalizeDate($request->input('start_date'));
        $end = $this->normalizeDate($request->input('end_date'));

        $query = TbTransaksi::with(['kendaraan', 'tarif', 'user'])
            ->whereDate('waktu_keluar', '>=', $start)
            ->whereDate('waktu_keluar', '<=', $end)
            ->where('status', 'keluar');

        $data = $query->get();
        $totalIncome = $data->sum('biaya_total');
        $totalVehicle = $data->count();

        return response()->json([
            'start' => $start,
            'end' => $end,
            'data' => $data,
            'summary' => [
                'total_income' => $totalIncome,
                'total_vehicle' => $totalVehicle
            ]
        ]);
    }

    /**
     * Export period report as CSV (download).
     */
    public function export(Request $request)
    {
        $start = $this->normalizeDate($request->input('start_date'));
        $end = $this->normalizeDate($request->input('end_date'));

        $data = TbTransaksi::with(['kendaraan', 'tarif', 'user'])
            ->whereDate('waktu_keluar', '>=', $start)
            ->whereDate('waktu_keluar', '<=', $end)
            ->where('status', 'keluar')
            ->get();

        $filename = "report_{$start}_{$end}.csv";
        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = function () use ($data) {
            $out = fopen('php://output', 'w');
            // UTF-8 BOM for Excel compatibility
            fprintf($out, "%s", chr(0xEF).chr(0xBB).chr(0xBF));
            fputcsv($out, ['Plate', 'Waktu Masuk', 'Waktu Keluar', 'Tarif Per Jam', 'Durasi (jam)', 'Total Biaya']);
            foreach ($data as $r) {
                fputcsv($out, [
                    $r->kendaraan->plat_nomor ?? '',
                    $r->waktu_masuk,
                    $r->waktu_keluar,
                    $r->tarif->tarif_per_jam ?? '',
                    $r->durasi_jam ?? '',
                    $r->biaya_total ?? ''
                ]);
            }
            fclose($out);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Render a printable HTML report for a period (suitable for printing to PDF).
     */
    public function pdf(Request $request)
    {
        $start = $this->normalizeDate($request->input('start_date'));
        $end = $this->normalizeDate($request->input('end_date'));

        $data = TbTransaksi::with(['kendaraan', 'tarif', 'user', 'area'])
            ->whereDate('waktu_keluar', '>=', $start)
            ->whereDate('waktu_keluar', '<=', $end)
            ->where('status', 'keluar')
            ->get();

        $summary = [
            'total_income' => $data->sum('biaya_total'),
            'total_vehicle' => $data->count(),
        ];

        return view('report', compact('data', 'start', 'end', 'summary'));
    }

    /**
     * Normalize a date input: trim, default to today if empty, and validate format.
     * If invalid, abort with 400.
     */
    private function normalizeDate($value)
    {
        $raw = is_null($value) ? '' : trim((string) $value);
        if ($raw === '') {
            return Carbon::today()->toDateString();
        }

        try {
            return Carbon::parse($raw)->toDateString();
        } catch (\Exception $e) {
            Log::warning('Invalid date supplied to report: ' . $raw);
            abort(response()->json(['message' => 'Invalid date: ' . $raw], 400));
        }
    }
}
