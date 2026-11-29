import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { DEFAULT_LANDING_CONFIG, LandingConfig } from '@/lib/landing-config';
import { PageProps } from '@/Types';
import PageLayout from '@/Components/Layouts/PageLayout';
import {
    Globe,
    LayoutTemplate,
    Sparkles,
    Eye,
    Save,
    Check,
    AlertCircle,
    Building2,
    Plane,
    ShieldCheck,
    MessageSquare,
    Coins,
    FileCheck2,
    Calendar,
    Award,
    Plus,
    X,
    ExternalLink,
} from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/Components/ui/tabs';
import { buildSiteConfig, defaultNav } from '@/Components/Landing/SiteLayout';
import { AboutTab, BrandingTab, SocialTab, SeniorCareTab, GalleryTab, CarouselTab, NavMenuTab, OrgTab, PartnersTab, TrustTab, ContactTab, LegalDocumentsEditor, NewsTab, WhyTeamTab } from '@/Pages/Settings/LandingCmsPartials/ExtraTabs';

/** Bagian CMS dikelompokkan agar mudah dicari: tampil sebagai menu samping (desktop) atau dropdown (HP). */
const CMS_SECTIONS = [
    { title: 'Tampilan', items: [
        { value: 'menu', label: 'Menu Navbar', icon: LayoutTemplate },
        { value: 'carousel', label: 'Carousel', icon: LayoutTemplate },
        { value: 'branding', label: 'Branding', icon: Award },
        { value: 'hero', label: 'Hero & Tagline', icon: Sparkles },
        { value: 'visibility', label: 'Visibilitas Section', icon: Eye },
    ] },
    { title: 'Konten', items: [
        { value: 'about', label: 'Profil', icon: Building2 },
        { value: 'why_team', label: 'Keunggulan & Tim', icon: FileCheck2 },
        { value: 'org', label: 'Struktur Organisasi', icon: Building2 },
        { value: 'news', label: 'Berita', icon: MessageSquare },
        { value: 'trust', label: 'Testimoni & FAQ', icon: ShieldCheck },
        { value: 'senior', label: 'Layanan Ramah Lansia', icon: Award },
        { value: 'gallery', label: 'Galeri Foto', icon: LayoutTemplate },
    ] },
    { title: 'Kepercayaan', items: [
        { value: 'legalitas', label: 'Legalitas & PPIU', icon: ShieldCheck },
        { value: 'stats', label: 'Data Metrik', icon: Coins },
        { value: 'partners', label: 'Logo Mitra', icon: Plane },
    ] },
    { title: 'Kontak', items: [
        { value: 'contact', label: 'Kontak', icon: Globe },
        { value: 'social', label: 'Sosial Media', icon: MessageSquare },
    ] },
];

interface LandingCmsProps extends PageProps {
    tenant: {
        id: number;
        nama_travel: string;
        domain_atau_subdomain: string;
        logo?: string | null;
        no_telepon?: string | null;
        landing_config?: LandingConfig | null;
    } | null;
    landingConfig?: LandingConfig | null;
    status?: string;
}

