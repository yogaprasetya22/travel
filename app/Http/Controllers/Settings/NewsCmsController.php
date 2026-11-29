<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Models\Berita;
use App\Models\BeritaKomentar;
use App\Models\Tenant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HtmlSanitizer\HtmlSanitizer;
use Symfony\Component\HtmlSanitizer\HtmlSanitizerConfig;

/**
 * Kelola berita website dan balas komentar pembaca.
 */
class NewsCmsController extends Controller
{
    private const MANAGER_ROLES = ['owner_travel', 'admin_travel', 'super_admin_master'];

    public function index(Request $request): Response
    {
        $tenant = $this->tenant($request);

        $berita = Berita::where('tenant_id', $tenant->id)
            ->withCount(['likes', 'komentar'])
            ->withCount(['komentar as komentar_belum_dibalas_count' => fn ($q) => $q->whereNull('balasan')->where('is_hidden', false)])
            ->orderByDesc('tanggal')
            ->orderByDesc('id')
            ->get();

        $komentar = BeritaKomentar::whereIn('berita_id', $berita->pluck('id'))
            ->with('berita:id,judul,slug')
            ->latest()
            ->limit(200)
            ->get();

        return Inertia::render('Settings/NewsCms', [
            'berita' => $berita,
            'komentar' => $komentar,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $tenant = $this->tenant($request);
        $data = $this->validated($request);

        $berita = new Berita($data);
        $berita->tenant_id = $tenant->id;
        $berita->slug = Berita::uniqueSlug($tenant->id, $data['judul']);
        $berita->gambar = $this->storeImage($request, $tenant);
        $berita->save();

        return back()->with('success', 'Berita berhasil diterbitkan.');
    }

    public function update(Request $request, Berita $berita): RedirectResponse
    {
        $tenant = $this->tenant($request);
        abort_unless($berita->tenant_id === $tenant->id, 404);
        $data = $this->validated($request);

        if ($data['judul'] !== $berita->judul) {
            $berita->slug = Berita::uniqueSlug($tenant->id, $data['judul'], $berita->id);
        }
        $berita->fill($data);
        if ($request->boolean('hapus_gambar')) {
            $berita->gambar = null;
        }
        $berita->gambar = $this->storeImage($request, $tenant) ?? $berita->gambar;
        $berita->save();

        return back()->with('success', 'Berita berhasil diperbarui.');
    }

    public function destroy(Request $request, Berita $berita): RedirectResponse
    {
        abort_unless($berita->tenant_id === $this->tenant($request)->id, 404);
        $berita->delete();

        return back()->with('success', 'Berita dihapus.');
    }

    /**
     * Simpan balasan admin dan/atau sembunyikan komentar dari publik.
     */
    public function reply(Request $request, BeritaKomentar $komentar): RedirectResponse
    {
        abort_unless($komentar->berita->tenant_id === $this->tenant($request)->id, 404);

        $validated = $request->validate([
            'balasan' => ['nullable', 'string', 'max:2000'],
            'is_hidden' => ['sometimes', 'boolean'],
        ]);

        if (array_key_exists('balasan', $validated)) {
            $reply = trim((string) $validated['balasan']);
            $komentar->balasan = $reply !== '' ? strip_tags($reply) : null;
            $komentar->dibalas_oleh = $reply !== '' ? $request->user()->id : null;
            $komentar->dibalas_at = $reply !== '' ? now() : null;
        }
        if (array_key_exists('is_hidden', $validated)) {
            $komentar->is_hidden = $validated['is_hidden'];
        }
        $komentar->save();

        return back()->with('success', 'Komentar diperbarui.');
    }

    public function destroyComment(Request $request, BeritaKomentar $komentar): RedirectResponse
    {
        abort_unless($komentar->berita->tenant_id === $this->tenant($request)->id, 404);
        $komentar->delete();

        return back()->with('success', 'Komentar dihapus.');
    }

    /**
     * @return array{judul: string, ringkasan: ?string, isi: ?string, tanggal: ?string, is_published: bool, komentar_aktif: bool}
     */
    private function validated(Request $request): array
    {
        $data = $request->validate([
            'judul' => ['required', 'string', 'max:200'],
            'ringkasan' => ['nullable', 'string', 'max:500'],
            'isi' => ['nullable', 'string', 'max:200000'],
            'tanggal' => ['nullable', 'date'],
            'is_published' => ['sometimes', 'boolean'],
            'komentar_aktif' => ['sometimes', 'boolean'],
            'gambar_file' => ['nullable', 'image', 'mimes:jpeg,png,webp', 'max:4096'],
            'hapus_gambar' => ['sometimes', 'boolean'],
        ]);

        return [
            'judul' => $data['judul'],
            'ringkasan' => $data['ringkasan'] ?? null,
            'isi' => isset($data['isi']) ? $this->sanitize($data['isi']) : null,
            'tanggal' => $data['tanggal'] ?? now()->toDateString(),
            'is_published' => $request->boolean('is_published', true),
            'komentar_aktif' => $request->boolean('komentar_aktif', true),
        ];
    }

    /**
     * Unggah gambar yang disisipkan di tengah isi berita (editor), kembalikan URL-nya.
     */
    public function uploadImage(Request $request): JsonResponse
    {
        $tenant = $this->tenant($request);
        $request->validate(['image' => ['required', 'image', 'mimes:jpeg,png,webp', 'max:4096']]);

        return response()->json([
            'url' => Storage::url($request->file('image')->store("tenants/{$tenant->id}/landing/news/content", 'public')),
        ]);
    }

    /**
     * Isi berita berupa HTML dari editor; hanya tag aman yang dipertahankan (tanpa script, style, atau event handler).
     */
    private function sanitize(string $html): string
    {
        $config = (new HtmlSanitizerConfig)
            ->allowSafeElements()
            ->allowLinkSchemes(['https', 'http', 'mailto', 'tel'])
            ->allowRelativeLinks()
            ->allowMediaSchemes(['https', 'http'])
            ->allowRelativeMedias()
            ->forceAttribute('a', 'rel', 'noopener noreferrer')
            ->withMaxInputLength(200000);

        return (new HtmlSanitizer($config))->sanitize($html);
    }

    private function storeImage(Request $request, Tenant $tenant): ?string
    {
        if (! $request->hasFile('gambar_file')) {
            return null;
        }

        return Storage::url($request->file('gambar_file')->store("tenants/{$tenant->id}/landing/news", 'public'));
    }

    private function tenant(Request $request): Tenant
    {
        abort_unless(in_array($request->user()->role, self::MANAGER_ROLES, true), 403, 'Anda tidak memiliki akses untuk mengelola berita.');

        return $request->user()->tenant ?? abort(404, 'Tenant tidak ditemukan.');
    }
}
