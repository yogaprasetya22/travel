<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('paket', function (Blueprint $table) {
            $table->json('fasilitas_include')->nullable()->after('fasilitas');
            $table->json('fasilitas_exclude')->nullable()->after('fasilitas_include');
            $table->json('akomodasi')->nullable()->after('fasilitas_exclude');
            $table->boolean('is_sold_out')->default(false)->after('is_active');
        });
    }

    public function down(): void
    {
        Schema::table('paket', function (Blueprint $table) {
            $table->dropColumn(['fasilitas_include', 'fasilitas_exclude', 'akomodasi', 'is_sold_out']);
        });
    }
};
