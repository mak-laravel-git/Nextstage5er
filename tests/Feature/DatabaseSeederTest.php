<?php

use App\Enums\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

function seedOnServer(?string $admin, ?string $user): void
{
    app()->detectEnvironment(fn () => 'production');
    config([
        'app.seed_accounts.owner.password' => $admin,
        'app.seed_accounts.admin.password' => $admin,
        'app.seed_accounts.user.password' => $user,
    ]);

    test()->artisan('db:seed', ['--force' => true])->run();
}

test('seeding on a server creates both admins and the user', function () {
    seedOnServer('Admin-Test-123', 'Member-Test-123');

    $owner = User::where('email', 'info@coachhirehub.co.uk')->sole();
    $admin = User::where('email', 'admin@dev.com')->sole();
    $user = User::where('email', 'user@dev.com')->sole();

    expect($owner->role)->toBe(Role::Admin)
        ->and($admin->role)->toBe(Role::Admin)
        ->and($user->role)->toBe(Role::User)
        ->and($admin->email_verified_at)->not->toBeNull()
        ->and(Hash::check('Admin-Test-123', $admin->password))->toBeTrue()
        ->and(Hash::check('Member-Test-123', $user->password))->toBeTrue();
});

test('seeding again never resets a password', function () {
    seedOnServer('Admin-Test-123', null);
    seedOnServer('Changed-Test-456', null);

    expect(Hash::check('Admin-Test-123', User::where('email', 'admin@dev.com')->sole()->password))->toBeTrue();
});

test('a server without configured passwords prints a random one for each account', function () {
    app()->detectEnvironment(fn () => 'production');
    config(['app.seed_accounts.owner.password' => null, 'app.seed_accounts.admin.password' => null, 'app.seed_accounts.user.password' => null]);

    expect(Artisan::call('db:seed', ['--force' => true]))->toBe(0);
    preg_match_all('/Password: (\\S+)/', Artisan::output(), $printed);

    expect($printed[1])->toHaveCount(3)
        ->and(array_unique($printed[1]))->toHaveCount(3);

    foreach (['info@coachhirehub.co.uk', 'admin@dev.com', 'user@dev.com'] as $i => $email) {
        expect(strlen($printed[1][$i]))->toBe(20)
            ->and(Hash::check($printed[1][$i], User::where('email', $email)->sole()->password))->toBeTrue();
    }
});

test('a weak password is refused on a server', function () {
    expect(fn () => seedOnServer('password', null))->toThrow(ValidationException::class);
    expect(User::count())->toBe(0);
});

test('local seeding works without any setup', function () {
    $this->artisan('db:seed')->assertSuccessful();

    expect(User::pluck('email')->sort()->values()->all())->toBe(['admin@dev.com', 'info@coachhirehub.co.uk', 'user@dev.com']);
});
