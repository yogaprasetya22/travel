<?php

namespace Tests\Feature;

use App\Models\Paket;
use App\Models\Tenant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicSitePagesTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $setia;

    private Tenant $barokah;

    protected function setUp(): void
    {
        parent::setUp();

        config(['app.url' => 'https://travel.kolibrinektara.com', 'app.default_tenant' => 'kbr-default']);
        Tenant::create(['nama_travel' => 'Travel Kolibrinektara', 'domain_atau_subdomain' => 'kbr-default']);
        $this->setia = Tenant::create(['nama_travel' => 'Setia Haramain Tour', 'domain_atau_subdomain' => 'setia']);
        $this->barokah = Tenant::create(['nama_travel' => 'Barokah Madinah', 'domain_atau_subdomain' => 'barokah']);
    }

    public function test_each_company_profile_page_renders_for_the_subdomain_tenant(): void
    {
        $pages = [
            'profil' => 'Profil', 'legalitas' => 'Legalitas', 'keunggulan' => 'Keunggulan',
            'tim' => 'Tim', 'paket' => 'Paket', 'berita' => 'Berita', 'kontak' => 'Kontak',
        ];

        foreach ($pages as $slug => $component) {
            $this->get("https://setia.travel.kolibrinektara.com/{$slug}")
                ->assertOk()
                ->assertInertia(fn ($page) => $page
                    ->component("Public/Site/{$component}")
                    ->where('tenant.nama_travel', 'Setia Haramain Tour')
                );
        }
    }

    public function test_paket_page_lists_only_active_packages_of_its_own_tenant(): void
    {
        Paket::create(['tenant_id' => $this->setia->id, 'nama_paket' => 'Setia Reguler', 'harga' => 30000000, 'is_active' => true]);
        Paket::create(['tenant_id' => $this->setia->id, 'nama_paket' => 'Setia Nonaktif', 'harga' => 31000000, 'is_active' => false]);
        Paket::create(['tenant_id' => $this->barokah->id, 'nama_paket' => 'Paket Barokah', 'harga' => 29000000, 'is_active' => true]);

        $this->get('https://setia.travel.kolibrinektara.com/paket')
            ->assertInertia(fn ($page) => $page
                ->has('packages', 1)
                ->where('packages.0.nama_paket', 'Setia Reguler')
            );

        $this->get('https://setia.travel.kolibrinektara.com/profil')
            ->assertInertia(fn ($page) => $page->has('packages', 0));
    }

    public function test_unknown_page_slug_is_not_found(): void
    {
        $this->get('https://setia.travel.kolibrinektara.com/halaman-tidak-ada')->assertNotFound();
    }
}
