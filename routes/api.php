<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\TreinoController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Rota padrão do Laravel para checar os dados do usuário logado
Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// ==========================================
// ROTAS PÚBLICAS (Acesso livre)
// ==========================================
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);


// ==========================================
// ROTAS PROTEGIDAS (Exigem o Token de acesso)
// ==========================================
Route::middleware('auth:sanctum')->group(function () {
    
    // Rotas de Treino isoladas por usuário
    Route::get('/treinos', [TreinoController::class, 'index']);
    Route::post('/treinos', [TreinoController::class, 'store']);
    
    Route::delete('/treinos/{id}', [TreinoController::class, 'destroy']);
    
});
