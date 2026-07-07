<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::rename('achievements', 'pencapaian');
        Schema::rename('agendas', 'jadwal_harian');
        Schema::rename('goals', 'target_belajar');
        Schema::rename('notes', 'catatan');
        Schema::rename('notifications', 'notifikasi');
        Schema::rename('study_sessions', 'sesi_belajar');
        Schema::rename('subjects', 'mata_kuliah');
        Schema::rename('tasks', 'tugas');
    }

    public function down(): void
    {
        Schema::rename('pencapaian', 'achievements');
        Schema::rename('jadwal_harian', 'agendas');
        Schema::rename('target_belajar', 'goals');
        Schema::rename('catatan', 'notes');
        Schema::rename('notifikasi', 'notifications');
        Schema::rename('sesi_belajar', 'study_sessions');
        Schema::rename('mata_kuliah', 'subjects');
        Schema::rename('tugas', 'tasks');
    }
};