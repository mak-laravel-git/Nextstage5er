<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

test('guests are redirected to the login page', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
    $this->get(route('admin.dashboard'))->assertRedirect(route('login'));
});

test('each role is sent to its own dashboard', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->get(route('dashboard'))->assertRedirect(route('admin.dashboard'));

    $this->actingAs(User::factory()->create())
        ->get(route('dashboard'))->assertRedirect(route('user.dashboard'));
});

test('each role can open only its own area', function () {
    $this->actingAs(User::factory()->create());
    $this->get(route('user.dashboard'))->assertOk();
    $this->get(route('admin.dashboard'))->assertForbidden();
    $this->get(route('admin.users.index'))->assertForbidden();
    $this->get(route('admin.settings.edit'))->assertForbidden();

    $this->actingAs(User::factory()->admin()->create());
    $this->get(route('admin.dashboard'))->assertOk();
    $this->get(route('user.dashboard'))->assertForbidden();
});
