<?php

namespace App\Http\Controllers;

use App\Models\Operator;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OperatorSignupController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('public/operator-form');
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'company_name' => ['required', 'string', 'max:150'],
            'contact_name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255', 'unique:operators,email'],
            'phone' => ['required', 'string', 'regex:/^\+?[0-9 ()-]{7,20}$/'],
            'fleet_size' => ['required', 'integer', 'min:1', 'max:2000'],
            'about' => ['nullable', 'string', 'max:2000'],
        ], ['email.unique' => 'This email has already been used to sign up.']);

        Operator::create($data);

        return to_route('operators.received');
    }
}
