<?php

namespace App\Http\Controllers;

use App\Models\Berita;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class NewsController extends Controller
{
    /** Nama cookie penanda perangkat; dipakai agar satu HP hanya bisa memberi satu like per berita. */
    public const DEVICE_COOKIE = 'device_id';

    /**
     * Berita terbit milik tenant, terbaru dulu, lengkap dengan jumlah like & komentar.
     *
     * @return Collection<int, Berita>
     */
    public static function publishedFor(?Tenant $tenant, ?int $limit = null): Collection
    {
        return Berita::where('tenant_id', $tenant?->id)
            ->where('is_published', true)
            ->withCount(['likes', 'komentar' => fn ($q) => $q->where('is_hidden', false)])
            ->orderByDesc('tanggal')
            ->orderByDesc('id')
            ->when($limit, fn ($q) => $q->limit($limit))
            ->get(['id', 'judul', 'slug', 'ringkasan', 'gambar', 'tanggal']);
    }

    public function show(Request $request, string $slug): Response
    {
        $tenant = $this->resolveTenant($request);
        $berita = $this->findPublished($tenant, $slug);
        $deviceId = $request->cookie(self::DEVICE_COOKIE);

        return Inertia::render('Public/Site/BeritaDetail', [
            'tenant' => $tenant,
            'canLogin' => Route::has('login'),
            'berita' => $berita->only(['id', 'judul', 'slug', 'ringkasan', 'isi', 'gambar', 'komentar_aktif']) + [
                'tanggal' => $berita->tanggal?->toDateString(),
                'likes_count' => $berita->likes()->count(),
                'liked' => $deviceId ? $berita->likes()->where('device_id', $deviceId)->exists() : false,
            ],
            'komentar' => $berita->komentar()
                ->where('is_hidden', false)
                ->latest()
                ->get(['id', 'nama', 'isi', 'balasan', 'dibalas_at', 'created_at']),
            'lainnya' => self::publishedFor($tenant, 4)->where('id', '!=', $berita->id)->take(3)->values(),
        ]);
    }

    /**
     * Like / batal like. Perangkat dikenali dari cookie acak berumur panjang, jadi satu HP satu like.
     */
    public function like(Request $request, string $slug): RedirectResponse
    {
        $berita = $this->findPublished($this->resolveTenant($request), $slug);
        $deviceId = $this->deviceId($request);

        $existing = $berita->likes()->where('device_id', $deviceId)->first();
        if ($existing) {
            $existing->delete();
        } else {
            $berita->likes()->firstOrCreate(['device_id' => $deviceId]);
        }

        return back();
    }

    public function comment(Request $request, string $slug): RedirectResponse
    {
        $berita = $this->findPublished($this->resolveTenant($request), $slug);
        abort_unless($berita->komentar_aktif, 403, 'Komentar untuk berita ini ditutup.');

        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:80'],
            'isi' => ['required', 'string', 'min:2', 'max:1000'],
            // Kolom jebakan untuk bot; manusia tidak melihat dan tidak mengisinya.
            'website' => ['prohibited'],
        ], [
            'nama.required' => 'Mohon isi nama Anda.',
            'isi.required' => 'Mohon tulis komentar Anda.',
        ]);

        $berita->komentar()->create([
            'nama' => strip_tags($validated['nama']),
            'isi' => strip_tags($validated['isi']),
            'device_id' => $this->deviceId($request),
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', 'Terima kasih, komentar Anda sudah terkirim.');
    }

    private function deviceId(Request $request): string
    {
        $deviceId = $request->cookie(self::DEVICE_COOKIE);

        if (! is_string($deviceId) || strlen($deviceId) < 20 || strlen($deviceId) > 64) {
            $deviceId = Str::random(40);
        }

        Cookie::queue(Cookie::forever(self::DEVICE_COOKIE, $deviceId));

        return $deviceId;
    }

    private function findPublished(?Tenant $tenant, string $slug): Berita
    {
        return Berita::where('tenant_id', $tenant?->id)
            ->where('slug', $slug)
            ->where('is_published', true)
            ->firstOrFail();
    }

    private function resolveTenant(Request $request): ?Tenant
    {
        if (app()->bound('tenant')) {
            return app('tenant');
        }

        return Tenant::fromHost($request->getHost()) ?? Tenant::default();
    }
}
