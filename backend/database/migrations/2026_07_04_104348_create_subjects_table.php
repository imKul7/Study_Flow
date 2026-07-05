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
    Schema::create('subjects', function (Blueprint $table) {
        $table->id();

        // relasi ke users
        $table->foreignId('user_id')->constrained()->cascadeOnDelete();

        // data mata kuliah
        $table->string('name');
        $table->string('code')->nullable(); // contoh: IF101
        $table->string('lecturer')->nullable();

        // UI purpose (biar dashboard keren)
        $table->string('color')->nullable(); // contoh: #4F46E5

        $table->timestamps();
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subjects');
    }
};
