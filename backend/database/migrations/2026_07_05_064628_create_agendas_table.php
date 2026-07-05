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
        Schema::create('agendas', function (Blueprint $table) {
            $table->id();

            // RELASI USER
            $table->foreignId('user_id')
                ->constrained()
                ->onDelete('cascade');

            // INFO UTAMA AGENDA
            $table->string('title'); // 🔥 WAJIB untuk FullCalendar event label

            $table->enum('category', [
                'Kuliah',
                'Belajar',
                'Deadline',
                'Ujian',
                'Meeting',
                'Reminder'
            ]);

            $table->date('date');

            $table->time('start_time');

            $table->time('end_time')->nullable();

            // OPTIONAL INFO
            $table->string('location')->nullable();

            $table->text('description')->nullable();

            $table->enum('priority', [
                'Rendah',
                'Sedang',
                'Tinggi'
            ])->default('Sedang');

            $table->string('color')->default('#6366F1');

            $table->boolean('is_completed')->default(false);

            $table->timestamps();

            // INDEX biar query cepat (penting kalau data banyak)
            $table->index(['user_id', 'date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('agendas');
    }
};