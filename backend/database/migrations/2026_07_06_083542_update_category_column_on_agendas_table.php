<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE agendas MODIFY category VARCHAR(100) NOT NULL DEFAULT 'umum'");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE agendas MODIFY category VARCHAR(100) NOT NULL");
    }
};