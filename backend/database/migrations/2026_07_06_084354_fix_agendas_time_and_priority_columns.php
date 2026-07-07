<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE agendas MODIFY start_time TIME NULL");
        DB::statement("ALTER TABLE agendas MODIFY end_time TIME NULL");
        DB::statement("ALTER TABLE agendas MODIFY priority VARCHAR(50) NOT NULL DEFAULT 'medium'");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE agendas MODIFY start_time TIME NOT NULL");
        DB::statement("ALTER TABLE agendas MODIFY end_time TIME NULL");
        DB::statement("ALTER TABLE agendas MODIFY priority ENUM('Rendah','Sedang','Tinggi') NOT NULL DEFAULT 'Sedang'");
    }
};