export default function LandingCms({
    tenant,
    landingConfig,
    status,
}: LandingCmsProps) {
    const d = DEFAULT_LANDING_CONFIG;
    const initialConfig: LandingConfig = {
        branding: { ...d.branding, ...(landingConfig?.branding ?? {}) },
        about: { ...d.about, ...(landingConfig?.about ?? {}) },
        hero_slides: landingConfig?.hero_slides ?? [],
        nav: landingConfig?.nav ?? [],
        why_us: landingConfig?.why_us ?? d.why_us,
        testimonials: landingConfig?.testimonials ?? [],
        faq: landingConfig?.faq ?? d.faq,
        team: landingConfig?.team ?? d.team,
        org: landingConfig?.org ?? [],
        partner_logos: landingConfig?.partner_logos ?? [],
        news: landingConfig?.news ?? d.news,
        social: { ...d.social, ...(landingConfig?.social ?? {}) },
        contact: {
            ...d.contact,
            telepon: tenant?.no_telepon ?? '',
            ...(landingConfig?.contact ?? {}),
        },
        hero: {
            badge_text: landingConfig?.hero?.badge_text ?? DEFAULT_LANDING_CONFIG.hero?.badge_text,
            title: landingConfig?.hero?.title ?? DEFAULT_LANDING_CONFIG.hero?.title,
            subtitle: landingConfig?.hero?.subtitle ?? DEFAULT_LANDING_CONFIG.hero?.subtitle,
            cta_package_text: landingConfig?.hero?.cta_package_text ?? DEFAULT_LANDING_CONFIG.hero?.cta_package_text,
            cta_calc_text: landingConfig?.hero?.cta_calc_text ?? DEFAULT_LANDING_CONFIG.hero?.cta_calc_text,
        },
        stats: {
            jamaah_count: landingConfig?.stats?.jamaah_count ?? DEFAULT_LANDING_CONFIG.stats?.jamaah_count,
            satisfaction_rate: landingConfig?.stats?.satisfaction_rate ?? DEFAULT_LANDING_CONFIG.stats?.satisfaction_rate,
            on_time_rate: landingConfig?.stats?.on_time_rate ?? DEFAULT_LANDING_CONFIG.stats?.on_time_rate,
            experience_years: landingConfig?.stats?.experience_years ?? DEFAULT_LANDING_CONFIG.stats?.experience_years,
        },
        visibility: {
            hero: landingConfig?.visibility?.hero ?? DEFAULT_LANDING_CONFIG.visibility?.hero ?? true,
            search_bar: landingConfig?.visibility?.search_bar ?? DEFAULT_LANDING_CONFIG.visibility?.search_bar ?? true,
            stats: landingConfig?.visibility?.stats ?? DEFAULT_LANDING_CONFIG.visibility?.stats ?? true,
            partners: landingConfig?.visibility?.partners ?? DEFAULT_LANDING_CONFIG.visibility?.partners ?? true,
            katalog: landingConfig?.visibility?.katalog ?? DEFAULT_LANDING_CONFIG.visibility?.katalog ?? true,
            kalkulator: landingConfig?.visibility?.kalkulator ?? DEFAULT_LANDING_CONFIG.visibility?.kalkulator ?? true,
            legalitas: landingConfig?.visibility?.legalitas ?? DEFAULT_LANDING_CONFIG.visibility?.legalitas ?? true,
            testimoni: landingConfig?.visibility?.testimoni ?? DEFAULT_LANDING_CONFIG.visibility?.testimoni ?? true,
            tracking: landingConfig?.visibility?.tracking ?? DEFAULT_LANDING_CONFIG.visibility?.tracking ?? true,
            about: landingConfig?.visibility?.about ?? true,
            why_us: landingConfig?.visibility?.why_us ?? true,
            team: landingConfig?.visibility?.team ?? true,
            news: landingConfig?.visibility?.news ?? true,
            app_cta: landingConfig?.visibility?.app_cta ?? true,
            faq: landingConfig?.visibility?.faq ?? true,
            steps: landingConfig?.visibility?.steps ?? true,
            org: landingConfig?.visibility?.org ?? true,
        },
        legalitas: {
            nomor_ppiu: landingConfig?.legalitas?.nomor_ppiu ?? DEFAULT_LANDING_CONFIG.legalitas?.nomor_ppiu,
            akreditasi: landingConfig?.legalitas?.akreditasi ?? DEFAULT_LANDING_CONFIG.legalitas?.akreditasi,
            title: landingConfig?.legalitas?.title ?? DEFAULT_LANDING_CONFIG.legalitas?.title,
            subtitle: landingConfig?.legalitas?.subtitle ?? DEFAULT_LANDING_CONFIG.legalitas?.subtitle,
            documents: landingConfig?.legalitas?.documents ?? [],
            verify_url: landingConfig?.legalitas?.verify_url ?? '',
        },
        partners: {
            airlines: landingConfig?.partners?.airlines ?? DEFAULT_LANDING_CONFIG.partners?.airlines ?? [],
            hotels: landingConfig?.partners?.hotels ?? DEFAULT_LANDING_CONFIG.partners?.hotels ?? [],
        },
    };

    const [form, setForm] = useState<LandingConfig>(initialConfig);
    const [cmsTab, setCmsTab] = useState('carousel');
    // Menu otomatis memakai aturan yang sama dengan website, dari konfigurasi yang sedang diedit.
    const defaultMenu = defaultNav(buildSiteConfig(tenant ? { ...tenant, landing_config: form } : null));
    const [isSaving, setIsSaving] = useState(false);

    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [backgroundFile, setBackgroundFile] = useState<File | null>(null);
    const [slideFiles, setSlideFiles] = useState<Record<number, File>>({});
    const [slideMobileFiles, setSlideMobileFiles] = useState<Record<number, File>>({});
    const [orgFiles, setOrgFiles] = useState<Record<string, File>>({});
    const [partnerFiles, setPartnerFiles] = useState<Record<number, File>>({});
    const [galleryFiles, setGalleryFiles] = useState<Record<number, File>>({});

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        const payload = new FormData();
        payload.append('_method', 'PUT');
        payload.append('landing_config', JSON.stringify(form));
        if (logoFile) {
            payload.append('logo_file', logoFile);
        }
        if (backgroundFile) {
            payload.append('background_file', backgroundFile);
        }
        Object.entries(slideFiles).forEach(([index, file]) => payload.append(`slide_files[${index}]`, file));
        Object.entries(slideMobileFiles).forEach(([index, file]) => payload.append(`slide_mobile_files[${index}]`, file));
        Object.entries(orgFiles).forEach(([id, file]) => payload.append(`org_files[${id}]`, file));
        Object.entries(partnerFiles).forEach(([index, file]) => payload.append(`partner_files[${index}]`, file));
        Object.entries(galleryFiles).forEach(([index, file]) => payload.append(`gallery_files[${index}]`, file));
        router.post(route('settings.landing.update'), payload, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: (page) => {
                const saved = (page.props as unknown as LandingCmsProps).landingConfig;
                if (saved) {
                    setForm((prev) => ({ ...prev, branding: saved.branding, hero_slides: saved.hero_slides ?? [], org: saved.org ?? [], partner_logos: saved.partner_logos ?? [], gallery: saved.gallery ?? [] }));
                }
                setSlideFiles({});
                setSlideMobileFiles({});
                setOrgFiles({});
                setPartnerFiles({});
                setGalleryFiles({});
                setLogoFile(null);
                setBackgroundFile(null);
            },
            onFinish: () => setIsSaving(false),
        });
    };

    return (
        <PageLayout
            title="CMS Landing Page — Pengaturan Konten"
            breadcrumbParent="Pengaturan Travel"
            breadcrumbPage="CMS Landing Page"
        >
            <Head title="CMS Landing Page — Pengaturan Konten" />

            <div className="space-y-6 max-w-6xl mx-auto pb-16">
                {/* Header Banner */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card border border-border/80 p-6 rounded-3xl shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                            <LayoutTemplate className="w-7 h-7" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2.5">
                                <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
                                    CMS Landing Page
                                </h1>
                                <Badge className="bg-primary/10 text-primary border-primary/20 font-bold text-xs">
                                    {tenant?.nama_travel || 'Travel'}
                                </Badge>
                            </div>
                            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                                Kustomisasi isi teks, angka statistik, partner maskapai, dan visibilitas section di landing page utama.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <a
                            href="/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border border-border bg-card hover:bg-muted transition text-foreground"
                        >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Lihat Landing Page</span>
                        </a>

                        <Button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="rounded-xl px-5 py-2 text-xs font-bold bg-primary text-primary-foreground shadow-xs gap-1.5"
                        >
                            <Save className="w-4 h-4" />
                            <span>{isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                        </Button>
                    </div>
                </div>

                {status && (
                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2">
                        <Check className="w-4 h-4" />
                        <span>{status}</span>
                    </div>
                )}

                <form onSubmit={handleSave}>
                    <Tabs value={cmsTab} onValueChange={(v) => setCmsTab(String(v))} orientation="vertical" className="w-full flex-col gap-6 lg:flex-row lg:items-start">
                        {/* HP: pilih bagian lewat dropdown */}
                        <div className="lg:hidden">
                            <label htmlFor="cms-section" className="mb-1.5 block text-xs font-bold text-muted-foreground">Bagian yang diedit</label>
                            <select
                                id="cms-section"
                                value={cmsTab}
                                onChange={(e) => setCmsTab(e.target.value)}
                                className="w-full rounded-xl border border-border bg-background px-3.5 py-3 text-base font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                            >
                                {CMS_SECTIONS.map((group) => (
                                    <optgroup key={group.title} label={group.title}>
                                        {group.items.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                                    </optgroup>
                                ))}
                            </select>
                        </div>

                        {/* Desktop: menu samping berkelompok */}
                        <TabsList className="sticky top-20 hidden w-60 shrink-0 flex-col items-stretch gap-0.5 rounded-2xl border border-border/80 bg-card p-2 lg:flex">
                            {CMS_SECTIONS.map((group) => (
                                <React.Fragment key={group.title}>
                                    <p className="px-3 pt-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground first:pt-1">{group.title}</p>
                                    {group.items.map((item) => (
                                        <TabsTrigger
                                            key={item.value}
                                            value={item.value}
                                            className="h-9 flex-none justify-start rounded-lg px-3 text-xs font-semibold data-active:bg-primary/10 data-active:text-primary data-active:shadow-none"
                                        >
                                            <item.icon className="size-4" /> {item.label}
                                        </TabsTrigger>
                                    ))}
                                </React.Fragment>
                            ))}
                        </TabsList>
                        <div className="min-w-0 flex-1">

                        <TabsContent value="branding">
                            <BrandingTab
                                form={form}
                                setForm={setForm}
                                logoUrl={tenant?.logo}
                                onLogoFile={setLogoFile}
                                onBackgroundFile={setBackgroundFile}
                            />
                        </TabsContent>
                        <TabsContent value="menu">
                            <NavMenuTab form={form} setForm={setForm} defaultMenu={defaultMenu} />
                        </TabsContent>
                        <TabsContent value="carousel">
                            <CarouselTab
                                form={form}
                                setForm={setForm}
                                slideFiles={slideFiles}
                                setSlideFiles={setSlideFiles}
                                slideMobileFiles={slideMobileFiles}
                                setSlideMobileFiles={setSlideMobileFiles}
                            />
                        </TabsContent>
                        <TabsContent value="about">
                            <AboutTab form={form} setForm={setForm} />
                        </TabsContent>
                        <TabsContent value="why_team">
                            <WhyTeamTab form={form} setForm={setForm} />
                        </TabsContent>
                        <TabsContent value="org">
                            <OrgTab form={form} setForm={setForm} orgFiles={orgFiles} setOrgFiles={setOrgFiles} />
                        </TabsContent>
                        <TabsContent value="trust">
                            <TrustTab form={form} setForm={setForm} />
                        </TabsContent>
                        <TabsContent value="news">
                            <NewsTab form={form} setForm={setForm} />
                        </TabsContent>
                        <TabsContent value="contact">
                            <ContactTab form={form} setForm={setForm} />
                        </TabsContent>

                        {/* TAB 1: HERO & TAGLINE */}
                        <TabsContent value="hero" className="space-y-6">
                            <Card className="rounded-3xl border border-border shadow-xs">
                                <CardHeader className="pb-4">
                                    <CardTitle className="text-base font-bold">Pengaturan Hero Banner &amp; Tagline</CardTitle>
                                    <CardDescription className="text-xs">
                                        Atur teks pembuka, headline utama, dan kalimat penjelas pada bagian teratas landing page.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold text-foreground mb-1.5">
                                            Badge Text (Label di atas judul)
                                        </label>
                                        <input
                                            type="text"
                                            value={form.hero?.badge_text || ''}
                                            onChange={(e) => setForm({
                                                ...form,
                                                hero: { ...form.hero, badge_text: e.target.value },
                                            })}
                                            placeholder="Contoh: Travel Booking Engine Resmi & Terpercaya"
                                            className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-foreground mb-1.5">
                                            Headline Utama (Judul H1)
                                        </label>
                                        <textarea
                                            rows={2}
                                            value={form.hero?.title || ''}
                                            onChange={(e) => setForm({
                                                ...form,
                                                hero: { ...form.hero, title: e.target.value },
                                            })}
                                            placeholder="Wujudkan Ibadah ke Baitullah dengan Kepastian Jadwal & Layanan Prima"
                                            className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-foreground mb-1.5">
                                            Deskripsi Sub-Headline
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={form.hero?.subtitle || ''}
                                            onChange={(e) => setForm({
                                                ...form,
                                                hero: { ...form.hero, subtitle: e.target.value },
                                            })}
                                            placeholder="Pilih jadwal keberangkatan terbaik bersama..."
                                            className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                        <div>
                                            <label className="block text-xs font-bold text-foreground mb-1.5">
                                                Label Tombol CTA 1 (Katalog)
                                            </label>
                                            <input
                                                type="text"
                                                value={form.hero?.cta_package_text || ''}
                                                onChange={(e) => setForm({
                                                    ...form,
                                                    hero: { ...form.hero, cta_package_text: e.target.value },
                                                })}
                                                placeholder="Jelajahi Paket Umroh & Haji"
                                                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-foreground mb-1.5">
                                                Label Tombol CTA 2 (Simulasi)
                                            </label>
                                            <input
                                                type="text"
                                                value={form.hero?.cta_calc_text || ''}
                                                onChange={(e) => setForm({
                                                    ...form,
                                                    hero: { ...form.hero, cta_calc_text: e.target.value },
                                                })}
                                                placeholder="Simulasi Tabungan"
                                                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground"
                                            />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* TAB 2: DATA METRIK / STATS */}
                        <TabsContent value="stats" className="space-y-6">
                            <Card className="rounded-3xl border border-border shadow-xs">
                                <CardHeader className="pb-4">
                                    <CardTitle className="text-base font-bold">Data Metrik &amp; Social Proof</CardTitle>
                                    <CardDescription className="text-xs">
                                        Angka-angka pencapaian yang ditampilkan pada bar statistik di bawah Hero untuk membangun kepercayaan jamaah.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-foreground mb-1.5">
                                            Jumlah Jamaah Diberangkatkan
                                        </label>
                                        <input
                                            type="text"
                                            value={form.stats?.jamaah_count || ''}
                                            onChange={(e) => setForm({
                                                ...form,
                                                stats: { ...form.stats, jamaah_count: e.target.value },
                                            })}
                                            placeholder="5.000+"
                                            className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground font-mono"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-foreground mb-1.5">
                                            Indeks Kepuasan Jamaah
                                        </label>
                                        <input
                                            type="text"
                                            value={form.stats?.satisfaction_rate || ''}
                                            onChange={(e) => setForm({
                                                ...form,
                                                stats: { ...form.stats, satisfaction_rate: e.target.value },
                                            })}
                                            placeholder="99.8%"
                                            className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground font-mono"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-foreground mb-1.5">
                                            Tingkat Kepastian Tiket &amp; Jadwal
                                        </label>
                                        <input
                                            type="text"
                                            value={form.stats?.on_time_rate || ''}
                                            onChange={(e) => setForm({
                                                ...form,
                                                stats: { ...form.stats, on_time_rate: e.target.value },
                                            })}
                                            placeholder="100%"
                                            className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground font-mono"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-foreground mb-1.5">
                                            Lama Pengalaman / Dedikasi
                                        </label>
                                        <input
                                            type="text"
                                            value={form.stats?.experience_years || ''}
                                            onChange={(e) => setForm({
                                                ...form,
                                                stats: { ...form.stats, experience_years: e.target.value },
                                            })}
                                            placeholder="10+ Thn"
                                            className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground font-mono"
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* TAB 3: VISIBILITAS SECTION */}
                        <TabsContent value="visibility" className="space-y-6">
                            <Card className="rounded-3xl border border-border shadow-xs">
                                <CardHeader className="pb-4">
                                    <CardTitle className="text-base font-bold">Toggle On / Off Visibilitas Section</CardTitle>
                                    <CardDescription className="text-xs">
                                        Pilih section mana saja yang ingin ditampilkan atau disembunyikan di landing page publik Anda.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {[
                                        { key: 'hero', label: 'Banner Utama', desc: 'Tagline, judul, dan tombol utama.' },
                                        { key: 'stats', label: 'Angka Pencapaian', desc: 'Jumlah jamaah, pengalaman, dan kepuasan.' },
                                        { key: 'about', label: 'Profil (Prakata, Visi & Misi)', desc: 'Sambutan dan visi misi travel.' },
                                        { key: 'katalog', label: 'Katalog Paket', desc: 'Kartu paket lengkap dengan hotel, include/exclude, dan status sold.' },
                                        { key: 'search_bar', label: 'Filter Paket', desc: 'Pencarian dan filter di atas katalog paket.' },
                                        { key: 'why_us', label: 'Kenapa Memilih Kami', desc: 'Daftar keunggulan travel.' },
                                        { key: 'legalitas', label: 'Legalitas', desc: 'Izin PPIU, akreditasi, dan dokumen resmi.' },
                                        { key: 'team', label: 'Tim Kami', desc: 'Pengurus dan pembimbing ibadah.' },
                                        { key: 'app_cta', label: 'Banner Daftar via Aplikasi', desc: 'Ajakan mendaftar umrah online.' },
                                        { key: 'kalkulator', label: 'Simulasi Tabungan', desc: 'Hitung estimasi cicilan per bulan.' },
                                        { key: 'news', label: 'Berita Terkini', desc: 'Kabar dan kegiatan terbaru.' },
                                        { key: 'org', label: 'Struktur Organisasi', desc: 'Bagan organisasi di menu profil (tampil bila sudah diisi).' },
                                        { key: 'steps', label: 'Cara Daftar', desc: 'Empat langkah pendaftaran umrah.' },
                                        { key: 'testimoni', label: 'Testimoni Jamaah', desc: 'Tampil bila sudah ada testimoni yang diisi.' },
                                        { key: 'faq', label: 'Tanya Jawab (FAQ)', desc: 'Pertanyaan yang sering diajukan calon jamaah.' },
                                        { key: 'tracking', label: 'Cek Status Pendaftaran', desc: 'Form cek kode pendaftaran / invoice.' },
                                        { key: 'partners', label: 'Logo Mitra', desc: 'Deretan logo mitra resmi (tampil bila sudah diunggah).' },
                                    ].map((sec) => {
                                        const isChecked = form.visibility?.[sec.key as keyof typeof form.visibility] ?? true;
                                        return (
                                            <div
                                                key={sec.key}
                                                onClick={() => setForm({
                                                    ...form,
                                                    visibility: {
                                                        ...form.visibility,
                                                        [sec.key]: !isChecked,
                                                    },
                                                })}
                                                className={`p-4 rounded-2xl border flex items-center justify-between gap-4 cursor-pointer transition-all ${
                                                    isChecked
                                                        ? 'bg-primary/5 border-primary/30'
                                                        : 'bg-muted/20 border-border opacity-60'
                                                }`}
                                            >
                                                <div className="space-y-0.5">
                                                    <div className="font-bold text-xs sm:text-sm text-foreground flex items-center gap-2">
                                                        <span>{sec.label}</span>
                                                        {isChecked ? (
                                                            <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-[10px] font-bold">
                                                                Aktif / Tampil
                                                            </Badge>
                                                        ) : (
                                                            <Badge variant="outline" className="text-muted-foreground text-[10px]">
                                                                Disembunyikan
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">{sec.desc}</p>
                                                </div>

                                                <div className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all ${
                                                    isChecked
                                                        ? 'bg-primary border-primary text-primary-foreground'
                                                        : 'bg-background border-border text-transparent'
                                                }`}>
                                                    <Check className="w-3.5 h-3.5" />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* TAB 4: LEGALITAS & PPIU */}
                        <TabsContent value="legalitas" className="space-y-6">
                            <LegalDocumentsEditor form={form} setForm={setForm} />
                            <Card className="rounded-3xl border border-border shadow-xs">
                                <CardHeader className="pb-4">
                                    <CardTitle className="text-base font-bold">Informasi Legalitas &amp; PPIU</CardTitle>
                                    <CardDescription className="text-xs">
                                        Data izin kementerian agama dan akreditasi resmi yang ditampilkan pada section 5 Pasti Umrah dan footer.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-foreground mb-1.5">
                                                Nomor Izin PPIU Kemenag
                                            </label>
                                            <input
                                                type="text"
                                                value={form.legalitas?.nomor_ppiu || ''}
                                                onChange={(e) => setForm({
                                                    ...form,
                                                    legalitas: { ...form.legalitas, nomor_ppiu: e.target.value },
                                                })}
                                                placeholder="Contoh: Izin PPIU No. 912/2021"
                                                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-foreground mb-1.5">
                                                Status Akreditasi
                                            </label>
                                            <input
                                                type="text"
                                                value={form.legalitas?.akreditasi || ''}
                                                onChange={(e) => setForm({
                                                    ...form,
                                                    legalitas: { ...form.legalitas, akreditasi: e.target.value },
                                                })}
                                                placeholder="Contoh: Akreditasi A Kemenag"
                                                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-foreground mb-1.5">
                                            Judul Section Legalitas
                                        </label>
                                        <input
                                            type="text"
                                            value={form.legalitas?.title || ''}
                                            onChange={(e) => setForm({
                                                ...form,
                                                legalitas: { ...form.legalitas, title: e.target.value },
                                            })}
                                            placeholder="Komitmen Standar Gerakan 5 Pasti Umrah"
                                            className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-foreground mb-1.5">
                                            Deskripsi / Keterangan Legalitas
                                        </label>
                                        <textarea
                                            rows={2}
                                            value={form.legalitas?.subtitle || ''}
                                            onChange={(e) => setForm({
                                                ...form,
                                                legalitas: { ...form.legalitas, subtitle: e.target.value },
                                            })}
                                            placeholder="Kami menjunjung tinggi perlindungan dan kepastian hukum ibadah bagi seluruh jamaah."
                                            className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground"
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="senior">
                            <SeniorCareTab form={form} setForm={setForm} />
                        </TabsContent>
                        <TabsContent value="gallery">
                            <GalleryTab form={form} setForm={setForm} galleryFiles={galleryFiles} setGalleryFiles={setGalleryFiles} />
                        </TabsContent>

                        <TabsContent value="partners">
                            <PartnersTab form={form} setForm={setForm} partnerFiles={partnerFiles} setPartnerFiles={setPartnerFiles} />
                        </TabsContent>
                        </div>
                    </Tabs>

                    <div className="mt-6 flex justify-end">
                        <Button
                            type="submit"
                            disabled={isSaving}
                            className="rounded-xl px-6 py-2.5 text-xs font-bold bg-primary text-primary-foreground shadow-sm gap-2"
                        >
                            <Save className="w-4 h-4" />
                            <span>{isSaving ? 'Menyimpan Konfigurasi...' : 'Simpan Seluruh Pengaturan CMS'}</span>
                        </Button>
                    </div>
                </form>
            </div>
        </PageLayout>
    );
}
