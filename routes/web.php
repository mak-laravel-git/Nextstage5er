<?php

use App\Http\Controllers\BookingController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\JourneyController;
use App\Http\Controllers\OperatorDocumentController;
use App\Http\Controllers\OperatorSignupController;
use App\Http\Controllers\SearchEngineController;
use App\Models\Setting;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Standalone page for Facebook and other adverts, on its own address when there is one.
// It has to come before the home page, which answers on every address.
if (filled($landingHost = config('app.landing_host'))) {
    Route::domain($landingHost)->group(fn () => Route::inertia('/', 'public/landing')->name('landing'));
    Route::get('coach-hire', fn () => to_route('landing'));
} else {
    Route::inertia('coach-hire', 'public/landing')->name('landing');
}

Route::inertia('/', 'welcome')->name('home');

foreach (['terms', 'privacy'] as $page) {
    Route::get($page, fn () => Inertia::render("public/{$page}", [
        'email' => Setting::get('support_email') ?? config('mail.admin_address'),
    ]))->name($page);
}

Route::get('sitemap.xml', [SearchEngineController::class, 'sitemap'])->name('sitemap');
Route::get('robots.txt', [SearchEngineController::class, 'robots'])->name('robots');

Route::controller(JourneyController::class)->group(function () {
    Route::get('get-quotes', 'create')->name('quotes.create');
    Route::post('get-quotes/check', 'check')->middleware('throttle:60,1')->name('quotes.check');
    Route::post('get-quotes', 'store')->middleware('throttle:10,1')->name('quotes.store');
    Route::get('postcode-check', 'postcode')->middleware('throttle:60,1')->name('postcode.check');
});
Route::inertia('get-quotes/received', 'public/received', ['type' => 'journey'])->name('quotes.received');

Route::controller(OperatorSignupController::class)->group(function () {
    Route::get('join-as-operator', 'create')->name('operators.join');
    Route::post('join-as-operator', 'store')->middleware('throttle:10,1')->name('operators.store');
});
Route::inertia('join-as-operator/received', 'public/received', ['type' => 'operator'])->name('operators.received');

// Opened from the links in emails and text messages, without a login.
Route::middleware('throttle:60,1')->group(function () {
    Route::controller(OperatorDocumentController::class)->prefix('operator-documents/{operator:token}')->group(function () {
        Route::get('/', 'show')->name('operators.documents');
        Route::post('send', 'send')->name('operators.documents.send');
        Route::post('{type}', 'store')->name('operators.documents.store');
    });

    Route::controller(BookingController::class)->group(function () {
        Route::get('bookings/{journey:token}', 'show')->name('bookings.show');
        Route::post('bookings/{journey:token}/accept/{quote:id}', 'accept')->name('bookings.accept')->scopeBindings();
        Route::get('jobs/{quote:token}', 'job')->name('jobs.show');
        Route::post('jobs/{quote:token}/quote', 'quote')->name('jobs.quote');
        Route::post('jobs/{quote:token}/confirm', 'confirm')->name('jobs.confirm');
    });
});

Route::get('dashboard', DashboardController::class)
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

require __DIR__.'/admin.php';
require __DIR__.'/user.php';
require __DIR__.'/settings.php';
