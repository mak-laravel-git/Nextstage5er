<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ApplicationSettingsController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('admin/settings/application', [
            'settings' => [
                'app_name' => config('app.name'),
                'support_email' => Setting::get('support_email'),
                'allow_registration' => Setting::allowsRegistration(),
                'whatsapp_number' => Setting::get('whatsapp_number'),
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'app_name' => ['required', 'string', 'max:60'],
            'support_email' => ['nullable', 'email', 'max:255'],
            'allow_registration' => ['nullable', 'boolean'],
            'whatsapp_number' => ['nullable', 'string', 'regex:/^\+?[0-9 ]{8,20}$/'],
            // SVG is left out on purpose: it can carry scripts.
            'logo' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:1024'],
        ]);

        $values = [
            'app_name' => $data['app_name'],
            'support_email' => $data['support_email'] ?? null,
            'whatsapp_number' => $data['whatsapp_number'] ?? null,
            'allow_registration' => $request->boolean('allow_registration') ? '1' : '0',
        ];

        if ($logo = $request->file('logo')) {
            if ($old = Setting::get('logo_path')) {
                Storage::disk('public')->delete($old);
            }

            $values['logo_path'] = $logo->store('branding', 'public') ?: null;
        }

        Setting::put($values);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Application settings saved.')]);

        return to_route('admin.settings.edit');
    }
}
