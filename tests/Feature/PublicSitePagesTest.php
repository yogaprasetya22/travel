<?php

namespace Tests\Feature;

use App\Models\Paket;
use App\Models\RekeningTenant;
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
            'tim' => 'Tim', 'struktur-organisasi' => 'StrukturOrganisasi', 'paket' => 'Paket', 'berita' => 'Berita', 'kontak' => 'Kontak',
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

    public function test_kontak_and_legalitas_show_only_own_active_official_banks(): void
    {
        $bank = ['nama_bank' => 'BSI', 'nomor_rekening' => '7001', 'atas_nama' => 'PT Setia'];
        RekeningTenant::create($bank + ['tenant_id' => $this->setia->id, 'is_active' => true]);
        RekeningTenant::create(['tenant_id' => $this->setia->id, 'nama_bank' => 'Lama', 'nomor_rekening' => '1', 'atas_nama' => 'x', 'is_active' => false]);
        RekeningTenant::create(['tenant_id' => $this->barokah->id, 'nama_bank' => 'BCA', 'nomor_rekening' => '9', 'atas_nama' => 'PT Barokah', 'is_active' => true]);

        foreach (['kontak', 'legalitas'] as $slug) {
            $this->get("https://setia.travel.kolibrinektara.com/{$slug}")
                ->assertInertia(fn ($page) => $page->has('banks', 1)->where('banks.0.nomor_rekening', '7001'));
        }

        $this->get('https://setia.travel.kolibrinektara.com/paket')->assertInertia(fn ($page) => $page->has('banks', 0));
    }

    public function test_public_pages_render_link_preview_meta_on_the_server(): void
    {
        $this->setia->update(['landing_config' => [
            'branding' => ['tagline' => 'DISINI MUDAHNYA KE BAITULLAH'],
            'hero' => ['subtitle' => 'Umrah nyaman & amanah'],
            'hero_slides' => [['gambar' => '/storage/banner.jpg']],
        ]]);

        $this->get('https://setia.travel.kolibrinektara.com/')
            ->assertSee('<meta property="og:title" content="Setia Haramain Tour — DISINI MUDAHNYA KE BAITULLAH">', false)
            ->assertSee('<meta name="description" content="Umrah nyaman &amp; amanah">', false)
            ->assertSee('https://setia.travel.kolibrinektara.com/storage/banner.jpg', false);
    }
}
