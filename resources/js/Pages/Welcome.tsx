import React, { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import themeData from '@/lib/theme-colors.json';
import { PageProps } from '@/Types';
import {
    ArrowRight,
    Award,
    Calculator,
    CheckCircle2,
    FileCheck2,
    Mail,
    MapPin,
    Menu,
    MessageCircle,
    Phone,
    Search,
    ShieldCheck,
    Smartphone,
    X,
} from 'lucide-react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import { LandingConfig, DEFAULT_LANDING_CONFIG } from '@/Pages/Settings/LandingCms';
import { LandingPackage, PackageCard, PackageDetailDialog, formatDate, rupiah } from '@/Components/Landing/PackageDetail';

interface TenantItem {
    id: number;
    nama_travel: string;
    no_telepon?: string | null;
    theme_name?: string | null;
    logo?: string | null;
    is_docs_enabled?: boolean;
    landing_config?: LandingConfig | null;
}

interface Props extends PageProps {
    tenant?: TenantItem | null;
    packages: LandingPackage[];
    canLogin?: boolean;
}

/** Ornamen geometris bintang delapan khas seni Islam, dipakai sebagai latar halus. */
const ISLAMIC_PATTERN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cg fill='none' stroke='%23d4a72c' stroke-opacity='0.18' stroke-width='1'%3E%3Cpath d='M40 4l10 26 26 10-26 10-10 26-10-26L4 40l26-10z'/%3E%3Crect x='22' y='22' width='36' height='36' transform='rotate(45 40 40)'/%3E%3C/g%3E%3C/svg%3E")`;

function InstagramIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
        </svg>
    );
}

function FacebookIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
            <path d="M14 8.5V6.8c0-.8.5-1 1-1h2.5V2h-3.4C10.6 2 10 4.6 10 6.3v2.2H7.5V12H10v10h4V12h3l.5-3.5H14z" />
        </svg>
    );
}

function YoutubeIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
            <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.75 15.02V8.98L15.5 12l-5.75 3.02z" />
        </svg>
    );
}

function TikTokIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
            <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" />
        </svg>
    );
}

function SectionHeading({ eyebrow, title, subtitle, light = false }: { eyebrow: string; title: string; subtitle?: string; light?: boolean }) {
    return (
        <div className="max-w-2xl mx-auto text-center mb-12">
            <p className="text-xs font-bold tracking-[0.25em] uppercase text-accent mb-3">{eyebrow}</p>
            <h2 className={`text-3xl md:text-4xl font-bold leading-tight ${light ? 'text-white' : 'text-foreground'}`}>{title}</h2>
            <div className="mx-auto mt-4 h-0.5 w-16 bg-accent" />
            {subtitle && <p className={`mt-4 text-base ${light ? 'text-white/75' : 'text-muted-foreground'}`}>{subtitle}</p>}
        </div>
    );
}

