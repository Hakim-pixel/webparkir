<?php

namespace App\Http\Controllers;

use App\Models\TbUser;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index()
    {
        return TbUser::all();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_lengkap' => 'required',
            'username' => 'required|unique:tb_user',
            'password' => 'required|min:4',
            'role' => 'required|in:admin,petugas,owner',
        ]);

        $validated['password'] = Hash::make($validated['password']);
        $validated['status_aktif'] = 1;

        return TbUser::create($validated);
    }

    public function update(Request $request, $id)
    {
        $user = TbUser::findOrFail($id);
        $data = $request->validate([
            'nama_lengkap' => 'required',
            'username' => 'required|unique:tb_user,username,' . $id . ',id_user',
            'role' => 'required|in:admin,petugas,owner',
        ]);

        if ($request->filled('password')) {
            $data['password'] = Hash::make($request->password);
        }

        $user->update($data);
        return $user;
    }

    public function destroy($id)
    {
        TbUser::destroy($id);
        return response()->json(['message' => 'Deleted']);
    }

    public function changePassword(Request $request)
    {
        $request->validate(['password' => 'required|min:4']);
        $user = $request->user();
        /** @var \App\Models\TbUser $user */
        $user->update(['password' => Hash::make($request->password)]);
        return response()->json(['message' => 'Password changed']);
    }
}
