<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class RecallDemoSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['student', 'adviser', 'panel'] as $role) {
            User::firstOrCreate(
                ['email' => "$role@example.test"],
                [
                    'name' => ucfirst($role) . ' Demo',
                    'role' => $role,
                    'password' => 'RecallDemo123!'
                ]
            );
        }
    }
}