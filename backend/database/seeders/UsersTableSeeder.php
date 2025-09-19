<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UsersTableSeeder extends Seeder
{
    public function run()
    {
        // الحصول على معرفات الأدوار
        $adminRoleId = DB::table('roles')->where('name', 'admin')->value('id');
        $managerRoleId = DB::table('roles')->where('name', 'manager')->value('id');
        $userRoleId = DB::table('roles')->where('name', 'user')->value('id');

        DB::table('users')->insert([
            [
                'name' => 'Administrateur',
                'email' => 'admin@example.com',
                'password' => Hash::make('adminpassword'),
                'role_id' => $adminRoleId,
                'created_at' => now(),
                'updated_at' => now()
            ],
            [
                'name' => 'Manager',
                'email' => 'manager@example.com',
                'password' => Hash::make('managerpassword'),
                'role_id' => $managerRoleId,
                'created_at' => now(),
                'updated_at' => now()
            ],
            [
                'name' => 'Utilisateur Test',
                'email' => 'user@example.com',
                'password' => Hash::make('userpassword'),
                'role_id' => $userRoleId,
                'created_at' => now(),
                'updated_at' => now()
            ],
        ]);
    }
}