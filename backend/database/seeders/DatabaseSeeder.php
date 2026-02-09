<?php

namespace Database\Seeders;

use App\Models\TbUser;
use App\Models\TbTarif;
use App\Models\TbAreaParkir;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Users
        TbUser::create([
            'nama_lengkap' => 'Administrator',
            'username' => 'admin',
            'password' => Hash::make('admin123'),
            'role' => 'admin',
            'status_aktif' => 1
        ]);

        TbUser::create([
            'nama_lengkap' => 'Petugas Parkir',
            'username' => 'petugas',
            'password' => Hash::make('petugas123'),
            'role' => 'petugas',
            'status_aktif' => 1
        ]);

        TbUser::create([
            'nama_lengkap' => 'Owner Perusahaan',
            'username' => 'owner',
            'password' => Hash::make('owner123'),
            'role' => 'owner',
            'status_aktif' => 1
        ]);

        // Tarif
        TbTarif::create(['jenis_kendaraan' => 'motor', 'tarif_per_jam' => 2000]);
        TbTarif::create(['jenis_kendaraan' => 'mobil', 'tarif_per_jam' => 5000]);
        TbTarif::create(['jenis_kendaraan' => 'lainnya', 'tarif_per_jam' => 10000]);

        // Area Parkir
        TbAreaParkir::create(['nama_area' => 'Lantai 1', 'kapasitas' => 50, 'terisi' => 0]);
        TbAreaParkir::create(['nama_area' => 'Lantai 2', 'kapasitas' => 50, 'terisi' => 0]);
    }
}
