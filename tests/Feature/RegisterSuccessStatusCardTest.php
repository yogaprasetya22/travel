<?php

namespace Tests\Feature;

use App\Models\CrmStage;
use App\Models\Jamaah;
use App\Models\Paket;
use App\Models\Tenant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegisterSuccessStatusCardTest extends TestCase
{
    use RefreshDatabase;

    private function makeJamaah(): Jamaah
    {
        $tenant = Tenant::create(['nama_travel' => 'Setia Travel', 'domain_atau_subdomain' => 'setia']);
        $stage = CrmStage::create(['tenant_id' => $tenant->id, 'nama_tahap' => 'Prospek', 'urutan' => 1]);

        $paket = Paket::create(['tenant_id' => $tenant->id, 'nama_paket' => 'Reguler', 'harga' => 1]);

        return Jamaah::create(['tenant_id' => $tenant->id, 'crm_stage_id' => $stage->id, 'paket_id' => $paket->id, 'nama_lengkap' => 'Ali', 'no_hp' => '08123456789']);
    }

    public function test_registering_browser_gets_status_link_with_token(): void
    {
        $jamaah = $this->makeJamaah();

        $this->withSession(['registered_jamaah_id' => $jamaah->id])
            ->get(route('public.register.success', ['booking_ref' => $jamaah->kode_pendaftaran]))
            ->assertInertia(fn ($page) => $page
                ->component('Public/RegisterSuccess')
                ->where('statusUrl', route('public.tracking', ['code' => $jamaah->kode_pendaftaran, 'token' => $jamaah->getTrackingToken()]))
            );
    }

    public function test_someone_with_only_the_booking_code_gets_no_status_link(): void
    {
        $jamaah = $this->makeJamaah();

        $this->get(route('public.register.success', ['booking_ref' => $jamaah->kode_pendaftaran]))
            ->assertInertia(fn ($page) => $page->where('statusUrl', null));
    }
}
