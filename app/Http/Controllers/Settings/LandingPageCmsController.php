<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class LandingPageCmsController extends Controller
{
    /**
     * Peran yang boleh mengelola konten landing page (selaras dengan menu CMS).
     *
     * @var array<int, string>
     */
    private const MANAGER_ROLES = ['owner_travel', 'super_admin_master'];

    private function authorizeManager(Request $request): void
    {
        abort_unless(in_array($request->user()->role, self::MANAGER_ROLES, true), 403, 'Hanya owner yang dapat mengelola landing page.');
    }

    /**
     * Display the Landing Page CMS editor screen.
     */
    public function index(Request $request): Response
    {
        $this->authorizeManager($request);

        $tenant = $request->user()->tenant;

        return Inertia::render('Settings/LandingCms', [
            'tenant' => $tenant,
            'landingConfig' => $tenant?->landing_config ?? [],
            'status' => session('status'),
        ]);
    }

    /**
     * Update the tenant landing page configuration.
     */
    public function update(Request $request): RedirectResponse
    {
        $this->authorizeManager($request);

        $tenant = $request->user()->tenant;

        if (! $tenant) {
            return back()->with('error', 'Tenant tidak ditemukan.');
        }

        // Form dengan unggahan file mengirim landing_config sebagai string JSON.
        if (is_string($request->input('landing_config'))) {
            $request->merge(['landing_config' => json_decode($request->input('landing_config'), true)]);
        }

        $request->validate([
            'logo_file' => 'nullable|image|mimes:jpeg,png,jpg,svg,webp|max:2048',
            'background_file' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'landing_config' => 'required|array',
            'landing_config.branding' => 'nullable|array',
            'landing_config.branding.tagline' => 'nullable|string|max:255',
            'landing_config.branding.background_image' => 'nullable|string|max:1000',
            'landing_config.branding.cta_app_title' => 'nullable|string|max:255',
            'landing_config.branding.cta_app_subtitle' => 'nullable|string|max:500',
            'landing_config.branding.app_link' => 'nullable|string|max:1000',
            'landing_config.hero_slides' => 'nullable|array|max:8',
            'landing_config.hero_slides.*.gambar' => 'nullable|string|max:1000',
            'landing_config.hero_slides.*.judul' => 'nullable|string|max:255',
            'landing_config.hero_slides.*.subjudul' => 'nullable|string|max:500',
            'landing_config.hero_slides.*.link' => ['nullable', 'string', 'max:1000', 'regex:/^(\/|https?:\/\/)/'],
            'landing_config.legalitas.verify_url' => ['nullable', 'string', 'max:1000', 'regex:/^https?:\/\//'],
            'landing_config.testimonials' => 'nullable|array|max:30',
            'landing_config.testimonials.*.nama' => 'nullable|string|max:120',
            'landing_config.testimonials.*.kota' => 'nullable|string|max:120',
            'landing_config.testimonials.*.tahun' => 'nullable|string|max:20',
            'landing_config.testimonials.*.isi' => 'nullable|string|max:1500',
            'landing_config.testimonials.*.foto' => 'nullable|string|max:1000',
            'landing_config.faq' => 'nullable|array|max:30',
            'landing_config.faq.*.q' => 'nullable|string|max:255',
            'landing_config.faq.*.a' => 'nullable|string|max:3000',
            'landing_config.visibility.testimoni' => 'nullable|boolean',
            'landing_config.visibility.faq' => 'nullable|boolean',
            'landing_config.visibility.steps' => 'nullable|boolean',
            'landing_config.org' => 'nullable|array|max:150',
            'landing_config.org.*.id' => 'required|string|max:40',
            'landing_config.org.*.nama' => 'nullable|string|max:120',
            'landing_config.org.*.jabatan' => 'nullable|string|max:120',
            'landing_config.org.*.foto' => 'nullable|string|max:1000',
            'landing_config.org.*.parent' => 'nullable|string|max:40',
            'landing_config.visibility.org' => 'nullable|boolean',
            'landing_config.nav' => 'nullable|array|max:10',
            'landing_config.nav.*.label' => 'required|string|max:60',
            'landing_config.nav.*.href' => ['nullable', 'string', 'max:1000', 'regex:/^(\/|https?:\/\/|mailto:|tel:)/'],
            'landing_config.nav.*.children' => 'nullable|array|max:10',
            'landing_config.nav.*.children.*.label' => 'required|string|max:60',
            'landing_config.nav.*.children.*.href' => ['required', 'string', 'max:1000', 'regex:/^(\/|https?:\/\/|mailto:|tel:)/'],
            'landing_config.nav.*.children.*.description' => 'nullable|string|max:160',
            'slide_files' => 'nullable|array|max:8',
            'slide_files.*' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'landing_config.hero_slides.*.gambar_mobile' => 'nullable|string|max:1000',
            'slide_mobile_files' => 'nullable|array|max:8',
            'slide_mobile_files.*' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'org_files' => 'nullable|array|max:150',
            'org_files.*' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'landing_config.about' => 'nullable|array',
            'landing_config.about.prakata' => 'nullable|string|max:5000',
            'landing_config.about.visi' => 'nullable|string|max:2000',
            'landing_config.about.misi' => 'nullable|array',
            'landing_config.about.misi.*' => 'nullable|string|max:500',
            'landing_config.legalitas.documents' => 'nullable|array',
            'landing_config.legalitas.documents.*.nama' => 'nullable|string|max:255',
            'landing_config.legalitas.documents.*.nomor' => 'nullable|string|max:255',
            'landing_config.why_us' => 'nullable|array',
            'landing_config.why_us.*.title' => 'nullable|string|max:255',
            'landing_config.why_us.*.description' => 'nullable|string|max:1000',
            'landing_config.team' => 'nullable|array',
            'landing_config.team.*.nama' => 'nullable|string|max:255',
            'landing_config.team.*.jabatan' => 'nullable|string|max:255',
            'landing_config.team.*.foto' => 'nullable|string|max:1000',
            'landing_config.news' => 'nullable|array',
            'landing_config.news.*.judul' => 'nullable|string|max:255',
            'landing_config.news.*.tanggal' => 'nullable|string|max:50',
            'landing_config.news.*.ringkasan' => 'nullable|string|max:2000',
            'landing_config.news.*.gambar' => 'nullable|string|max:1000',
            'landing_config.news.*.link' => 'nullable|string|max:1000',
            'landing_config.social' => 'nullable|array',
            'landing_config.social.*' => ['nullable', 'string', 'max:500', 'regex:/^(https?:\/\/\S+|@?[\w.\-]+|\+?[\d\s\-]+)$/'],
            'landing_config.contact' => 'nullable|array',
            'landing_config.contact.telepon' => 'nullable|string|max:50',
            'landing_config.contact.email' => 'nullable|string|max:255',
            'landing_config.contact.alamat' => 'nullable|string|max:1000',
            'landing_config.contact.maps_url' => 'nullable|string|max:1000',
            'landing_config.visibility.about' => 'nullable|boolean',
            'landing_config.visibility.why_us' => 'nullable|boolean',
            'landing_config.visibility.team' => 'nullable|boolean',
            'landing_config.visibility.news' => 'nullable|boolean',
            'landing_config.visibility.app_cta' => 'nullable|boolean',
            'landing_config.hero' => 'nullable|array',
            'landing_config.hero.badge_text' => 'nullable|string|max:255',
            'landing_config.hero.title' => 'nullable|string|max:500',
            'landing_config.hero.subtitle' => 'nullable|string|max:1000',
            'landing_config.hero.cta_package_text' => 'nullable|string|max:100',
            'landing_config.hero.cta_calc_text' => 'nullable|string|max:100',
            'landing_config.stats' => 'nullable|array',
            'landing_config.stats.jamaah_count' => 'nullable|string|max:50',
            'landing_config.stats.satisfaction_rate' => 'nullable|string|max:50',
            'landing_config.stats.on_time_rate' => 'nullable|string|max:50',
            'landing_config.stats.experience_years' => 'nullable|string|max:50',
            'landing_config.visibility' => 'nullable|array',
            'landing_config.visibility.hero' => 'nullable|boolean',
            'landing_config.visibility.search_bar' => 'nullable|boolean',
            'landing_config.visibility.stats' => 'nullable|boolean',
            'landing_config.visibility.partners' => 'nullable|boolean',
            'landing_config.visibility.katalog' => 'nullable|boolean',
            'landing_config.visibility.kalkulator' => 'nullable|boolean',
            'landing_config.visibility.legalitas' => 'nullable|boolean',
            'landing_config.visibility.testimoni' => 'nullable|boolean',
            'landing_config.visibility.tracking' => 'nullable|boolean',
            'landing_config.legalitas' => 'nullable|array',
            'landing_config.legalitas.nomor_ppiu' => 'nullable|string|max:255',
            'landing_config.legalitas.akreditasi' => 'nullable|string|max:100',
            'landing_config.legalitas.title' => 'nullable|string|max:255',
            'landing_config.legalitas.subtitle' => 'nullable|string|max:500',
            'landing_config.partner_logos' => 'nullable|array|max:40',
            'landing_config.partner_logos.*.nama' => 'nullable|string|max:120',
            'landing_config.partner_logos.*.logo' => 'nullable|string|max:1000',
            'landing_config.partner_logos.*.link' => ['nullable', 'string', 'max:1000', 'regex:/^https?:\/\//'],
            'partner_files' => 'nullable|array|max:40',
            // SVG sengaja ditolak: file SVG bisa memuat skrip dan disajikan dari domain yang sama.
            'partner_files.*' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:1024',
            'landing_config.senior_care' => 'nullable|array|max:12',
            'landing_config.senior_care.*.judul' => 'nullable|string|max:120',
            'landing_config.senior_care.*.deskripsi' => 'nullable|string|max:400',
            'landing_config.gallery' => 'nullable|array|max:40',
            'landing_config.gallery.*.gambar' => 'nullable|string|max:1000',
            'landing_config.gallery.*.keterangan' => 'nullable|string|max:200',
            'gallery_files' => 'nullable|array|max:40',
            'gallery_files.*' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:4096',
            'landing_config.partners' => 'nullable|array',
            'landing_config.partners.airlines' => 'nullable|array',
            'landing_config.partners.hotels' => 'nullable|array',
        ]);

        $config = $request->input('landing_config');
        $updates = [];

        if ($request->hasFile('background_file')) {
            $path = $request->file('background_file')->store("tenants/{$tenant->id}/landing", 'public');
            $config['branding']['background_image'] = Storage::url($path);
        }

        foreach (['slide_files' => 'gambar', 'slide_mobile_files' => 'gambar_mobile'] as $input => $field) {
            foreach ($request->file($input, []) as $index => $file) {
                if (isset($config['hero_slides'][$index])) {
                    $config['hero_slides'][$index][$field] = Storage::url($file->store("tenants/{$tenant->id}/landing/slides", 'public'));
                }
            }
        }

        foreach ($request->file('gallery_files', []) as $index => $file) {
            if (isset($config['gallery'][$index])) {
                $config['gallery'][$index]['gambar'] = Storage::url($file->store("tenants/{$tenant->id}/landing/gallery", 'public'));
            }
        }

        foreach ($request->file('partner_files', []) as $index => $file) {
            if (isset($config['partner_logos'][$index])) {
                $config['partner_logos'][$index]['logo'] = Storage::url($file->store("tenants/{$tenant->id}/landing/partners", 'public'));
            }
        }

        foreach ($request->file('org_files', []) as $memberId => $file) {
            foreach ($config['org'] ?? [] as $index => $member) {
                if (($member['id'] ?? null) === $memberId) {
                    $config['org'][$index]['foto'] = Storage::url($file->store("tenants/{$tenant->id}/landing/org", 'public'));
                }
            }
        }

        if ($request->hasFile('logo_file')) {
            $updates['logo'] = Storage::url($request->file('logo_file')->store('tenants/logos', 'public'));
        }

        $tenant->update($updates + ['landing_config' => $config]);

        return back()
            ->with('status', 'Konfigurasi CMS Landing Page berhasil disimpan.')
            ->with('success', 'Konfigurasi CMS Landing Page berhasil disimpan.');
    }
}
