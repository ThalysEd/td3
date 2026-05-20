<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Serie extends Model
{
    use HasFactory;

    // Libera os campos de peso e repetições
    protected $fillable = ['exercicio_id', 'peso', 'repeticoes'];

    public function exercicio()
    {
        return $this->belongsTo(Exercicio::class);
    }
}