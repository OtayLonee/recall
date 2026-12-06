<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\RecallController;

require __DIR__.'/adviser-forms.php';

Route::get('/', fn () => view('recall-login'));

// Authentication
Route::post(
    '/recall/login',
    [RecallController::class, 'login']
)->middleware('throttle:10,1');

Route::post(
    '/recall/register',
    [RecallController::class, 'register']
)->middleware('throttle:5,1');

Route::post(
    '/recall/forgot-password',
    [RecallController::class, 'forgotPassword']
)->middleware('throttle:5,1');

Route::get(
    '/reset-password/{token}',
    fn (Request $request, string $token) => view('recall-login', [
        'resetToken' => $token,
        'resetEmail' => $request->query('email', '')
    ])
)->middleware('guest')->name('password.reset');

Route::post(
    '/recall/reset-password',
    [RecallController::class, 'resetPassword']
)->middleware('throttle:5,1');

// Protected dashboard routes
Route::middleware('auth')->group(function () {

    Route::get('/{portal}', function (string $portal) {

        abort_unless(
            auth()->user()->role === $portal,
            403
        );

        return view('recall-' . $portal);

    })->where(
        'portal',
        'student|adviser|panel'
    );

    // Logout
    Route::post(
        '/recall/logout',
        [RecallController::class, 'logout']
    );

    // Backend system actions
    Route::post(
        '/recall/action/{action}',
        [RecallController::class, 'action']
    )->middleware('throttle:120,1');

});

Route::get(
    '/login',
    fn () => redirect('/')
)->name('login');
