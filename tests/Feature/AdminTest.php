<?php

use App\Enums\Role;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

beforeEach(fn () => $this->admin = User::factory()->admin()->create());

test('admin can search, promote and delete users', function () {
    $user = User::factory()->create(['name' => 'Findable Person']);

    $this->actingAs($this->admin)
        ->get(route('admin.users.index', ['search' => 'findable']))
        ->assertInertia(fn ($page) => $page->component('admin/users/index')->has('users.data', 1));

    $this->patch(route('admin.users.update', $user), ['role' => 'admin']);
    expect($user->refresh()->role)->toBe(Role::Admin);

    $this->delete(route('admin.users.destroy', $user));
    expect(User::find($user->id))->toBeNull();
});

test('admin cannot demote or delete themselves', function () {
    $this->actingAs($this->admin);

    $this->patch(route('admin.users.update', $this->admin), ['role' => 'user'])->assertForbidden();
    $this->delete(route('admin.users.destroy', $this->admin))->assertForbidden();
    $this->delete(route('profile.destroy'), ['password' => 'password']);

    expect($this->admin->refresh()->isAdmin())->toBeTrue();
});

test('nobody can give themselves a role through forms', function () {
    Setting::put(['allow_registration' => '1']);

    $this->post(route('register.store'), [
        'name' => 'Sneaky',
        'email' => 'sneaky@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'role' => 'admin',
    ]);

    expect(User::where('email', 'sneaky@example.com')->first()->role)->toBe(Role::User);
});

test('admin can save application settings with a logo', function () {
    Storage::fake('public');

    $this->actingAs($this->admin)->post(route('admin.settings.update'), [
        'app_name' => 'My Product',
        'support_email' => 'help@example.com',
        'logo' => UploadedFile::fake()->image('logo.png'),
    ])->assertRedirect(route('admin.settings.edit'));

    expect(Setting::get('app_name'))->toBe('My Product')
        ->and(Setting::allowsRegistration())->toBeFalse();
    Storage::disk('public')->assertExists(Setting::get('logo_path'));
});

test('registration can be closed', function () {
    Setting::put(['allow_registration' => '0']);

    $this->get(route('register'))->assertForbidden();
    $this->post(route('register.store'), [
        'name' => 'Late',
        'email' => 'late@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertForbidden();
});

test('dashboards receive their sign-up and security figures', function () {
    $this->actingAs($this->admin)
        ->get(route('admin.dashboard'))
        ->assertInertia(fn ($page) => $page->has('signups', 14)->where('signups.13.total', 1)->where('stats.newLastWeek', 0));

    $this->actingAs(User::factory()->create())
        ->get(route('user.dashboard'))
        ->assertInertia(fn ($page) => $page->where('security.emailVerified', true)->where('security.twoFactor', false)->where('security.passkeys', 0));
});

test('users can be filtered by role', function () {
    User::factory()->count(2)->create();

    $this->actingAs($this->admin)
        ->get(route('admin.users.index', ['role' => 'admin']))
        ->assertInertia(fn ($page) => $page->has('users.data', 1)->where('role', 'admin')->where('counts.all', 3));
});
