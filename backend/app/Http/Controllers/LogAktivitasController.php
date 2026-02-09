<?php

namespace App\Http\Controllers;

use App\Models\TbLogAktivitas;
use Illuminate\Http\Request;

class LogAktivitasController extends Controller
{
    public function index()
    {
        return TbLogAktivitas::with('user')->latest('waktu_aktivitas')->limit(100)->get();
    }

    public function show($id)
    {
        return TbLogAktivitas::with('user')->findOrFail($id);
    }

    public function destroy($id)
    {
        TbLogAktivitas::destroy($id);
        return response()->json(['message' => 'Deleted']);
    }
}
