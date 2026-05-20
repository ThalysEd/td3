<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\TreinoController;

// Rotas Livres (Qualquer um pode acessar para tentar logar)
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Rotas Protegidas (Só acessa se enviar o Token do aplicativo)
Route::middleware('auth:sanctum')->group(function () {
    
    Route::get('/treinos', [TreinoController::class, 'index']);
    Route::post('/treinos', [TreinoController::class, 'store']);
    Route::get('/treinos/{id}', [TreinoController::class, 'show']);
    Route::delete('/treinos/{id}', [TreinoController::class, 'destroy']);
    
});