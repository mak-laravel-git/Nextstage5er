<?php

use App\Enums\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

test('make-admin creates the first admin', function () {
    $this->artisan('app:make-admin', ['email' => 'owner@example.test'])
        ->expectsQuestion('Name', 'Owner')
        ->expectsQuestion('Password (at least 12 characters in production)', 'a-long-test-password')
        ->assertSuccessful();

    expect(User::sole()->role)->toBe(Role::Admin)
        ->and(User::sole()->email_verified_at)->not->toBeNull();
});

test('make-admin refuses a missing password', function () {
    $this->artisan('app:make-admin', ['email' => 'owner@example.test'])
        ->expectsQuestion('Name', 'Owner')
        ->expectsQuestion('Password (at least 12 characters in production)', '')
        ->assertFailed();

    expect(User::count())->toBe(0);
});
