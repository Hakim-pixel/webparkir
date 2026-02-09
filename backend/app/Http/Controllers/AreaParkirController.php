<?php

namespace App\Http\Controllers;

use App\Models\TbAreaParkir;
use Illuminate\Http\Request;

class AreaParkirController extends Controller
{
    public function index()
    {
        return TbAreaParkir::all();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_area' => 'required',
            'kapasitas' => 'required|integer',
        ]);

        return TbAreaParkir::create($validated);
    }

    public function update(Request $request, $id)
    {
        $area = TbAreaParkir::findOrFail($id);
        $area->update($request->all());
        return $area;
    }

    public function destroy($id)
    {
        TbAreaParkir::destroy($id);
        return response()->json(['message' => 'Deleted']);
    }
}
