<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\AdminController;

// Routes d'authentification
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');

// Routes des tâches
Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/tasks', [TaskController::class, 'index']);
    Route::post('/tasks', [TaskController::class, 'store'])->middleware('manager');
    Route::put('/tasks/{id}', [TaskController::class, 'update'])->middleware('manager');
    Route::delete('/tasks/{id}', [TaskController::class, 'destroy'])->middleware('admin');
});

// Routes administrateur
Route::middleware(['auth:sanctum', 'admin'])->group(function () {
    Route::get('/admin/users', [AdminController::class, 'getUsers']);
    Route::delete('/admin/users/{id}', [AdminController::class, 'deleteUser']);
    Route::post('/admin/users', [AdminController::class, 'addUser']);
});

// Routes utilisateur
Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/user/profile', [AuthController::class, 'profile']);
});