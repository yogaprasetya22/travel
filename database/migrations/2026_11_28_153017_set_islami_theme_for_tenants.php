<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Terapkan tema Islami (hijau, gold, putih) sebagai tampilan default seluruh tenant.
     */
    public function up(): void
    {
        DB::table('tenants')->update(['theme_name' => 'islami']);
    }

    public function down(): void
    {
        DB::table('tenants')->where('theme_name', 'islami')->update(['theme_name' => 'luxury']);
    }
};
