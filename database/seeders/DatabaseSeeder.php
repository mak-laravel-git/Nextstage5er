<?php

namespace Database\Seeders;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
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
     * On a server without a configured password, a random one is made and printed.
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

        $password = $account['password'];
        $generated = ! $password && $this->isServer();

        if ($generated) {
            // No symbols: the terminal could swallow some of them.
            $password = Str::password(20, symbols: false);
        } elseif ($this->isServer()) {
            Validator::make($account, [
                'password' => [Password::min(12)->mixedCase()->numbers()->symbols()],
            ])->validate();
        }

        (new User([
            'name' => $account['name'],
            'email' => $email,
            'password' => $password ?: 'password',
        ]))->forceFill(['role' => $role, 'email_verified_at' => now()])->save();

        $this->command->info("{$email} created ({$role->value}).");

        // Shown once in the terminal and stored only as a hash.
        if ($generated) {
            $this->command->line("  Password: {$password}");
        }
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
