<?php

namespace App\Http\Controllers\Admin;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();

        $role = Role::tryFrom($request->string('role')->toString());

        return Inertia::render('admin/users/index', [
            'users' => User::query()
                ->when($search !== '', fn ($query) => $query->where(
                    fn ($query) => $query->whereLike('name', "%{$search}%")->orWhereLike('email', "%{$search}%")
                ))
                ->when($role, fn ($query) => $query->where('role', $role))
                ->latest()
                ->latest('id')
                ->paginate(10, ['id', 'name', 'email', 'role', 'email_verified_at', 'created_at'])
                ->withQueryString(),
            'search' => $search,
            'role' => $role?->value,
            'counts' => [
                'all' => User::count(),
                'admin' => User::where('role', Role::Admin)->count(),
                'user' => User::where('role', Role::User)->count(),
            ],
            'roles' => array_column(Role::cases(), 'value'),
        ]);
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        // Blocking self-changes also guarantees that one admin always remains.
        abort_if($user->is($request->user()), 403, 'You cannot change your own role.');

        $data = $request->validate(['role' => ['required', Rule::enum(Role::class)]]);

        $user->forceFill($data)->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Role updated.')]);

        return back();
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        abort_if($user->is($request->user()), 403, 'You cannot delete your own account here.');

        $user->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('User deleted.')]);

        return back();
    }
}
