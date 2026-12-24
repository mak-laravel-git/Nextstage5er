<?php

namespace Database\Seeders;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $this->createAccount(Role::Admin, config('app.seed_accounts.owner'));
        $this->createAccount(Role::Admin, config('app.seed_accounts.admin'));
        $this->createAccount(Role::User, config('app.seed_accounts.user'));
    }

    /**
     * An existing account is left alone, so seeding again never resets a password.
     *
     * @param  array{name: string, email: string, password: string|null}  $account
     */
    private function createAccount(Role $role, array $account): void
    {
        $email = $account['email'];

        if (User::where('email', $email)->exists()) {
            $this->command->info("{$email} already exists. Nothing changed.");

            return;
        }

        if ($this->isServer()) {
            if (! $account['password']) {
                $this->command->warn("{$email} skipped: set its password in the environment first.");

                return;
            }

            Validator::make($account, [
                'email' => ['required', 'email', 'max:255'],
                'password' => [Password::min(12)->mixedCase()->numbers()->symbols()],
            ])->validate();
        }

        (new User([
            'name' => $account['name'],
            'email' => $email,
            'password' => $account['password'] ?: 'password',
        ]))->forceFill(['role' => $role, 'email_verified_at' => now()])->save();

        $this->command->info("{$email} created ({$role->value}).");
    }

    /**
     * fake() is a development package, so it is missing from the live image
     * even when APP_ENV is set wrongly there.
     */
    private function isServer(): bool
    {
        return app()->isProduction() || ! function_exists('fake');
    }
}
