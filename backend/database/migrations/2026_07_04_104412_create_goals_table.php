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
    Schema::create('goals', function (Blueprint $table) {
        $table->id();

        // Relasi ke user
        $table->foreignId('user_id')->constrained()->cascadeOnDelete();

        // Data goal / target
        $table->string('title');
        $table->text('description')->nullable();

        // Target waktu
        $table->date('target_date')->nullable();

        // Status goal
        $table->enum('status', ['active', 'completed', 'failed'])
              ->default('active');

        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('goals');
    }
};
