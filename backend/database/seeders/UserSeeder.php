<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            ['name' => 'Admin', 'email' => 'admin@lebihbaik.test', 'role' => UserRole::Admin],
            ['name' => 'Manajer Aset', 'email' => 'manager@lebihbaik.test', 'role' => UserRole::AssetManager],
            ['name' => 'Karyawan', 'email' => 'karyawan@lebihbaik.test', 'role' => UserRole::Employee],
        ];

        foreach ($users as $user) {
            User::updateOrCreate(
                ['email' => $user['email']],
                [
                    'name' => $user['name'],
                    'role' => $user['role'],
                    'password' => 'password',
                    'email_verified_at' => now(),
                    'is_active' => true,
                ],
            );
        }
    }
}
