<?php

namespace Database\Seeders;

use App\Enums\Role;
use App\Models\Journey;
use App\Models\Operator;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/**
 * Empties the whole database, then creates the accounts below from scratch.
 */
class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $records = Journey::count() + Operator::count();

        if ($records > 0 && ! $this->command->confirm("This permanently deletes {$records} journeys and operators and everything else. Continue?")) {
            $this->command->warn('Nothing was changed.');

            return;
        }

        $this->emptyDatabase();

        $this->createAccount(Role::Admin, 'Coach Hire Hub', 'info@coachhirehub.co.uk', Str::password(20, symbols: false));

        // Temporary test logins with a guessable password.
        // Remove both before real customers use the site.
        $this->createAccount(Role::Admin, 'Super Admin', 'admin@dev.com', 'admin@dev.com');
        $this->createAccount(Role::User, 'User', 'user@dev.com', 'user@dev.com');
    }

    private function emptyDatabase(): void
    {
        $tables = Schema::getTableListing(Schema::getCurrentSchemaName(), schemaQualified: false);

        Schema::withoutForeignKeyConstraints(function () use ($tables) {
            foreach (array_diff($tables, ['migrations']) as $table) {
                DB::table($table)->truncate();
            }
        });

        Cache::flush();
    }

    private function createAccount(Role $role, string $name, string $email, string $password): void
    {
        (new User(['name' => $name, 'email' => $email, 'password' => $password]))
            ->forceFill(['role' => $role, 'email_verified_at' => now()])
            ->save();

        $this->command->info("{$email} created ({$role->value}). Password: {$password}");
    }
}
