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
                $table->time('start_time')->nullable()->change();
                $table->time('end_time')->nullable()->change();
                $table->string('priority', 50)->default('medium')->change();
            });
            return;
        }

        DB::statement("ALTER TABLE agendas MODIFY start_time TIME NULL");
        DB::statement("ALTER TABLE agendas MODIFY end_time TIME NULL");
        DB::statement("ALTER TABLE agendas MODIFY priority VARCHAR(50) NOT NULL DEFAULT 'medium'");
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            Schema::table('agendas', function (Blueprint $table) {
                $table->time('start_time')->nullable(false)->change();
                $table->time('end_time')->nullable()->change();
                $table->string('priority', 50)->default('Sedang')->change();
            });
            return;
        }

        DB::statement("ALTER TABLE agendas MODIFY start_time TIME NOT NULL");
        DB::statement("ALTER TABLE agendas MODIFY end_time TIME NULL");
        DB::statement("ALTER TABLE agendas MODIFY priority ENUM('Rendah','Sedang','Tinggi') NOT NULL DEFAULT 'Sedang'");
    }
};