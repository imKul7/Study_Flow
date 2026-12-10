<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            Schema::table('agendas', function (Blueprint $table) {
                $table->string('category', 100)->default('umum')->change();
            });
            return;
        }

        DB::statement("ALTER TABLE agendas MODIFY category VARCHAR(100) NOT NULL DEFAULT 'umum'");
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            Schema::table('agendas', function (Blueprint $table) {
                $table->string('category', 100)->change();
            });
            return;
        }

        DB::statement("ALTER TABLE agendas MODIFY category VARCHAR(100) NOT NULL");
    }
};