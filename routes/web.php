<?php

use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\CaseExtraChargeController;
use App\Http\Controllers\CaseToothTreatmentController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DentalCaseController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\PaymentRefundController;
use App\Http\Controllers\Teams\TeamInvitationController;
use App\Http\Controllers\TreatmentTypeController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {

    Route::get('/dashboard', DashboardController::class)
        ->name('dashboard');

    Route::resource('patients', PatientController::class)
        ->except(['create', 'show', 'edit']);

    Route::resource('treatment-types', TreatmentTypeController::class)
        ->except(['create', 'show', 'edit']);

    Route::resource('dental-cases', DentalCaseController::class)
        ->except(['create', 'show', 'edit']);

    Route::resource('case-tooth-treatments', CaseToothTreatmentController::class)
        ->except(['create', 'show', 'edit']);

    Route::resource('case-extra-charges', CaseExtraChargeController::class)
        ->except(['create', 'show', 'edit']);

    Route::resource('payments', PaymentController::class)
        ->only(['index', 'store']);

    Route::post('payments/{payment}/refunds', [PaymentRefundController::class, 'store'])
        ->name('payments.refunds.store');

    Route::post('payments/{payment}/void', [PaymentController::class, 'void']
    )->name('payments.void');

    Route::resource('appointments', AppointmentController::class)
        ->except(['create', 'show', 'edit']);

});




Route::middleware(['auth'])->group(function () {
    Route::post('invitations/{invitation}/accept', [TeamInvitationController::class, 'accept'])->name('invitations.accept');
    Route::delete('invitations/{invitation}', [TeamInvitationController::class, 'decline'])->name('invitations.decline');
});

require __DIR__ . '/settings.php';
