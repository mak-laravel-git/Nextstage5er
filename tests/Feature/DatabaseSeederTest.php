<?php

use App\Enums\Role;
use App\Models\Operator;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

beforeEach(fn () => app()->detectEnvironment(fn () => 'production'));

test('seeding empties the database and creates the three accounts', function () {
    User::factory()->create(['email' => 'old@example.test']);
    Setting::create(['key' => 'whatsapp_number', 'value' => '+440000000000']);
    $migrations = DB::table('migrations')->count();

    expect(Artisan::call('db:seed', ['--force' => true]))->toBe(0);
    preg_match('/info@coachhirehub\.co\.uk created \(admin\)\. Password: (\S+)/', Artisan::output(), $owner);

    $users = User::all()->keyBy('email');

    expect($users->keys()->all())->toBe(['info@coachhirehub.co.uk', 'admin@dev.com', 'user@dev.com'])
        ->and($users['info@coachhirehub.co.uk']->role)->toBe(Role::Admin)
        ->and($users['admin@dev.com']->role)->toBe(Role::Admin)
        ->and($users['user@dev.com']->role)->toBe(Role::User)
        ->and(Hash::check($owner[1], $users['info@coachhirehub.co.uk']->password))->toBeTrue()
        ->and(Hash::check('admin@dev.com', $users['admin@dev.com']->password))->toBeTrue()
        ->and(Hash::check('user@dev.com', $users['user@dev.com']->password))->toBeTrue()
        ->and(DB::table('settings')->count())->toBe(0)
        ->and(DB::table('migrations')->count())->toBe($migrations);
});

test('seeding can be repeated', function () {
    $this->artisan('db:seed', ['--force' => true])->assertSuccessful()->run();
    $this->artisan('db:seed', ['--force' => true])->assertSuccessful()->run();

    expect(User::count())->toBe(3);
});

test('seeding asks before deleting customer data', function (string $answer, int $left) {
    Operator::create([
        'company_name' => 'Northway Coaches',
        'contact_name' => 'Alex Reed',
        'email' => 'alex@example.com',
        'phone' => '020 7946 0000',
        'fleet_size' => 6,
        'base_postcode' => 'B1 1AA',
    ]);

    $this->artisan('db:seed', ['--force' => true])
        ->expectsConfirmation('This permanently deletes 1 journeys and operators and everything else. Continue?', $answer)
        ->assertSuccessful()
        ->run();

    expect(Operator::count())->toBe($left);
})->with([['no', 1], ['yes', 0]]);

test('the seeded admin can log in', function () {
    $this->artisan('db:seed', ['--force' => true])->run();
    app()->detectEnvironment(fn () => 'testing');

    $this->post(route('login.store'), ['email' => 'admin@dev.com', 'password' => 'admin@dev.com']);

    $this->assertAuthenticated();
});
