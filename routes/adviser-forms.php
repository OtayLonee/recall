<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AdviserFormController;

Route::middleware('auth')->group(function () {

    Route::get(
        '/adviser-forms',
        [AdviserFormController::class, 'index']
    )->name('adviser-forms.index');

    Route::post(
        '/adviser-forms',
        [AdviserFormController::class, 'store']
    )
    ->middleware('throttle:10,1')
    ->name('adviser-forms.store');

    Route::post(
        '/adviser-forms/{id}/attach',
        [AdviserFormController::class, 'attach']
    )
    ->whereNumber('id')
    ->middleware('throttle:10,1')
    ->name('adviser-forms.attach');

    Route::get(
        '/adviser-forms/{id}/download/{version}',
        [AdviserFormController::class, 'download']
    )
    ->whereNumber('id')
    ->name('adviser-forms.download');

    Route::get(
        '/adviser-forms/{id}/review',
        [AdviserFormController::class, 'review']
    )
    ->whereNumber('id')
    ->name('adviser-forms.review');

    Route::post(
        '/adviser-forms/{id}/sign',
        [AdviserFormController::class, 'sign']
    )
    ->whereNumber('id')
    ->middleware('throttle:10,1')
    ->name('adviser-forms.sign');

    Route::post(
        '/adviser-forms/{id}/decline',
        [AdviserFormController::class, 'decline']
    )
    ->whereNumber('id')
    ->name('adviser-forms.decline');

    // Prevent bypassing the new PDF signing workflow.

    Route::post('/recall/action/request-adviser', function () {

        return response()->json([
            'message' => 'Use the Adviser Request Forms page to attach a PDF.'
        ], 409);

    });

    Route::post('/recall/action/respond-request', function () {

        return response()->json([
            'message' => 'Use the Adviser Request Forms page to review or sign the PDF.'
        ], 409);

    });

});
