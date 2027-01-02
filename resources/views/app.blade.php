<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="app-name" content="{{ config('app.name') }}">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Inline script to detect system dark mode preference and apply it immediately --}}
        <script>
            (function() {
                const appearance = '{{ $appearance ?? "system" }}';

                if (appearance === 'system') {
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            })();
        </script>

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }

            html.dark {
                background-color: oklch(0.145 0 0);
            }
        </style>

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        {{-- Search results and link previews. Not every crawler runs JavaScript, so this cannot live in the React pages alone. --}}
        @php($seo = $page['props']['seo'] ?? null)
        @if ($seo)
            <link rel="canonical" href="{{ $seo['canonical'] }}">
        @else
            <meta name="robots" content="noindex">
        @endif
        @if ($verification = \App\Models\Setting::get('google_verification'))
            <meta name="google-site-verification" content="{{ $verification }}">
        @endif
        @if (request()->routeIs('home'))
            <script type="application/ld+json">{!! json_encode(\App\Services\Seo::business(), JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
        @endif

        <meta property="og:type" content="website">
        <meta property="og:site_name" content="{{ config('app.name') }}">
        <meta property="og:title" content="{{ $seo['title'] ?? config('app.name') }}">
        <meta property="og:description" content="{{ $seo['description'] ?? 'Tell us your journey once and get quotes from local UK operators.' }}">
        <meta property="og:url" content="{{ $seo['canonical'] ?? url()->current() }}">
        <meta property="og:image" content="{{ asset('images/brand/share.jpg') }}">
        <meta property="og:image:width" content="1200">
        <meta property="og:image:height" content="630">
        <meta name="twitter:card" content="summary_large_image">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ $seo['title'] ?? config('app.name', 'Laravel') }}</title>
            @if ($seo)
                <meta name="description" content="{{ $seo['description'] }}" data-inertia="description">
            @endif
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />

        {{-- Plain WhatsApp link on every page. Without a number it opens the contact picker. --}}
        <a href="https://wa.me/{{ preg_replace('/\D+/', '', \App\Models\Setting::get('whatsapp_number', '')) }}"
           target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp"
           class="fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-full bg-[#25d366] px-4 py-3 text-sm font-semibold text-[#063b1c] shadow-lg">
            <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l1.7-4.9A8.5 8.5 0 1 1 8 19.3z"/></svg>
            <span class="whatsapp-text">WhatsApp</span>
        </a>
    </body>
</html>
