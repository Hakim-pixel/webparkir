<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\JenisKendaraanController;
use App\Http\Controllers\TransaksiController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\AreaParkirController;
use App\Http\Controllers\LogAktivitasController;
use App\Http\Controllers\ReportController;

Route::post('/login', [AuthController::class, 'login']);

// Receipt (printable) - returns HTML for printing
Route::get('/parkir/receipt/{id}', [TransaksiController::class, 'receipt']);

// Export reports (CSV / basic Excel-compatible CSV)
Route::get('/laporan/export', [ReportController::class, 'export']);
Route::get('/laporan/pdf', [ReportController::class, 'pdf']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/change-password', [UserController::class, 'changePassword']); // Feat 17

    // Admin & Owner Shared Routes (Reports)
    Route::get('/laporan', [TransaksiController::class, 'laporan']); // Harian
    Route::get('/laporan/periode', [ReportController::class, 'period']); // Periode

    Route::apiResource('jenis-kendaraan', JenisKendaraanController::class);

    // Admin Specific
    Route::apiResource('users', UserController::class); // Feat 3
    Route::apiResource('areas', AreaParkirController::class); // Feat 5
    Route::apiResource('logs', LogAktivitasController::class)->only(['index','show','destroy']); // Feat 11

    // Transaksi (Petugas)
    Route::get('/transaksi', [TransaksiController::class, 'index']);
    Route::post('/parkir/masuk', [TransaksiController::class, 'masuk']);
    Route::post('/parkir/keluar', [TransaksiController::class, 'keluar']);
});
