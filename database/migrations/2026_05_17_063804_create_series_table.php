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
    Schema::create('series', function (Blueprint $table) {
        $table->id();
        // Relacionamento com o Exercício
        $table->foreignId('exercicio_id')->constrained()->onDelete('cascade');
        $table->decimal('peso', 5, 2)->nullable(); // Ex: 25.50
        $table->integer('repeticoes')->nullable(); // Ex: 12
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('series');
    }
};
