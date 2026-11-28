<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Info penerbangan paket untuk calon jamaah: maskapai, rute, dan jenis (langsung/transit).
     */
    public function up(): void
    {
        Schema::table('paket', function (Blueprint $table) {
            $table->json('penerbangan')->nullable()->after('akomodasi');
        });
    }

    public function down(): void
    {
        Schema::table('paket', function (Blueprint $table) {
            $table->dropColumn('penerbangan');
        });
    }
};
