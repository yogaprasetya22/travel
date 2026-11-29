<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Kelompokkan ulang menu sidebar mengikuti alur kerja travel. Menu anak dicari berdasarkan URL dan
 * hak aksesnya (`roles`) dipertahankan; hak akses grup induk = gabungan hak akses anak-anaknya.
 * Grup lama yang menjadi kosong dihapus. Menu yang URL-nya tidak dikenal tidak disentuh.
 */
return new class extends Migration
{
    /**
     * @var list<array{title: string, icon: string, children: list<array{url: string, title: string}>}>
     */
    public const GROUPS = [
        ['title' => 'Penjualan', 'icon' => 'Kanban', 'children' => [
            ['url' => '/crm', 'title' => 'Prospek Calon Jamaah'],
            ['url' => '/agents', 'title' => 'Mitra Agen'],
            ['url' => '/monitoring', 'title' => 'Pemantauan Tim & Omzet'],
            ['url' => '/commissions', 'title' => 'Komisi Agen'],
        ]],
        ['title' => 'Jamaah & Keberangkatan', 'icon' => 'Plane', 'children' => [
            ['url' => '/crm/customers', 'title' => 'Daftar Jamaah & Tagihan'],
            ['url' => '/crm/keberangkatan', 'title' => 'Paket Keberangkatan'],
            ['url' => '/crm/schedules', 'title' => 'Jadwal Keberangkatan'],
        ]],
        ['title' => 'Keuangan', 'icon' => 'CreditCard', 'children' => [
            ['url' => '/finance/payment', 'title' => 'Verifikasi Pembayaran'],
            ['url' => '/settings/banks', 'title' => 'Rekening Bank'],
        ]],
        ['title' => 'Logistik', 'icon' => 'Package', 'children' => [
            ['url' => '/inventaris', 'title' => 'Stok Koper & Barang'],
            ['url' => '/crm/logistics', 'title' => 'Distribusi ke Jamaah'],
        ]],
        ['title' => 'Website & Promosi', 'icon' => 'Globe', 'children' => [
            ['url' => '/settings/landing', 'title' => 'Kelola Website (CMS)'],
        ]],
        ['title' => 'Data Master', 'icon' => 'Database', 'children' => [
            ['url' => '/settings/packages', 'title' => 'Katalog Paket Umroh & Haji'],
            ['url' => '/settings/stages', 'title' => 'Tahapan Prospek'],
        ]],
        ['title' => 'Pengaturan', 'icon' => 'Settings', 'children' => [
            ['url' => '/settings/users', 'title' => 'Pengguna & Struktur Tim'],
            ['url' => '/settings/menus', 'title' => 'Hak Akses Menu'],
            ['url' => '/settings/app', 'title' => 'Akun & Tampilan'],
        ]],
    ];

    public function up(): void
    {
        DB::transaction(function (): void {
            $oldParentIds = DB::table('menus')->where('url', '#')->pluck('id')->all();
            $order = 3;

            foreach (self::GROUPS as $group) {
                $children = collect($group['children'])
                    ->map(fn (array $child) => [...$child, 'row' => DB::table('menus')->where('url', $child['url'])->whereNotNull('parent_id')->first()])
                    ->filter(fn (array $child) => $child['row'] !== null)
                    ->values();

                if ($children->isEmpty()) {
                    continue;
                }

                $roles = $children->flatMap(fn (array $child) => json_decode($child['row']->roles, true) ?: [])->unique()->values()->all();

                $parentId = DB::table('menus')->insertGetId([
                    'title' => $group['title'],
                    'url' => '#',
                    'icon' => $group['icon'],
                    'roles' => json_encode($roles),
                    'urutan' => $order++,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                $children->each(fn (array $child, int $index) => DB::table('menus')->where('id', $child['row']->id)->update([
                    'parent_id' => $parentId,
                    'title' => $child['title'],
                    'urutan' => $index + 1,
                    'updated_at' => now(),
                ]));
            }

            DB::table('menus')->where('url', '/docs')->whereNull('parent_id')->update(['urutan' => $order]);

            foreach ($oldParentIds as $id) {
                if (! DB::table('menus')->where('parent_id', $id)->exists()) {
                    DB::table('menus')->where('id', $id)->delete();
                }
            }
        });
    }

    public function down(): void
    {
        // Tata letak lama bisa dipulihkan dengan MenuSeeder.
    }
};
