<?php

use App\Http\Controllers\Admin\ApplicationSettingsController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\JourneyController;
use App\Http\Controllers\Admin\OperatorController;
use App\Http\Controllers\Admin\QuoteController;
use App\Http\Controllers\Admin\SeoController;
use App\Http\Controllers\Admin\UserController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('dashboard', DashboardController::class)->name('dashboard');

        Route::get('users', [UserController::class, 'index'])->name('users.index');
        Route::patch('users/{user}', [UserController::class, 'update'])->name('users.update');
        Route::delete('users/{user}', [UserController::class, 'destroy'])->name('users.destroy');

        Route::resource('operators', OperatorController::class)->only(['index', 'edit', 'update', 'destroy']);
        Route::post('operators/{operator}/approve', [OperatorController::class, 'approve'])->name('operators.approve');
        Route::post('operators/{operator}/reject', [OperatorController::class, 'reject'])->name('operators.reject');

        Route::post('operators/{operator}/documents/request', [OperatorController::class, 'requestDocuments'])->name('operators.documents.request');
        Route::get('operators/{operator}/documents/{type}', [OperatorController::class, 'document'])->name('operators.documents.show');

        Route::resource('journeys', JourneyController::class)->only(['index', 'edit', 'update', 'destroy']);
        Route::resource('journeys.quotes', QuoteController::class)->only(['store', 'destroy'])->shallow();

        Route::get('settings', [ApplicationSettingsController::class, 'edit'])->name('settings.edit');
        Route::post('settings', [ApplicationSettingsController::class, 'update'])->name('settings.update');

        Route::get('seo', [SeoController::class, 'edit'])->name('seo.edit');
        Route::post('seo', [SeoController::class, 'update'])->name('seo.update');
    });
