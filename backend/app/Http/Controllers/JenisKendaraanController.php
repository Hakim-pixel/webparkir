<?php

namespace App\Http\Controllers;

use App\Models\TbTarif;
use Illuminate\Http\Request;

class JenisKendaraanController extends Controller
{
    // Reuse this controller but map to TbTarif

    public function index()
    {
        // Frontend expects: id, nama_kendaraan, tarif_per_jam
        $data = TbTarif::all()->map(function ($item) {
            return [
                'id' => $item->id_tarif,
                'nama_kendaraan' => ucfirst($item->jenis_kendaraan), // enum value
                'tarif_per_jam' => $item->tarif_per_jam
            ];
        });
        return response()->json($data);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_kendaraan' => 'required|in:motor,mobil,lainnya', // Enum validation
            'tarif_per_jam' => 'required|numeric',
        ]);

        $item = TbTarif::create([
            'jenis_kendaraan' => strtolower($validated['nama_kendaraan']),
            'tarif_per_jam' => $validated['tarif_per_jam']
        ]);

        return response()->json([
            'id' => $item->id_tarif,
            'nama_kendaraan' => ucfirst($item->jenis_kendaraan),
            'tarif_per_jam' => $item->tarif_per_jam
        ], 201);
    }

    public function destroy($id)
    {
        TbTarif::destroy($id);
        return response()->json(['message' => 'Deleted']);
    }

    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'nama_kendaraan' => 'required|in:motor,mobil,lainnya',
            'tarif_per_jam' => 'required|numeric',
        ]);

        $item = TbTarif::findOrFail($id);
        $item->update([
            'jenis_kendaraan' => strtolower($validated['nama_kendaraan']),
            'tarif_per_jam' => $validated['tarif_per_jam']
        ]);

        return response()->json([
            'id' => $item->id_tarif,
            'nama_kendaraan' => ucfirst($item->jenis_kendaraan),
            'tarif_per_jam' => $item->tarif_per_jam
        ]);
    }
}
