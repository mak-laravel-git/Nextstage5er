<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Services\Seo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SeoController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('admin/settings/seo', [
            'pages' => array_map(fn (string $key, array $page) => [
                'key' => $key,
                'label' => $page['label'],
                'url' => Seo::url($page['route']),
                'title' => Setting::get("seo_{$key}_title") ?? '',
                'description' => Setting::get("seo_{$key}_description") ?? '',
                'default_title' => $page['title'],
                'default_description' => $page['description'],
            ], array_keys(Seo::PAGES), Seo::PAGES),
            'googleVerification' => Setting::get('google_verification') ?? '',
            'sitemapUrl' => Seo::url('sitemap'),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        // Google shows a whole meta tag to copy. Only the code inside it is needed.
        if (preg_match('/content=["\']([^"\']+)["\']/', $request->string('google_verification')->value(), $match)) {
            $request->merge(['google_verification' => $match[1]]);
        }

        $data = $request->validate([
            'pages' => ['required', 'array:'.implode(',', array_keys(Seo::PAGES))],
            'pages.*.title' => ['nullable', 'string', 'max:70'],
            'pages.*.description' => ['nullable', 'string', 'max:200'],
            'google_verification' => ['nullable', 'string', 'max:100', 'regex:/^[A-Za-z0-9_-]+$/'],
        ], [
            'google_verification.regex' => 'Please paste the code or the whole meta tag from Google.',
        ], [
            'pages.*.title' => 'meta title',
            'pages.*.description' => 'meta description',
        ]);

        $values = ['google_verification' => $data['google_verification'] ?? null];

        foreach ($data['pages'] as $key => $page) {
            $values["seo_{$key}_title"] = $page['title'] ?? null;
            $values["seo_{$key}_description"] = $page['description'] ?? null;
        }

        Setting::put($values);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'SEO settings saved.']);

        return to_route('admin.seo.edit');
    }
}
