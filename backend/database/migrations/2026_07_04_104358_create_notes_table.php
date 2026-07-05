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
    Schema::create('notes', function (Blueprint $table) {
        $table->id();

        // Relasi ke user
        $table->foreignId('user_id')->constrained()->cascadeOnDelete();

        // Relasi ke mata kuliah
        $table->foreignId('subject_id')->nullable()->constrained()->nullOnDelete();

        // Data catatan
        $table->string('title');
        $table->longText('content');

        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notes');
    }
};
