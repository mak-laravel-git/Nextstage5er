<?php

use App\Models\Setting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Routing\RouteCollection;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

test('landing page and both button targets load', function () {
    foreach (['home', 'landing', 'quotes.create', 'operators.join'] as $route) {
        $this->get(route($route))->assertOk();
    }
});

test('the whatsapp link uses the saved number on every page', function () {
    Setting::put(['whatsapp_number' => '+44 7700 900000']);

    $this->get(route('home'))->assertSee('https://wa.me/447700900000', false);
    $this->get(route('login'))->assertSee('https://wa.me/447700900000', false);
});

test('the advert page has a link preview without javascript', function () {
    $this->get(route('landing'))
        ->assertInertia(fn ($page) => $page->component('public/landing'))
        ->assertSee('<meta property="og:url" content="'.route('landing').'">', false)
        ->assertSee(asset('images/brand/share.jpg'), false);

    expect(public_path('images/brand/share.jpg'))->toBeFile();
});

test('the advert page can have its own address', function () {
    config(['app.url' => 'https://site.test', 'app.landing_host' => 'quotes.site.test']);
    Route::setRoutes(new RouteCollection);
    Route::middleware('web')->group(base_path('routes/web.php'));
    Route::getRoutes()->refreshNameLookups();

    $this->get('https://quotes.site.test/')->assertOk()
        ->assertInertia(fn ($page) => $page->component('public/landing'))
        ->assertSee('<link rel="canonical" href="https://quotes.site.test">', false);

    // The form, and any other address, opens on the main website.
    $this->get('https://quotes.site.test/get-quotes?from=ad')->assertRedirect('https://site.test/get-quotes?from=ad');
    $this->get('https://quotes.site.test/login')->assertRedirect('https://site.test/login');

    $this->get('https://site.test/')->assertInertia(fn ($page) => $page->component('welcome'));
    $this->get('https://site.test/get-quotes')->assertOk();
    $this->get('https://site.test/coach-hire')->assertRedirect('https://quotes.site.test');
    $this->get('https://site.test/sitemap.xml')->assertSee('<loc>https://quotes.site.test</loc>', false);
});
