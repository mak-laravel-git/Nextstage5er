<?php

use App\Models\Setting;
use Illuminate\Foundation\Testing\RefreshDatabase;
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
