<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Treino;
use App\Models\Exercicio;
use App\Models\Serie;
use Carbon\Carbon;

class TreinoController extends Controller
{
    // RETORNA APENAS OS TREINOS DO USUÁRIO LOGADO
    public function index(Request $request)
    {
        // O segredo está no "where('user_id', $request->user()->id)"
        $treinos = Treino::where('user_id', $request->user()->id)
            ->with(['exercicios.series'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($treinos);
    }

    // SALVA O TREINO AMARRADO AO USUÁRIO LOGADO
    public function store(Request $request)
    {
        // Cria o treino forçando o ID do dono do Token
        $treino = Treino::create([
            'user_id' => $request->user()->id, // <-- Amarra o treino ao usuário
            'nome' => $request->nome,
            'data_realizacao' => Carbon::createFromFormat('d/m/Y', $request->data)->format('Y-m-d'),
        ]);

        // Salva os exercícios
        foreach ($request->exercicios as $ex) {
            $exercicio = Exercicio::create([
                'treino_id' => $treino->id,
                'nome' => $ex['nome'],
            ]);

            // Salva as séries
            if (isset($ex['series'])) {
                foreach ($ex['series'] as $sr) {
                    Serie::create([
                        'exercicio_id' => $exercicio->id,
                        'peso' => isset($sr['peso']) && $sr['peso'] !== '' ? (float) $sr['peso'] : 0,
                        'repeticoes' => isset($sr['reps']) && $sr['reps'] !== '' ? (int) $sr['reps'] : 0,
                    ]);
                }
            }
        }
    
        return response()->json(['mensagem' => 'Treino registrado com sucesso!'], 201);
    }

    // DELETA UM TREINO ESPECÍFICO DO USUÁRIO LOGADO
    public function destroy(Request $request, $id)
    {
        // Busca o treino garantindo que ele pertence ao dono do token
        $treino = Treino::where('id', $id)->where('user_id', $request->user()->id)->first();

        if (!$treino) {
            return response()->json(['mensagem' => 'Treino não encontrado ou acesso negado'], 404);
        }

        $treino->delete();

        return response()->json(['mensagem' => 'Treino excluído com sucesso!']);
    }
}