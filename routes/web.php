<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\JourneyController;
use App\Http\Controllers\OperatorSignupController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

// Standalone page for Facebook and other adverts.
Route::inertia('coach-hire', 'public/landing')->name('landing');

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

Route::get('dashboard', DashboardController::class)
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

require __DIR__.'/admin.php';
require __DIR__.'/user.php';
require __DIR__.'/settings.php';
