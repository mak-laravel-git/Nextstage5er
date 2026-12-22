<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        // Demo accounts use a public password, so never create them in production.
        if (app()->isProduction()) {
            $this->command->warn('Production: demo users skipped. Use "php artisan app:make-admin {email}".');

            return;
        }

        foreach (['Admin' => User::factory()->admin(), 'User' => User::factory()] as $name => $factory) {
            $email = strtolower($name).'@example.com';

            if (! User::where('email', $email)->exists()) {
                $factory->create(['name' => $name, 'email' => $email]);
            }
        }
    }
}
