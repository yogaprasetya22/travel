<?php

namespace Tests\Feature;

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class LandingPageCmsTest extends TestCase
{
    use RefreshDatabase;

    public function test_owner_travel_can_view_landing_cms_page(): void
    {
        $tenant = Tenant::create([
            'nama_travel' => 'Berkah Travel Utama',
            'domain_atau_subdomain' => 'berkahtravel',
        ]);

        $owner = User::create([
            'tenant_id' => $tenant->id,
            'name' => 'Owner Berkah',
            'email' => 'owner@berkahtravel.com',
            'password' => bcrypt('password'),
            'role' => 'owner_travel',
        ]);

        $response = $this->actingAs($owner)->get(route('settings.landing.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Settings/LandingCms')
            ->has('tenant')
            ->has('landingConfig')
        );
    }

    public function test_owner_travel_can_update_landing_config(): void
    {
        $tenant = Tenant::create([
            'nama_travel' => 'Berkah Travel Utama',
            'domain_atau_subdomain' => 'berkahtravel',
        ]);

        $owner = User::create([
            'tenant_id' => $tenant->id,
            'name' => 'Owner Berkah',
            'email' => 'owner@berkahtravel.com',
            'password' => bcrypt('password'),
            'role' => 'owner_travel',
        ]);

        $newConfig = [
            'hero' => [
                'badge_text' => '🕋 Umroh Premium Bintang 5',
                'title' => 'Perjalanan Ibadah Khusyuk Bersama Berkah Travel',
                'subtitle' => 'Pelayanan terbaik dari hati untuk kenyamanan ibadah Anda.',
                'cta_package_text' => 'Lihat Semua Paket',
                'cta_calc_text' => 'Hitung Angsuran',
            ],
            'stats' => [
                'jamaah_count' => '12.500+',
                'satisfaction_rate' => '99.9%',
                'on_time_rate' => '100%',
                'experience_years' => '15+ Thn',
            ],
            'visibility' => [
                'hero' => true,
                'search_bar' => true,
                'stats' => true,
                'partners' => false,
                'katalog' => true,
                'kalkulator' => true,
                'legalitas' => true,
                'testimoni' => true,
                'tracking' => true,
            ],
            'legalitas' => [
                'nomor_ppiu' => 'Izin PPIU No. 999/2024',
                'akreditasi' => 'Akreditasi A Unggul',
                'title' => 'Komitmen 5 Pasti Umrah Berkah',
                'subtitle' => 'Jaminan kepastian ibadah sesuai standar Kemenag RI.',
            ],
            'partners' => [
                'airlines' => ['Saudia Airlines', 'Garuda Indonesia', 'Emirates'],
                'hotels' => ['Dar Al Iman InterContinental', 'Mövenpick Hotel Madinah'],
            ],
        ];

        $response = $this->actingAs($owner)->put(route('settings.landing.update'), [
            'landing_config' => $newConfig,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success', 'Konfigurasi CMS Landing Page berhasil disimpan.');

        $tenant->refresh();
        $this->assertEquals('🕋 Umroh Premium Bintang 5', $tenant->landing_config['hero']['badge_text']);
        $this->assertEquals('12.500+', $tenant->landing_config['stats']['jamaah_count']);
        $this->assertFalse($tenant->landing_config['visibility']['partners']);
        $this->assertEquals('Izin PPIU No. 999/2024', $tenant->landing_config['legalitas']['nomor_ppiu']);
    }

    public function test_super_admin_master_can_update_tenant_landing_config_via_tenants_endpoint(): void
    {
        $tenant = Tenant::create([
            'nama_travel' => 'Amanah Haji Travel',
            'domain_atau_subdomain' => 'amanah',
        ]);

        $superAdmin = User::create([
            'name' => 'Super Admin Master',
            'email' => 'superadmin@travel.com',
            'password' => bcrypt('password'),
            'role' => 'super_admin_master',
            'tenant_id' => null,
        ]);

        $landingConfig = [
            'hero' => [
                'badge_text' => 'Official Travel Master',
                'title' => 'Kenyamanan Ibadah Amanah',
            ],
            'stats' => [
                'jamaah_count' => '3.000+',
            ],
            'visibility' => [
                'hero' => true,
                'stats' => true,
            ],
        ];

        $response = $this->actingAs($superAdmin)->put(route('tenants.update', $tenant->id), [
            'nama_travel' => 'Amanah Haji Travel (Updated)',
            'domain_atau_subdomain' => 'amanah-updated',
            'landing_config' => $landingConfig,
        ]);

        $response->assertRedirect();

        $tenant->refresh();
        $this->assertEquals('Amanah Haji Travel (Updated)', $tenant->nama_travel);
        $this->assertEquals('Official Travel Master', $tenant->landing_config['hero']['badge_text']);
        $this->assertEquals('3.000+', $tenant->landing_config['stats']['jamaah_count']);
    }

    public function test_owner_can_save_profile_team_news_contact_sections_with_uploads(): void
    {
        Storage::fake('public');

        $tenant = Tenant::create(['nama_travel' => 'Setia Travel', 'domain_atau_subdomain' => 'setia']);
        $owner = User::create([
            'tenant_id' => $tenant->id,
            'name' => 'Owner Setia',
            'email' => 'owner@setia.test',
            'password' => bcrypt('password'),
            'role' => 'owner_travel',
        ]);

        $config = [
            'branding' => ['tagline' => 'DISINI MUDAHNYA KE BAITULLAH', 'cta_app_title' => 'Daftar Umrah semakin mudah dengan Aplikasi'],
            'about' => ['prakata' => 'Assalamualaikum', 'visi' => 'Amanah', 'misi' => ['Melayani', 'Membimbing']],
            'legalitas' => ['documents' => [['nama' => 'NIB', 'nomor' => '1234567890']]],
            'why_us' => [['title' => 'Resmi', 'description' => 'Berizin Kemenag']],
            'team' => [['nama' => 'Ust. Ahmad', 'jabatan' => 'Pembimbing', 'foto' => '']],
            'news' => [['judul' => 'Rombongan Tiba', 'tanggal' => '2026-11-28', 'ringkasan' => 'Alhamdulillah']],
            'social' => ['instagram' => 'https://instagram.com/setia'],
            'contact' => ['telepon' => '08123', 'email' => 'info@setia.test', 'alamat' => 'Jakarta'],
            'visibility' => ['team' => false],
        ];

        $this->actingAs($owner)->post(route('settings.landing.update'), [
            '_method' => 'PUT',
            'landing_config' => json_encode($config),
            'logo_file' => UploadedFile::fake()->image('logo.png'),
            'background_file' => UploadedFile::fake()->image('kabah.jpg', 1600, 900),
        ])->assertRedirect()->assertSessionHasNoErrors();

        $saved = $tenant->refresh()->landing_config;
        $this->assertSame('DISINI MUDAHNYA KE BAITULLAH', $saved['branding']['tagline']);
        $this->assertSame(['Melayani', 'Membimbing'], $saved['about']['misi']);
        $this->assertSame('NIB', $saved['legalitas']['documents'][0]['nama']);
        $this->assertSame('Ust. Ahmad', $saved['team'][0]['nama']);
        $this->assertSame('info@setia.test', $saved['contact']['email']);
        $this->assertFalse($saved['visibility']['team']);
        $this->assertStringStartsWith('/storage/tenants/'.$tenant->id.'/landing/', $saved['branding']['background_image']);
        $this->assertNotNull($tenant->logo);
        Storage::disk('public')->assertExists(str_replace('/storage/', '', $saved['branding']['background_image']));
    }

    public function test_landing_config_rejects_non_image_background(): void
    {
        $tenant = Tenant::create(['nama_travel' => 'Setia Travel', 'domain_atau_subdomain' => 'setia']);
        $owner = User::create([
            'tenant_id' => $tenant->id,
            'name' => 'Owner Setia',
            'email' => 'owner@setia.test',
            'password' => bcrypt('password'),
            'role' => 'owner_travel',
        ]);

        $this->actingAs($owner)->post(route('settings.landing.update'), [
            '_method' => 'PUT',
            'landing_config' => json_encode(['branding' => ['tagline' => 'X']]),
            'background_file' => UploadedFile::fake()->create('malware.php', 10, 'application/x-php'),
        ])->assertSessionHasErrors('background_file');
    }

    public function test_owner_can_save_hero_carousel_slides_with_uploaded_images(): void
    {
        Storage::fake('public');

        $tenant = Tenant::create(['nama_travel' => 'Setia Travel', 'domain_atau_subdomain' => 'setia']);
        $owner = User::create([
            'tenant_id' => $tenant->id,
            'name' => 'Owner Setia',
            'email' => 'owner@setia.test',
            'password' => bcrypt('password'),
            'role' => 'owner_travel',
        ]);

        $config = ['hero_slides' => [
            ['judul' => 'DISINI MUDAHNYA KE BAITULLAH', 'subjudul' => 'Slide 1', 'gambar' => 'https://cdn.test/lama.jpg'],
            ['judul' => 'Umrah Plus Turki', 'subjudul' => 'Slide 2', 'gambar' => ''],
        ]];

        $this->actingAs($owner)->post(route('settings.landing.update'), [
            '_method' => 'PUT',
            'landing_config' => json_encode($config),
            'slide_files' => [1 => UploadedFile::fake()->image('turki.jpg', 1600, 900)],
        ])->assertRedirect()->assertSessionHasNoErrors();

        $slides = $tenant->refresh()->landing_config['hero_slides'];
        $this->assertSame('https://cdn.test/lama.jpg', $slides[0]['gambar']);
        $this->assertStringStartsWith('/storage/tenants/'.$tenant->id.'/landing/slides/', $slides[1]['gambar']);
        Storage::disk('public')->assertExists(str_replace('/storage/', '', $slides[1]['gambar']));
    }

    public function test_non_owner_roles_cannot_view_or_change_landing_cms(): void
    {
        $tenant = Tenant::create(['nama_travel' => 'Setia Travel', 'domain_atau_subdomain' => 'setia']);

        foreach (['agen', 'admin_travel'] as $role) {
            $user = User::create([
                'tenant_id' => $tenant->id,
                'name' => $role,
                'email' => "{$role}@setia.test",
                'password' => bcrypt('password'),
                'role' => $role,
            ]);

            $this->actingAs($user)->get(route('settings.landing.index'))->assertForbidden();
            $this->actingAs($user)->put(route('settings.landing.update'), [
                'landing_config' => ['hero_slides' => [['judul' => 'Diretas']]],
            ])->assertForbidden();
        }

        $this->assertNull($tenant->refresh()->landing_config);
    }

    public function test_owner_can_save_dynamic_navbar_with_dropdown(): void
    {
        $owner = $this->makeOwner();

        $nav = [
            ['label' => 'Beranda', 'href' => '/'],
            ['label' => 'Tentang', 'children' => [
                ['label' => 'Profil', 'href' => '/profil', 'description' => 'Visi misi'],
                ['label' => 'Instagram', 'href' => 'https://instagram.com/setia'],
            ]],
        ];

        $this->actingAs($owner)->put(route('settings.landing.update'), [
            'landing_config' => ['nav' => $nav, 'hero_slides' => [['gambar' => '/storage/a.jpg', 'link' => '/paket']]],
        ])->assertSessionHasNoErrors();

        $saved = $owner->tenant->refresh()->landing_config;
        $this->assertSame('/profil', $saved['nav'][1]['children'][0]['href']);
        $this->assertSame('/paket', $saved['hero_slides'][0]['link']);
    }

    public function test_navbar_and_slide_links_reject_script_urls(): void
    {
        $owner = $this->makeOwner();

        $this->actingAs($owner)->put(route('settings.landing.update'), [
            'landing_config' => [
                'nav' => [['label' => 'Jahat', 'href' => 'javascript:alert(1)']],
                'hero_slides' => [['gambar' => '/storage/a.jpg', 'link' => 'javascript:alert(1)']],
            ],
        ])->assertSessionHasErrors(['landing_config.nav.0.href', 'landing_config.hero_slides.0.link']);
    }

    public function test_owner_can_save_testimonials_faq_and_https_verify_link_only(): void
    {
        $owner = $this->makeOwner();

        $this->actingAs($owner)->put(route('settings.landing.update'), [
            'landing_config' => [
                'testimonials' => [['nama' => 'Ibu Siti', 'kota' => 'Bekasi', 'isi' => 'Alhamdulillah lancar']],
                'faq' => [['q' => 'Bisa dicicil?', 'a' => 'Bisa.']],
                'legalitas' => ['verify_url' => 'https://contoh.go.id/travel/setia'],
            ],
        ])->assertSessionHasNoErrors();

        $saved = $owner->tenant->refresh()->landing_config;
        $this->assertSame('Ibu Siti', $saved['testimonials'][0]['nama']);
        $this->assertSame('Bisa dicicil?', $saved['faq'][0]['q']);

        $this->actingAs($owner)->put(route('settings.landing.update'), [
            'landing_config' => ['legalitas' => ['verify_url' => 'javascript:alert(1)']],
        ])->assertSessionHasErrors('landing_config.legalitas.verify_url');
    }

    public function test_cleanup_migration_removes_only_placeholder_stats_and_license(): void
    {
        $tenant = Tenant::create(['nama_travel' => 'Setia', 'domain_atau_subdomain' => 'setia-mig', 'landing_config' => [
            'stats' => ['jamaah_count' => '5.000+', 'experience_years' => '7 Tahun'],
            'legalitas' => ['nomor_ppiu' => 'Izin PPIU No. 912/2021', 'akreditasi' => 'Akreditasi B'],
        ]]);

        (require database_path('migrations/2026_11_28_174640_remove_placeholder_landing_stats_and_license.php'))->up();

        $config = $tenant->refresh()->landing_config;
        $this->assertSame('', $config['stats']['jamaah_count']);
        $this->assertSame('7 Tahun', $config['stats']['experience_years']);
        $this->assertSame('', $config['legalitas']['nomor_ppiu']);
        $this->assertSame('Akreditasi B', $config['legalitas']['akreditasi']);
    }

    public function test_owner_builds_org_chart_with_uploaded_member_photo(): void
    {
        Storage::fake('public');
        $owner = $this->makeOwner();

        $org = [
            ['id' => 'org-dir', 'nama' => 'H. Ahmad', 'jabatan' => 'Direktur Utama', 'parent' => null],
            ['id' => 'org-ops', 'nama' => 'Siti', 'jabatan' => 'Manajer Operasional', 'parent' => 'org-dir'],
        ];

        $this->actingAs($owner)->post(route('settings.landing.update'), [
            '_method' => 'PUT',
            'landing_config' => json_encode(['org' => $org]),
            'org_files' => ['org-ops' => UploadedFile::fake()->image('siti.jpg')],
        ])->assertSessionHasNoErrors();

        $saved = $owner->tenant->refresh()->landing_config['org'];
        $this->assertSame('org-dir', $saved[1]['parent']);
        $this->assertArrayNotHasKey('foto', $saved[0]);
        $this->assertStringStartsWith('/storage/tenants/'.$owner->tenant_id.'/landing/org/', $saved[1]['foto']);
        Storage::disk('public')->assertExists(str_replace('/storage/', '', $saved[1]['foto']));
    }

    public function test_org_members_require_an_id(): void
    {
        $owner = $this->makeOwner();

        $this->actingAs($owner)->put(route('settings.landing.update'), [
            'landing_config' => ['org' => [['nama' => 'Tanpa id']]],
        ])->assertSessionHasErrors('landing_config.org.0.id');
    }

    public function test_social_accepts_usernames_and_links_but_rejects_script_urls(): void
    {
        $owner = $this->makeOwner();

        $this->actingAs($owner)->put(route('settings.landing.update'), [
            'landing_config' => ['social' => ['instagram' => '@setia.tour', 'tiktok' => 'https://www.tiktok.com/@setia', 'whatsapp' => '0812-3456-7890']],
        ])->assertSessionHasNoErrors();
        $this->assertSame('@setia.tour', $owner->tenant->refresh()->landing_config['social']['instagram']);

        $this->actingAs($owner)->put(route('settings.landing.update'), [
            'landing_config' => ['social' => ['facebook' => 'javascript:alert(1)']],
        ])->assertSessionHasErrors('landing_config.social.facebook');
    }

    public function test_owner_uploads_gallery_photos_and_senior_care_items(): void
    {
        Storage::fake('public');
        $owner = $this->makeOwner();
        $config = json_encode([
            'gallery' => [['keterangan' => 'Manasik akbar'], ['keterangan' => 'Tanpa foto']],
            'senior_care' => [['judul' => 'Pendamping lansia', 'deskripsi' => 'Didampingi saat tawaf']],
        ]);

        $this->actingAs($owner)->post(route('settings.landing.update'), [
            '_method' => 'PUT',
            'landing_config' => $config,
            'gallery_files' => [0 => UploadedFile::fake()->image('manasik.jpg')],
        ])->assertSessionHasNoErrors();

        $saved = $owner->tenant->refresh()->landing_config;
        $this->assertStringStartsWith('/storage/tenants/'.$owner->tenant_id.'/landing/gallery/', $saved['gallery'][0]['gambar']);
        $this->assertArrayNotHasKey('gambar', $saved['gallery'][1]);
        $this->assertSame('Pendamping lansia', $saved['senior_care'][0]['judul']);
    }

    public function test_owner_uploads_partner_logos_and_svg_is_rejected(): void
    {
        Storage::fake('public');
        $owner = $this->makeOwner();
        $config = json_encode(['partner_logos' => [['nama' => 'Saudia', 'link' => 'https://saudia.com'], ['nama' => 'BSI']]]);

        $this->actingAs($owner)->post(route('settings.landing.update'), [
            '_method' => 'PUT',
            'landing_config' => $config,
            'partner_files' => [1 => UploadedFile::fake()->image('bsi.png')],
        ])->assertSessionHasNoErrors();

        $logos = $owner->tenant->refresh()->landing_config['partner_logos'];
        $this->assertArrayNotHasKey('logo', $logos[0]);
        $this->assertStringStartsWith('/storage/tenants/'.$owner->tenant_id.'/landing/partners/', $logos[1]['logo']);

        $this->actingAs($owner)->post(route('settings.landing.update'), [
            '_method' => 'PUT',
            'landing_config' => $config,
            'partner_files' => [0 => UploadedFile::fake()->create('logo.svg', 2, 'image/svg+xml')],
        ])->assertSessionHasErrors('partner_files.0');
    }

    private function makeOwner(): User
    {
        $tenant = Tenant::create(['nama_travel' => 'Setia Travel', 'domain_atau_subdomain' => 'setia']);

        return User::create([
            'tenant_id' => $tenant->id,
            'name' => 'Owner Setia',
            'email' => 'owner@setia.test',
            'password' => bcrypt('password'),
            'role' => 'owner_travel',
        ]);
    }
}
