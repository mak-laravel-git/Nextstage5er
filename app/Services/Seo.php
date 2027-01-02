<?php

namespace App\Services;

use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

/**
 * Search engine texts of the public pages. The admin can replace each title and
 * description; an empty one falls back to the text below. Every page that is not
 * in this list is kept out of search engines.
 */
class Seo
{
    /** Page key => route, name in the admin area, standard title and description. */
    public const PAGES = [
        'home' => [
            'route' => 'home',
            'label' => 'Home page',
            'title' => 'Compare coach and minibus quotes',
            'description' => 'Compare coach and minibus hire quotes from local UK operators in one place. Tell us your journey once and choose the quote that suits you.',
        ],
        'coach_hire' => [
            'route' => 'landing',
            'label' => 'Advert page',
            'title' => 'Coach and minibus hire in the UK',
            'description' => 'Need a coach or minibus with a driver? Tell us your journey once and get quotes from local UK operators.',
        ],
        'get_quotes' => [
            'route' => 'quotes.create',
            'label' => 'Quote form',
            'title' => 'Get coach and minibus hire quotes',
            'description' => 'Enter your pick-up, destination, date and number of passengers to get coach and minibus hire quotes from local UK operators.',
        ],
        'join_as_operator' => [
            'route' => 'operators.join',
            'label' => 'Operator sign-up',
            'title' => 'Join as a coach or minibus operator',
            'description' => 'Run coaches or minibuses in the UK? Join Coach Hire Hub to receive journey requests near you and send your quotes.',
        ],
        'terms' => [
            'route' => 'terms',
            'label' => 'Terms and conditions',
            'title' => 'Terms and conditions',
            'description' => 'The terms for customers and operators who use Coach Hire Hub to request and send coach and minibus hire quotes.',
        ],
        'privacy' => [
            'route' => 'privacy',
            'label' => 'Privacy',
            'title' => 'Privacy',
            'description' => 'How Coach Hire Hub collects, uses and protects the personal details of customers and operators.',
        ],
    ];

    /** @return array{title: string, description: string, canonical: string}|null */
    public static function forRequest(Request $request): ?array
    {
        foreach (self::PAGES as $key => $page) {
            if ($request->routeIs($page['route'])) {
                return [
                    'title' => self::withSiteName(Setting::get("seo_{$key}_title") ?? $page['title']),
                    'description' => Setting::get("seo_{$key}_description") ?? $page['description'],
                    'canonical' => self::url($page['route']),
                ];
            }
        }

        return null;
    }

    /** @return list<string> */
    public static function urls(): array
    {
        return array_values(array_map(fn (array $page) => self::url($page['route']), self::PAGES));
    }

    /** The site also answers on www, so search engines are always given the address without it. */
    public static function url(string $route): string
    {
        return (string) preg_replace('~^(https?://)www\.~i', '$1', route($route));
    }

    /**
     * Tells search engines which business the website belongs to.
     *
     * @return array<string, mixed>
     */
    public static function business(): array
    {
        $home = self::url('home');
        $logo = Setting::get('logo_path');
        $phone = preg_replace('/\D+/', '', Setting::get('whatsapp_number') ?? '');

        return [
            '@context' => 'https://schema.org',
            '@graph' => [
                array_filter([
                    '@type' => 'Organization',
                    '@id' => "{$home}#organization",
                    'name' => config('app.name'),
                    'url' => $home,
                    'logo' => $logo ? url(Storage::disk('public')->url($logo)) : asset('images/brand/logo-full.png'),
                    'description' => self::PAGES['home']['description'],
                    'email' => Setting::get('support_email'),
                    'telephone' => $phone ? "+{$phone}" : null,
                    'areaServed' => ['@type' => 'Country', 'name' => 'United Kingdom'],
                ]),
                [
                    '@type' => 'WebSite',
                    '@id' => "{$home}#website",
                    'name' => config('app.name'),
                    'url' => $home,
                    'inLanguage' => 'en-GB',
                    'publisher' => ['@id' => "{$home}#organization"],
                ],
            ],
        ];
    }

    /** app.tsx follows the same rule for the title in the browser. */
    private static function withSiteName(string $title): string
    {
        $name = (string) config('app.name');

        return str_contains($title, $name) ? $title : "{$title} - {$name}";
    }
}
