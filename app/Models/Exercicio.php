<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Exercicio extends Model
{
    use HasFactory;

    // Libera os campos para o Laravel salvar automaticamente
    protected $fillable = ['treino_id', 'nome'];

    public function treino()
    {
        return $this->belongsTo(Treino::class);
    }

    public function series()
    {
        return $this->hasMany(Serie::class);
    }
}