<?php

namespace App\Http\Controllers;

use App\Models\Paket;
use App\Models\RekeningTenant;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Halaman company profile publik tenant (selain Beranda): Profil, Legalitas, Keunggulan, Tim, Paket, Berita, Kontak.
 * Seluruh konten diambil dari landing_config tenant yang diatur lewat CMS.
 */
class PublicSiteController extends Controller
{
    /**
     * Halaman yang tersedia: slug URL => [komponen Inertia, butuh daftar paket].
     *
     * @var array<string, array{0: string, 1: bool}>
     */
    private const PAGES = [
        'profil' => ['Public/Site/Profil', false],
        'legalitas' => ['Public/Site/Legalitas', false],
        'keunggulan' => ['Public/Site/Keunggulan', false],
        'tim' => ['Public/Site/Tim', false],
        'struktur-organisasi' => ['Public/Site/StrukturOrganisasi', false],
        'paket' => ['Public/Site/Paket', true],
        'berita' => ['Public/Site/Berita', false],
        'kontak' => ['Public/Site/Kontak', false],
    ];

    public function show(Request $request, string $page): Response
    {
        [$component, $needsPackages] = self::PAGES[$page] ?? abort(404);

        $tenant = $this->resolveTenant($request);

        return Inertia::render($component, [
            'tenant' => $tenant,
            'canLogin' => Route::has('login'),
            'packages' => $needsPackages ? $this->activePackages($tenant) : [],
            'banks' => in_array($page, ['legalitas', 'kontak'], true) ? $this->officialBanks($tenant) : [],
            'news' => $page === 'berita' ? NewsController::publishedFor($tenant) : [],
        ]);
    }

    /**
     * @return array<int, string>
     */
    public static function pageSlugs(): array
    {
        return array_keys(self::PAGES);
    }

    private function resolveTenant(Request $request): ?Tenant
    {
        if (app()->bound('tenant')) {
            return app('tenant');
        }

        return Tenant::fromHost($request->getHost()) ?? Tenant::default();
    }

    /**
     * @return Collection<int, Paket>
     */
    private function activePackages(?Tenant $tenant): Collection
    {
        return Paket::where('tenant_id', $tenant?->id)
            ->where('is_active', true)
            ->orderBy('harga')
            ->get();
    }

    /**
     * Rekening resmi tenant, ditampilkan agar calon jamaah hanya mentransfer ke rekening atas nama perusahaan.
     *
     * @return Collection<int, RekeningTenant>
     */
    private function officialBanks(?Tenant $tenant): Collection
    {
        return RekeningTenant::where('tenant_id', $tenant?->id)
            ->where('is_active', true)
            ->orderBy('nama_bank')
            ->get(['id', 'nama_bank', 'nomor_rekening', 'atas_nama']);
    }
}
