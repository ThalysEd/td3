<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $request->validate([
            'nome' => 'required|string|max:255',
            'email' => 'required|string|email|unique:users,email',
            'senha' => 'required|string|min:6',
        ]);

        // Mapeia o 'nome' e 'senha' do React Native para 'name' e 'password' do Laravel
        $user = User::create([
            'name' => $request->nome,
            'email' => $request->email,
            'password' => Hash::make($request->senha),
        ]);

        // Gera o token de segurança
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'mensagem' => 'Usuário criado com sucesso',
            'user' => $user,
            'token' => $token
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|string|email',
            'senha' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        // Verifica se o usuário existe e se a senha bate
        if (!$user || !Hash::check($request->senha, $user->password)) {
            return response()->json([
                'mensagem' => 'Credenciais incorretas'
            ], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'mensagem' => 'Login realizado com sucesso',
            'user' => $user,
            'token' => $token
        ]);
    }
}