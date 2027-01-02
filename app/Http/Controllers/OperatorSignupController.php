<?php

namespace App\Http\Controllers;

use App\Models\Operator;
use App\Rules\UkPostcode;
use App\Services\Alerts;
use App\Services\JobInvites;
use App\Services\PostcodeLookup;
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

    public function store(Request $request, Alerts $alerts, JobInvites $invites): RedirectResponse
    {
        $data = $request->validate([
            'company_name' => ['required', 'string', 'max:150'],
            'contact_name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255', 'unique:operators,email'],
            'phone' => ['required', 'string', 'regex:/^\+?[0-9 ()-]{7,20}$/'],
            'fleet_size' => ['required', 'integer', 'min:1', 'max:2000'],
            'base_postcode' => ['required', 'string', 'max:10', new UkPostcode],
            'about' => ['nullable', 'string', 'max:2000'],
        ], ['email.unique' => 'This email has already been used to sign up.']);

        $data['base_postcode'] = PostcodeLookup::normalise($data['base_postcode']);

        $alerts->operatorSignedUp(Operator::create([...$data, ...$invites->position($data['base_postcode'])]));

        return to_route('operators.received');
    }
}
