<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\UserController;
use App\Http\Controllers\VacancyController;
use App\Http\Controllers\ApplicationController;
use App\Http\Controllers\IndexController;
use App\Http\Controllers\DashboardController;

// Route::get('/', function () {
//     return Inertia::render('Welcome', [
//         'canLogin' => Route::has('login'),
//         'canRegister' => Route::has('register'),
//         'laravelVersion' => Application::VERSION,
//         'phpVersion' => PHP_VERSION,
//     ]);
// });

Route::get('/', [IndexController::class, 'welcome'])->name('welcome');

//application
Route::get('/application', [ApplicationController::class, 'applicationIndex'])->name('application');
Route::post('/application', [ApplicationController::class, 'saveApplication'])->name('application.save');
Route::get('/vacancy/{id}/ads', [VacancyController::class, 'showAdsPdf'])->name('vacancy.ads');

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    //dashboard
    Route::get('/dashboard', [DashboardController::class, 'dashboard'])->name('dashboard');
    Route::get('/application-received/{id}', [DashboardController::class, 'viewApplicantList'])->name('viewApplicantList');
    Route::post('/application-received/{id}/ai-summary', [DashboardController::class, 'summariseApplicants'])->name('vacancy.aiSummary');

    //user
    Route::get('/user', [UserController::class, 'userIndex'])->name('user');
    Route::post('/user/delete', [UserController::class, 'deleteUser'])->name('user.delete');

    //vacancy
    Route::get('/vacancy', [VacancyController::class, 'vacancyIndex'])->name('vacancy');
    Route::post('/vacancy', [VacancyController::class, 'saveVacancy'])->name('vacancy.save');
    Route::post('/vacancy/delete', [VacancyController::class, 'deleteVacancy'])->name('vacancy.delete');
    Route::post('/vacancy/{id}/update', [VacancyController::class, 'updateVacancy'])->name('vacancy.update');
    Route::get('/vacancy/{id}/applicants', [VacancyController::class, 'applicantList'])->name('vacancy.applicantList');
    Route::get('/vacancy/{id}/applicants/pdf', [VacancyController::class, 'applicantListPdf'])->name('vacancy.applicantListPdf');

    //applicationReceiver
    Route::redirect('/application-received', '/vacancy')->name('applicationReceived');
    Route::get('/application-received/view/{id}', [ApplicationController::class, 'viewApplicationReceived'])->name('viewApplicationReceived');
    Route::post('/application-received/delete', [ApplicationController::class, 'deleteApplication'])->name('application.delete');
    Route::post('/application-received/{id}/comments', [ApplicationController::class, 'addComment'])->name('application.comment.add');
    Route::delete('/application-received/{id}/comments/{commentId}', [ApplicationController::class, 'deleteComment'])->name('application.comment.delete');
    Route::post('/application-received/{id}/ai-review', [ApplicationController::class, 'aiReview'])->name('application.aiReview');
    Route::get('/application-received/resume/{id}', [ApplicationController::class, 'applicationAttachment'])->name('application.resume');
    
    //download
    Route::get('/application-received/download/{id}', [ApplicationController::class, 'downloadApplicationAttacthment'])->name('application.downloadAttachment');
    

    //about us
    Route::get('/about-us', [DashboardController::class, 'aboutUs'])->name('about.us');
    //pdf
    Route::get('/testpdf', [ApplicationController::class, 'testpdf'])->name('testpdf');
    Route::get('/application-received/print/{id}', [ApplicationController::class, 'applicationPdf'])->name('applicationPdf');
    Route::get('/application-received/printtest', [ApplicationController::class, 'applicationPdftest'])->name('applicationPdftest');

    //profile
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    
});

require __DIR__.'/auth.php';
