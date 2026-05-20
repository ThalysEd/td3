<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Treino extends Model
{
    use HasFactory;

    // Adicionamos o 'user_id' aqui para o Laravel não bloquear a inserção
    protected $fillable = ['user_id', 'nome', 'data_realizacao'];

    public function exercicios()
    {
        return $this->hasMany(Exercicio::class);
    }

    // Opcional: Para podermos puxar os dados do dono do treino se precisarmos no futuro
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}