export default function Welcome({ auth, tenant, packages = [], canLogin = true }: Props) {
    const travelName = tenant?.nama_travel || 'Travel Umrah';
    const brandShort = travelName.split(' ')[0];

    const cfg = useMemo(() => {
        const raw = tenant?.landing_config ?? {};
        const d = DEFAULT_LANDING_CONFIG;
        return {
            branding: { ...d.branding, ...(raw.branding ?? {}) },
            hero: { ...d.hero, ...(raw.hero ?? {}) },
            stats: { ...d.stats, ...(raw.stats ?? {}) },
            visibility: { ...d.visibility, ...(raw.visibility ?? {}) },
            about: { ...d.about, ...(raw.about ?? {}) },
            legalitas: { ...d.legalitas, ...(raw.legalitas ?? {}) },
            why_us: (raw.why_us?.length ? raw.why_us : d.why_us) ?? [],
            team: raw.team ?? [],
            news: raw.news ?? [],
            social: { ...d.social, ...(raw.social ?? {}) },
            contact: { ...d.contact, ...(raw.contact ?? {}) },
            partners: {
                airlines: raw.partners?.airlines?.length ? raw.partners.airlines : d.partners?.airlines ?? [],
                hotels: raw.partners?.hotels?.length ? raw.partners.hotels : d.partners?.hotels ?? [],
            },
        };
    }, [tenant?.landing_config]);

    const show = (key: keyof NonNullable<LandingConfig['visibility']>) => cfg.visibility[key] !== false;

    const phone = cfg.contact.telepon || tenant?.no_telepon || '';
    const waNumber = phone.replace(/[^0-9]/g, '').replace(/^0/, '62');
    const waUrl = waNumber
        ? `https://wa.me/${waNumber}?text=${encodeURIComponent(`Assalamu'alaikum ${travelName}, saya ingin konsultasi paket umrah.`)}`
        : null;
    const registerUrl = route('public.register');
    const appUrl = cfg.branding.app_link || registerUrl;

    const themeStyle = (themeData.themes[(tenant?.theme_name as keyof typeof themeData.themes) || 'islami']?.variables ??
        themeData.themes.islami.variables) as React.CSSProperties;

    // --- Navigasi ---
    const [mobileOpen, setMobileOpen] = useState(false);
    const navItems = [
        { href: '#beranda', label: 'Beranda', visible: true },
        { href: '#profil', label: brandShort, visible: show('about') },
        { href: '#legalitas', label: 'Legalitas', visible: show('legalitas') },
        { href: '#kenapa', label: `Kenapa ${brandShort}`, visible: show('why_us') },
        { href: '#tim', label: `Tim ${brandShort}`, visible: show('team') && cfg.team.length > 0 },
        { href: '#paket', label: 'Paket', visible: show('katalog') },
        { href: '#berita', label: 'Berita', visible: show('news') && cfg.news.length > 0 },
        { href: '#kontak', label: 'Kontak', visible: true },
    ].filter((n) => n.visible);

    // --- Katalog ---
    const [selectedPackage, setSelectedPackage] = useState<LandingPackage | null>(null);
    const [query, setQuery] = useState('');
    const [hideSold, setHideSold] = useState(false);
    const filteredPackages = useMemo(
        () =>
            packages.filter((p) => {
                if (hideSold && p.is_sold) {
                    return false;
                }
                const q = query.trim().toLowerCase();
                return !q || p.nama_paket.toLowerCase().includes(q) || (p.deskripsi ?? '').toLowerCase().includes(q);
            }),
        [packages, query, hideSold],
    );

    // --- Simulasi tabungan ---
    const [calcPackageId, setCalcPackageId] = useState<number>(packages[0]?.id ?? 0);
    const [calcDp, setCalcDp] = useState(5000000);
    const [calcTenor, setCalcTenor] = useState(12);
    const calcPrice = packages.find((p) => p.id === calcPackageId)?.harga ?? 0;
    const monthly = Math.ceil(Math.max(0, calcPrice - calcDp) / (calcTenor || 1));

    // --- Cek status ---
    const [trackCode, setTrackCode] = useState('');
    const [trackPin, setTrackPin] = useState('');
    const submitTracking = (e: React.FormEvent) => {
        e.preventDefault();
        if (trackCode.trim()) {
            router.visit(route('public.tracking', { code: trackCode.trim(), pin: trackPin.trim() }));
        }
    };

    const socials = [
        { key: 'instagram', url: cfg.social.instagram, icon: InstagramIcon, label: 'Instagram' },
        { key: 'facebook', url: cfg.social.facebook, icon: FacebookIcon, label: 'Facebook' },
        { key: 'youtube', url: cfg.social.youtube, icon: YoutubeIcon, label: 'YouTube' },
        { key: 'tiktok', url: cfg.social.tiktok, icon: TikTokIcon, label: 'TikTok' },
    ].filter((s) => s.url);

    const Logo = ({ light = false }: { light?: boolean }) =>
        tenant?.logo ? (
            <img src={tenant.logo} alt={travelName} className="h-10 w-auto object-contain" />
        ) : (
            <ApplicationLogo className={`h-9 w-auto fill-current ${light ? 'text-white' : 'text-primary'}`} />
        );

    const inputClass = 'w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30';

    return (
        <div className="min-h-screen bg-background text-foreground font-sans scroll-smooth" style={themeStyle}>
            <Head title={`${travelName} — ${cfg.branding.tagline}`} />

            {/* ============ NAVBAR ============ */}
            <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                    <a href="#beranda" className="flex items-center gap-2.5 min-w-0">
                        <Logo />
                        <span className="font-bold text-primary truncate hidden sm:block">{travelName}</span>
                    </a>

                    <nav className="hidden lg:flex items-center gap-1" aria-label="Menu utama">
                        {navItems.map((n) => (
                            <a key={n.href} href={n.href} className="px-3 py-2 rounded-lg text-sm font-medium text-foreground/80 hover:text-primary hover:bg-primary/5">
                                {n.label}
                            </a>
                        ))}
                    </nav>

                    <div className="flex items-center gap-2">
                        {canLogin && (
                            <Link
                                href={auth?.user ? route('dashboard') : route('login')}
                                className="hidden sm:inline-flex px-4 py-2 rounded-xl text-sm font-semibold text-primary border border-primary/30 hover:bg-primary/5"
                            >
                                {auth?.user ? 'Dashboard' : 'Masuk'}
                            </Link>
                        )}
                        <Link href={registerUrl} className="hidden sm:inline-flex px-4 py-2 rounded-xl text-sm font-semibold bg-primary text-primary-foreground hover:opacity-90">
                            Daftar Umrah
                        </Link>
                        <button type="button" className="lg:hidden p-2 rounded-lg hover:bg-muted" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Buka menu">
                            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                {mobileOpen && (
                    <nav className="lg:hidden border-t border-border bg-background px-4 py-3 flex flex-col" aria-label="Menu utama mobile">
                        {navItems.map((n) => (
                            <a key={n.href} href={n.href} onClick={() => setMobileOpen(false)} className="py-3 text-base font-medium border-b border-border/60 last:border-0">
                                {n.label}
                            </a>
                        ))}
                        <div className="grid grid-cols-2 gap-2 pt-3">
                            {canLogin && (
                                <Link href={auth?.user ? route('dashboard') : route('login')} className="text-center py-3 rounded-xl font-semibold border border-primary/30 text-primary">
                                    {auth?.user ? 'Dashboard' : 'Masuk'}
                                </Link>
                            )}
                            <Link href={registerUrl} className="text-center py-3 rounded-xl font-semibold bg-primary text-primary-foreground">
                                Daftar Umrah
                            </Link>
                        </div>
                    </nav>
                )}
            </header>

            {/* ============ HERO ============ */}
            {show('hero') && (
                <section id="beranda" className="relative overflow-hidden bg-primary text-white scroll-mt-16">
                    {cfg.branding.background_image && (
                        <img src={cfg.branding.background_image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
                    )}
                    <div className="absolute inset-0" style={{ backgroundImage: ISLAMIC_PATTERN }} />
                    <div className="absolute inset-0 bg-gradient-to-b from-primary/40 via-primary/70 to-primary" />

                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-28 text-center">
                        <p className="text-sm text-white/80 mb-3">{cfg.hero.badge_text}</p>
                        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-[1.1]">
                            {(cfg.branding.tagline ?? '').split(' ').map((word, i, arr) => (
                                <span key={i} className={i === arr.length - 1 ? 'text-accent' : ''}>
                                    {word}{i < arr.length - 1 ? ' ' : ''}
                                </span>
                            ))}
                        </h1>
                        <p className="mt-6 max-w-2xl mx-auto text-lg text-white/85">{cfg.hero.subtitle}</p>
                        <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
                            <a href="#paket" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-accent text-accent-foreground font-bold text-base hover:brightness-105">
                                {cfg.hero.cta_package_text || 'Lihat Paket Umrah'} <ArrowRight className="w-5 h-5" />
                            </a>
                            {waUrl && (
                                <a href={waUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl border border-white/40 text-white font-semibold hover:bg-white/10">
                                    <MessageCircle className="w-5 h-5" /> Konsultasi via WhatsApp
                                </a>
                            )}
                        </div>
                    </div>

                    {show('stats') && (
                        <div className="relative border-t border-white/15 bg-black/10">
                            <dl className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 divide-x divide-white/15">
                                {[
                                    { label: 'Jamaah diberangkatkan', value: cfg.stats.jamaah_count },
                                    { label: 'Tahun pengalaman', value: cfg.stats.experience_years },
                                    { label: 'Tingkat kepuasan', value: cfg.stats.satisfaction_rate },
                                    { label: 'Tepat jadwal', value: cfg.stats.on_time_rate },
                                ].map((s) => (
                                    <div key={s.label} className="py-6 text-center">
                                        <dt className="text-xs text-white/70">{s.label}</dt>
                                        <dd className="text-2xl md:text-3xl font-black text-accent">{s.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    )}
                </section>
            )}

            {/* ============ PROFIL (PRAKATA, VISI & MISI) ============ */}
            {show('about') && (
                <section id="profil" className="py-20 scroll-mt-16">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6">
                        <SectionHeading eyebrow={`Tentang ${brandShort}`} title="Prakata, Visi & Misi" />
                        <div className="grid lg:grid-cols-5 gap-8">
                            <div className="lg:col-span-3 bg-card border border-border rounded-2xl p-8 relative">
                                <span className="absolute -top-4 left-8 px-3 py-1 rounded-full bg-accent text-accent-foreground text-xs font-bold">Prakata</span>
                                <p className="text-base leading-relaxed text-foreground/85 whitespace-pre-line">{cfg.about.prakata}</p>
                            </div>
                            <div className="lg:col-span-2 space-y-6">
                                <div className="bg-primary text-primary-foreground rounded-2xl p-6">
                                    <h3 className="text-sm font-bold tracking-wider uppercase text-accent mb-2">Visi</h3>
                                    <p className="text-base leading-relaxed">{cfg.about.visi}</p>
                                </div>
                                <div className="bg-card border border-border rounded-2xl p-6">
                                    <h3 className="text-sm font-bold tracking-wider uppercase text-primary mb-3">Misi</h3>
                                    <ol className="space-y-2.5">
                                        {(cfg.about.misi ?? []).filter(Boolean).map((m, i) => (
                                            <li key={i} className="flex gap-3 text-sm text-foreground/85">
                                                <span className="w-6 h-6 shrink-0 rounded-full bg-secondary text-secondary-foreground font-bold text-xs flex items-center justify-center">{i + 1}</span>
                                                {m}
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* ============ PAKET ============ */}
            {show('katalog') && (
                <section id="paket" className="py-20 bg-muted/40 scroll-mt-16">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6">
                        <SectionHeading
                            eyebrow="Paket Perjalanan"
                            title="Pilih Paket Umrah Anda"
                            subtitle="Setiap paket memuat rincian fasilitas, hotel di Madinah, Makkah, Turki, dan Mesir, serta sisa kursi terkini."
                        />

                        {show('search_bar') && packages.length > 3 && (
                            <div className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto mb-10">
                                <label className="relative flex-1">
                                    <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                                    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari paket, misal: Turki" className={`${inputClass} pl-11`} />
                                </label>
                                <label className="flex items-center gap-2 px-4 text-sm cursor-pointer select-none">
                                    <input type="checkbox" checked={hideSold} onChange={(e) => setHideSold(e.target.checked)} className="rounded text-primary" />
                                    Sembunyikan yang sold
                                </label>
                            </div>
                        )}

                        {filteredPackages.length ? (
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredPackages.map((pkg) => (
                                    <PackageCard key={pkg.id} pkg={pkg} onOpen={() => setSelectedPackage(pkg)} />
                                ))}
                            </div>
                        ) : (
                            <p className="text-center text-muted-foreground py-12">
                                {packages.length ? 'Paket tidak ditemukan.' : 'Paket akan segera tersedia. Hubungi kami untuk info jadwal terdekat.'}
                            </p>
                        )}
                    </div>
                </section>
            )}

            {/* ============ KENAPA MEMILIH ============ */}
            {show('why_us') && cfg.why_us.length > 0 && (
                <section id="kenapa" className="py-20 scroll-mt-16">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6">
                        <SectionHeading eyebrow="Keunggulan" title={`Kenapa Memilih ${brandShort}?`} />
                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {cfg.why_us.map((w, i) => (
                                <div key={i} className="bg-card border border-border rounded-2xl p-6 hover:border-accent transition">
                                    <div className="w-11 h-11 rounded-xl bg-secondary text-secondary-foreground flex items-center justify-center mb-4">
                                        <CheckCircle2 className="w-6 h-6" />
                                    </div>
                                    <h3 className="font-bold text-foreground mb-2">{w.title}</h3>
                                    <p className="text-sm text-muted-foreground leading-relaxed">{w.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* ============ LEGALITAS ============ */}
            {show('legalitas') && (
                <section id="legalitas" className="py-20 bg-primary text-primary-foreground relative overflow-hidden scroll-mt-16">
                    <div className="absolute inset-0" style={{ backgroundImage: ISLAMIC_PATTERN }} />
                    <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
                        <SectionHeading eyebrow="Legalitas" title={cfg.legalitas.title ?? 'Legalitas Resmi'} subtitle={cfg.legalitas.subtitle} light />
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[
                                { nama: 'Izin PPIU', nomor: cfg.legalitas.nomor_ppiu },
                                { nama: 'Akreditasi', nomor: cfg.legalitas.akreditasi },
                                ...(cfg.legalitas.documents ?? []),
                            ]
                                .filter((doc) => doc.nomor || doc.nama)
                                .map((doc, i) => (
                                    <div key={i} className="flex gap-4 items-start rounded-2xl bg-white/5 border border-white/15 p-5">
                                        <div className="w-11 h-11 rounded-xl bg-accent text-accent-foreground flex items-center justify-center shrink-0">
                                            {i === 0 ? <ShieldCheck className="w-6 h-6" /> : i === 1 ? <Award className="w-6 h-6" /> : <FileCheck2 className="w-6 h-6" />}
                                        </div>
                                        <div>
                                            <p className="text-xs uppercase tracking-wider text-white/60">{doc.nama}</p>
                                            <p className="font-semibold text-white">{doc.nomor}</p>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                </section>
            )}

            {/* ============ TIM ============ */}
            {show('team') && cfg.team.length > 0 && (
                <section id="tim" className="py-20 scroll-mt-16">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6">
                        <SectionHeading eyebrow="Tim Kami" title={`Tim ${brandShort}`} subtitle="Pengurus dan pembimbing yang siap mendampingi ibadah Anda." />
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {cfg.team.map((m, i) => (
                                <div key={i} className="text-center">
                                    <div className="aspect-square rounded-2xl overflow-hidden bg-secondary mb-3 border-2 border-transparent hover:border-accent transition">
                                        {m.foto ? (
                                            <img src={m.foto} alt={m.nama} className="w-full h-full object-cover" loading="lazy" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-4xl font-black text-secondary-foreground/60">
                                                {(m.nama ?? '?').replace(/^(Ust\.?|H\.|Hj\.)\s*/i, '').charAt(0)}
                                            </div>
                                        )}
                                    </div>
                                    <p className="font-bold text-foreground">{m.nama}</p>
                                    <p className="text-sm text-primary">{m.jabatan}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* ============ BANNER APLIKASI ============ */}
            {show('app_cta') && (
                <section className="py-16 px-4 sm:px-6">
                    <div className="max-w-6xl mx-auto rounded-3xl bg-secondary border border-accent/30 p-8 md:p-12 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
                        <div className="absolute -right-10 -top-10 w-60 h-60 opacity-60" style={{ backgroundImage: ISLAMIC_PATTERN }} />
                        <div className="w-20 h-20 shrink-0 rounded-2xl bg-primary text-accent flex items-center justify-center">
                            <Smartphone className="w-10 h-10" />
                        </div>
                        <div className="flex-1 text-center md:text-left relative">
                            <h2 className="text-2xl md:text-3xl font-bold text-foreground">{cfg.branding.cta_app_title}</h2>
                            <p className="mt-2 text-foreground/75">{cfg.branding.cta_app_subtitle}</p>
                        </div>
                        <a href={appUrl} className="relative shrink-0 inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90">
                            Daftar Sekarang <ArrowRight className="w-5 h-5" />
                        </a>
                    </div>
                </section>
            )}

            {/* ============ SIMULASI & CEK STATUS ============ */}
            {(show('kalkulator') || show('tracking')) && (
                <section className="py-16 bg-muted/40">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-6">
                        {show('kalkulator') && packages.length > 0 && (
                            <div className="bg-card border border-border rounded-2xl p-6 md:p-8">
                                <h3 className="text-xl font-bold flex items-center gap-2 mb-1"><Calculator className="w-5 h-5 text-primary" /> Simulasi Tabungan Umrah</h3>
                                <p className="text-sm text-muted-foreground mb-6">Perkiraan setoran per bulan sesuai paket dan uang muka.</p>
                                <div className="space-y-4">
                                    <label className="block text-sm font-medium">
                                        Paket
                                        <select value={calcPackageId} onChange={(e) => setCalcPackageId(Number(e.target.value))} className={`${inputClass} mt-1`}>
                                            {packages.map((p) => (
                                                <option key={p.id} value={p.id}>{p.nama_paket} — {rupiah(p.harga)}</option>
                                            ))}
                                        </select>
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <label className="block text-sm font-medium">
                                            Uang muka (Rp)
                                            <input type="number" min={0} step={500000} value={calcDp} onChange={(e) => setCalcDp(Number(e.target.value))} className={`${inputClass} mt-1`} />
                                        </label>
                                        <label className="block text-sm font-medium">
                                            Lama menabung
                                            <select value={calcTenor} onChange={(e) => setCalcTenor(Number(e.target.value))} className={`${inputClass} mt-1`}>
                                                {[3, 6, 12, 18, 24].map((t) => <option key={t} value={t}>{t} bulan</option>)}
                                            </select>
                                        </label>
                                    </div>
                                    <div className="rounded-xl bg-primary text-primary-foreground p-5 flex items-center justify-between">
                                        <span className="text-sm text-white/80">Setoran per bulan</span>
                                        <span className="text-2xl font-black text-accent">{rupiah(monthly)}</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {show('tracking') && (
                            <div className="bg-card border border-border rounded-2xl p-6 md:p-8">
                                <h3 className="text-xl font-bold flex items-center gap-2 mb-1"><Search className="w-5 h-5 text-primary" /> Cek Status Pendaftaran</h3>
                                <p className="text-sm text-muted-foreground mb-6">Pantau pembayaran, invoice, dan dokumen keberangkatan Anda.</p>
                                <form onSubmit={submitTracking} className="space-y-4">
                                    <label className="block text-sm font-medium">
                                        Kode pendaftaran / No. invoice / No. WhatsApp
                                        <input value={trackCode} onChange={(e) => setTrackCode(e.target.value)} required placeholder="Contoh: REG-2026-0012" className={`${inputClass} mt-1`} />
                                    </label>
                                    <label className="block text-sm font-medium">
                                        4 digit terakhir NIK KTP
                                        <input value={trackPin} onChange={(e) => setTrackPin(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="••••" className={`${inputClass} mt-1 tracking-[0.5em]`} />
                                    </label>
                                    <button type="submit" className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90">Cek Status</button>
                                </form>
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* ============ BERITA ============ */}
            {show('news') && cfg.news.length > 0 && (
                <section id="berita" className="py-20 scroll-mt-16">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6">
                        <SectionHeading eyebrow="Kabar Terbaru" title="Berita Terkini" />
                        <div className="grid md:grid-cols-3 gap-6">
                            {cfg.news.slice(0, 6).map((n, i) => {
                                const Wrapper = n.link ? 'a' : 'div';
                                return (
                                    <Wrapper
                                        key={i}
                                        {...(n.link ? { href: n.link, target: '_blank', rel: 'noopener noreferrer' } : {})}
                                        className="group bg-card border border-border rounded-2xl overflow-hidden flex flex-col hover:shadow-md transition"
                                    >
                                        {n.gambar && (
                                            <div className="aspect-video bg-muted overflow-hidden">
                                                <img src={n.gambar} alt="" className="w-full h-full object-cover group-hover:scale-105 transition" loading="lazy" />
                                            </div>
                                        )}
                                        <div className="p-5 flex flex-col flex-1">
                                            {formatDate(n.tanggal) && <p className="text-xs font-semibold text-accent mb-2">{formatDate(n.tanggal)}</p>}
                                            <h3 className="font-bold text-foreground leading-snug group-hover:text-primary">{n.judul}</h3>
                                            <p className="text-sm text-muted-foreground mt-2 line-clamp-3">{n.ringkasan}</p>
                                            {n.link && <span className="mt-auto pt-4 text-sm font-semibold text-primary inline-flex items-center gap-1">Baca selengkapnya <ArrowRight className="w-4 h-4" /></span>}
                                        </div>
                                    </Wrapper>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* ============ MITRA ============ */}
            {show('partners') && (cfg.partners.airlines.length > 0 || cfg.partners.hotels.length > 0) && (
                <section className="py-10 border-y border-border">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm font-semibold text-muted-foreground">
                        <span className="text-xs uppercase tracking-widest text-accent">Mitra kami</span>
                        {[...cfg.partners.airlines, ...cfg.partners.hotels].map((p) => <span key={p}>{p}</span>)}
                    </div>
                </section>
            )}

            {/* ============ KONTAK & FOOTER ============ */}
            <footer id="kontak" className="bg-primary text-primary-foreground relative overflow-hidden scroll-mt-16">
                <div className="absolute inset-0" style={{ backgroundImage: ISLAMIC_PATTERN }} />
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 grid md:grid-cols-3 gap-10">
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <span className="bg-white rounded-xl p-1.5"><Logo /></span>
                            <span className="font-bold text-lg">{travelName}</span>
                        </div>
                        <p className="text-accent font-bold tracking-wide">{cfg.branding.tagline}</p>
                        {socials.length > 0 && (
                            <div className="flex gap-2 mt-6">
                                {socials.map((s) => (
                                    <a key={s.key} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="w-10 h-10 rounded-full border border-white/25 flex items-center justify-center hover:bg-accent hover:text-accent-foreground hover:border-accent transition">
                                        <s.icon className="w-4 h-4" />
                                    </a>
                                ))}
                            </div>
                        )}
                    </div>

                    <div>
                        <h3 className="font-bold text-accent mb-4">Hubungi Kami</h3>
                        <ul className="space-y-3 text-sm text-white/85">
                            {phone && (
                                <li className="flex gap-3"><Phone className="w-4 h-4 mt-0.5 shrink-0" /> <a href={`tel:${phone}`} className="hover:text-accent">{phone}</a></li>
                            )}
                            {cfg.contact.email && (
                                <li className="flex gap-3"><Mail className="w-4 h-4 mt-0.5 shrink-0" /> <a href={`mailto:${cfg.contact.email}`} className="hover:text-accent">{cfg.contact.email}</a></li>
                            )}
                            {cfg.contact.alamat && (
                                <li className="flex gap-3">
                                    <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                                    {cfg.contact.maps_url ? (
                                        <a href={cfg.contact.maps_url} target="_blank" rel="noopener noreferrer" className="hover:text-accent whitespace-pre-line">{cfg.contact.alamat}</a>
                                    ) : <span className="whitespace-pre-line">{cfg.contact.alamat}</span>}
                                </li>
                            )}
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-bold text-accent mb-4">Menu</h3>
                        <ul className="grid grid-cols-2 gap-2 text-sm text-white/85">
                            {navItems.map((n) => (
                                <li key={n.href}><a href={n.href} className="hover:text-accent">{n.label}</a></li>
                            ))}
                            <li><Link href={route('public.tracking')} className="hover:text-accent">Cek Status</Link></li>
                            {tenant?.is_docs_enabled && <li><Link href={route('docs.index')} className="hover:text-accent">Panduan</Link></li>}
                        </ul>
                    </div>
                </div>
                <div className="relative border-t border-white/15 py-5 text-center text-xs text-white/60">
                    © {new Date().getFullYear()} {travelName}. {cfg.legalitas.nomor_ppiu}
                </div>
            </footer>

            {/* Tombol WhatsApp mengambang */}
            {waUrl && (
                <a href={waUrl} target="_blank" rel="noopener noreferrer" aria-label="Chat WhatsApp" className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-[#25D366] text-white shadow-lg flex items-center justify-center hover:scale-105 transition">
                    <MessageCircle className="w-7 h-7" />
                </a>
            )}

            <PackageDetailDialog key={selectedPackage?.id} pkg={selectedPackage} onClose={() => setSelectedPackage(null)} />
        </div>
    );
}
