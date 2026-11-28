<?php

namespace Tests\Feature;

use App\Models\CrmStage;
use App\Models\Jamaah;
use App\Models\Paket;
use App\Models\Pembayaran;
use App\Models\RekeningTenant;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PaketDetailTest extends TestCase
{
    use RefreshDatabase;

    public function test_owner_can_store_package_with_include_exclude_hotels_and_sold_flag(): void
    {
        $tenant = Tenant::create(['nama_travel' => 'Setia Travel', 'domain_atau_subdomain' => 'setia']);
        $owner = User::create([
            'tenant_id' => $tenant->id,
            'name' => 'Owner',
            'email' => 'owner@setia.test',
            'password' => bcrypt('password'),
            'role' => 'owner_travel',
        ]);

        $this->actingAs($owner)->post(route('settings.master.store-package'), [
            'nama_paket' => 'Umrah Plus Turki',
            'harga' => 38000000,
            'kuota' => 40,
            'fasilitas_include' => json_encode(['Tiket pesawat', 'Visa']),
            'fasilitas_exclude' => json_encode(['Paspor']),
            'akomodasi' => json_encode([
                ['kota' => 'Makkah', 'nama_hotel' => 'Pullman Zamzam', 'bintang' => 5, 'malam' => 4],
                ['kota' => 'Turki', 'nama_hotel' => 'Ramada Istanbul', 'bintang' => 4, 'malam' => 2],
            ]),
            'penerbangan' => json_encode(['maskapai' => 'Saudia Airlines', 'rute' => 'CGK – MED', 'jenis' => 'Penerbangan langsung']),
            'is_sold_out' => '1',
        ])->assertRedirect()->assertSessionHasNoErrors();

        $paket = Paket::firstOrFail();
        $this->assertSame(['Tiket pesawat', 'Visa'], $paket->fasilitas_include);
        $this->assertSame(['Paspor'], $paket->fasilitas_exclude);
        $this->assertSame('Turki', $paket->akomodasi[1]['kota']);
        $this->assertTrue($paket->is_sold);
        $this->assertSame('Saudia Airlines', $paket->penerbangan['maskapai']);
    }

    public function test_package_is_marked_sold_when_all_seats_are_verified(): void
    {
        $tenant = Tenant::create(['nama_travel' => 'Setia Travel', 'domain_atau_subdomain' => 'setia']);
        $bank = RekeningTenant::create([
            'tenant_id' => $tenant->id,
            'nama_bank' => 'BSI',
            'nomor_rekening' => '1',
            'atas_nama' => 'PT Setia',
            'is_active' => true,
        ]);
        $full = Paket::create(['tenant_id' => $tenant->id, 'nama_paket' => 'Penuh', 'harga' => 30000000, 'kuota' => 1, 'is_active' => true]);
        $open = Paket::create(['tenant_id' => $tenant->id, 'nama_paket' => 'Tersedia', 'harga' => 31000000, 'kuota' => 5, 'is_active' => true]);

        $stage = CrmStage::create(['tenant_id' => $tenant->id, 'nama_tahap' => 'Prospek', 'urutan' => 1]);
        $jamaah = Jamaah::create(['tenant_id' => $tenant->id, 'crm_stage_id' => $stage->id, 'paket_id' => $full->id, 'nama_lengkap' => 'Ali', 'no_hp' => '0811']);
        Pembayaran::create([
            'tenant_id' => $tenant->id,
            'jamaah_id' => $jamaah->id,
            'rekening_tenant_id' => $bank->id,
            'tipe_pembayaran' => 'DP',
            'nominal' => 5000000,
            'status_verifikasi' => 'Verified',
        ]);

        $this->get(route('home'))->assertInertia(fn ($page) => $page
            ->component('Welcome')
            ->where('packages.0.nama_paket', 'Penuh')
            ->where('packages.0.is_sold', true)
            ->where('packages.0.booked_seats', 1)
            ->where('packages.1.is_sold', false)
            ->where('packages.1.booked_seats', 0)
            ->where('packages.1.available_seats', 5)
        );

        $this->assertFalse($open->fresh()->is_sold);
    }
}
