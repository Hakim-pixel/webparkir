<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\TbUser;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'username' => 'required',
            'password' => 'required',
        ]);

        if (Auth::attempt($credentials)) {
            $user = Auth::user();
            /** @var \App\Models\TbUser $user */
            $token = $user->createToken('auth_token')->plainTextToken;

            // Mapping to frontend expectation
            $responseUser = [
                'id' => $user->id_user,
                'name' => $user->nama_lengkap, // Map nama_lengkap to name
                'username' => $user->username,
                'role' => $user->role
            ];

            return response()->json([
                'access_token' => $token,
                'token_type' => 'Bearer',
                'user' => $responseUser
            ]);
        }

        return response()->json(['message' => 'Invalid login details'], 401);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out']);
    }

    public function me(Request $request)
    {
        $user = $request->user();
        return response()->json([
            'id' => $user->id_user,
            'name' => $user->nama_lengkap,
            'username' => $user->username,
            'role' => $user->role
        ]);
    }
}
