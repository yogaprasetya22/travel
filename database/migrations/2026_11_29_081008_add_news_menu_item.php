<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Tambah menu "Berita & Komentar" di grup Website & Promosi (di bawah menu CMS).
 */
return new class extends Migration
{
    private const ROLES = ['super_admin_master', 'owner_travel', 'admin_travel'];

    public function up(): void
    {
        $cms = DB::table('menus')->where('url', '/settings/landing')->first();

        if (! $cms || DB::table('menus')->where('url', '/settings/berita')->exists()) {
            return;
        }

        DB::table('menus')->insert([
            'parent_id' => $cms->parent_id,
            'title' => 'Berita & Komentar',
            'url' => '/settings/berita',
            'icon' => null,
            'roles' => json_encode(self::ROLES),
            'urutan' => $cms->urutan + 1,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        if ($cms->parent_id) {
            $parentRoles = json_decode(DB::table('menus')->where('id', $cms->parent_id)->value('roles'), true) ?: [];
            DB::table('menus')->where('id', $cms->parent_id)->update([
                'roles' => json_encode(array_values(array_unique([...$parentRoles, ...self::ROLES]))),
            ]);
        }
    }

    public function down(): void
    {
        DB::table('menus')->where('url', '/settings/berita')->delete();
    }
};
