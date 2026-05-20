<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
{
    Schema::create('treinos', function (Blueprint $table) {
        $table->id();
        // Relacionamento com o usuário que fez o treino
        $table->foreignId('user_id')->constrained()->onDelete('cascade'); 
        $table->string('nome'); // Ex: "Treino A - Peito"
        $table->date('data_realizacao');
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('treinos');
    }
};
