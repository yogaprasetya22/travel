<?php

namespace Tests\Feature;

use App\Models\Menu;
use Database\Seeders\MenuSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SidebarMenuRegroupTest extends TestCase
{
    use RefreshDatabase;

    public function test_menus_are_grouped_by_workflow_and_keep_their_roles(): void
    {
        $this->seed(MenuSeeder::class);

        $parents = Menu::whereNull('parent_id')->orderBy('urutan')->pluck('title')->all();
        $this->assertSame([
            'Dashboard', 'Kelola Travel (Multi-Tenant)', 'Penjualan', 'Jamaah & Keberangkatan', 'Keuangan',
            'Logistik', 'Website & Promosi', 'Data Master', 'Pengaturan', 'Buku Panduan',
        ], $parents);

        $banks = Menu::where('url', '/settings/banks')->firstOrFail();
        $this->assertSame('Keuangan', $banks->parent->title);
        $this->assertSame(['owner_travel', 'supervisor'], $banks->roles);

        $this->assertSame(0, Menu::where('url', '#')->doesntHave('children')->count());
        $this->assertContains('agen', Menu::where('title', 'Penjualan')->firstOrFail()->roles);
        $this->assertNotContains('agen', Menu::where('title', 'Data Master')->firstOrFail()->roles);
    }
}
