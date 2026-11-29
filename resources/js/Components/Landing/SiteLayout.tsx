import React, { useEffect, useMemo, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { AtSign, ChevronRight, Plane, ScanSearch, Mail, MapPin, Menu, MessageCircle, Phone } from 'lucide-react';
import themeData from '@/lib/theme-colors.json';
import ApplicationLogo from '@/Components/ApplicationLogo';
import { DEFAULT_LANDING_CONFIG, LandingConfig, NavMenuItem, SOCIAL_PLATFORMS, SocialKey, socialHandle, socialUrl } from '@/lib/landing-config';
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
    navigationMenuTriggerStyle,
} from '@/Components/ui/navigation-menu';
import { Button } from '@/Components/ui/button';
import { Separator } from '@/Components/ui/separator';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/Components/ui/sheet';
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/Components/ui/breadcrumb';

export interface SiteTenant {
    id: number;
    nama_travel: string;
    no_telepon?: string | null;
    theme_name?: string | null;
    logo?: string | null;
    is_docs_enabled?: boolean;
    landing_config?: LandingConfig | null;
}

/** Ornamen geometris bintang delapan khas seni Islam, dipakai sebagai latar halus. */
export const ISLAMIC_PATTERN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cg fill='none' stroke='%23d4a72c' stroke-opacity='0.18' stroke-width='1'%3E%3Cpath d='M40 4l10 26 26 10-26 10-10 26-10-26L4 40l26-10z'/%3E%3Crect x='22' y='22' width='36' height='36' transform='rotate(45 40 40)'/%3E%3C/g%3E%3C/svg%3E")`;

export type SitePage = 'home' | 'profil' | 'legalitas' | 'keunggulan' | 'tim' | 'struktur' | 'paket' | 'berita' | 'kontak';

/**
 * Konfigurasi situs tenant yang sudah digabung dengan nilai default CMS, plus turunan yang dipakai semua halaman.
 */
export function useSiteConfig(tenant?: SiteTenant | null) {
    return useMemo(() => buildSiteConfig(tenant), [tenant]);
}

export function buildSiteConfig(tenant?: SiteTenant | null) {
    {
        const raw = tenant?.landing_config ?? {};
        const d = DEFAULT_LANDING_CONFIG;
        const travelName = tenant?.nama_travel || 'Travel Umrah';
        const cfg = {
            branding: { ...d.branding, ...(raw.branding ?? {}) },
            hero: { ...d.hero, ...(raw.hero ?? {}) },
            stats: { ...d.stats, ...(raw.stats ?? {}) },
            visibility: { ...d.visibility, ...(raw.visibility ?? {}) },
            about: { ...d.about, ...(raw.about ?? {}) },
            legalitas: { ...d.legalitas, ...(raw.legalitas ?? {}) },
            hero_slides: raw.hero_slides ?? [],
            nav: (raw.nav ?? []).filter((n) => n.label),
            why_us: (raw.why_us?.length ? raw.why_us : d.why_us) ?? [],
            team: raw.team ?? [],
            org: (raw.org ?? []).filter((m) => m.id && (m.nama || m.jabatan)),
            news: raw.news ?? [],
            testimonials: (raw.testimonials ?? []).filter((t) => t.isi && t.nama),
            faq: (raw.faq ?? d.faq ?? []).filter((f) => f.q && f.a),
            social: { ...d.social, ...(raw.social ?? {}) },
            contact: { ...d.contact, ...(raw.contact ?? {}) },
            partner_logos: (raw.partner_logos ?? []).filter((p) => p.logo),
            senior_care: (raw.senior_care ?? []).filter((x) => x.judul),
            gallery: (raw.gallery ?? []).filter((g) => g.gambar),
        };
        const phone = cfg.contact.telepon || tenant?.no_telepon || '';
        const waNumber = phone.replace(/[^0-9]/g, '').replace(/^0/, '62');

        return {
            cfg,
            travelName,
            // Nama pendek untuk menu, mis. "Setia"; kata umum seperti "Travel" atau "PT" dilewati.
            brandShort: travelName.split(' ').find((w) => !['travel', 'pt', 'pt.', 'cv', 'cv.', 'tour'].includes(w.toLowerCase())) ?? travelName,
            phone,
            waUrl: waNumber
                ? `https://wa.me/${waNumber}?text=${encodeURIComponent(`Assalamu'alaikum ${travelName}, saya ingin konsultasi paket umrah.`)}`
                : null,
            show: (key: keyof NonNullable<LandingConfig['visibility']>) => cfg.visibility[key] !== false,
        };
    }
}

export type SiteConfig = ReturnType<typeof buildSiteConfig>;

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

function XIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
            <path d="M18.9 2H22l-7.6 8.7L23 22h-6.8l-5.3-6.9L4.8 22H1.7l8.1-9.3L1 2h7l4.8 6.3zm-1.2 18h1.9L7.4 4H5.4z" />
        </svg>
    );
}

function LinkedinIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
            <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zm7 0h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.7 4.8 6.1V21h-4v-5.4c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V21h-4z" />
        </svg>
    );
}

/** Ikon per platform sosial media; dipakai juga oleh CMS. */
export const SOCIAL_ICONS: Record<SocialKey, React.ComponentType<{ className?: string }>> = {
    instagram: InstagramIcon,
    facebook: FacebookIcon,
    youtube: YoutubeIcon,
    tiktok: TikTokIcon,
    whatsapp: MessageCircle,
    x: XIcon,
    threads: AtSign,
    linkedin: LinkedinIcon,
};

export function socialLinks(site: SiteConfig) {
    const s = site.cfg.social as Partial<Record<SocialKey, string>>;
    return SOCIAL_PLATFORMS.map((p) => ({
        key: p.key,
        url: socialUrl(p.key, s[p.key]),
        handle: socialHandle(s[p.key]),
        icon: SOCIAL_ICONS[p.key],
        label: p.label,
    })).filter((x) => x.url);
}

export function SiteLogo({ tenant }: { tenant?: SiteTenant | null }) {
    return tenant?.logo ? (
        <img src={tenant.logo} alt={tenant.nama_travel} className="h-10 w-auto object-contain" />
    ) : (
        <ApplicationLogo className="h-9 w-auto fill-current text-primary" />
    );
}

/** Judul bagian dengan label kecil berwarna gold dan garis aksen. */
export function SectionHeading({ eyebrow, title, subtitle, light = false }: { eyebrow: string; title: string; subtitle?: string; light?: boolean }) {
    return (
        <div className="mx-auto mb-8 max-w-2xl text-center md:mb-12">
            <p className="mb-2 text-xs font-bold tracking-[0.2em] uppercase text-accent md:mb-3 md:tracking-[0.25em]">{eyebrow}</p>
            <h2 className={`text-2xl font-bold leading-tight text-balance sm:text-3xl md:text-4xl ${light ? 'text-white' : 'text-foreground'}`}>{title}</h2>
            <div className="mx-auto mt-3 h-0.5 w-12 bg-accent md:mt-4 md:w-16" />
            {subtitle && <p className={`mt-3 text-sm text-pretty md:mt-4 md:text-base ${light ? 'text-white/75' : 'text-muted-foreground'}`}>{subtitle}</p>}
        </div>
    );
}

/** Banner judul di bagian atas setiap halaman selain Beranda. */
export function PageHeader({ title, subtitle, crumb }: { title: string; subtitle?: string; crumb: string }) {
    return (
        <section className="relative bg-primary text-white overflow-hidden">
            <div className="absolute inset-0" style={{ backgroundImage: ISLAMIC_PATTERN }} />
            <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-20">
                <Breadcrumb className="mb-4">
                    <BreadcrumbList className="text-white/70">
                        <BreadcrumbItem>
                            <Link href={route('home')} className="transition-colors hover:text-accent">Beranda</Link>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator className="text-white/50" />
                        <BreadcrumbItem>
                            <BreadcrumbPage className="text-white">{crumb}</BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
                <h1 className="text-2xl font-black tracking-tight text-balance sm:text-3xl md:text-5xl">{title}</h1>
                {subtitle && <p className="mt-3 max-w-2xl text-sm text-white/80 sm:text-base md:mt-4 md:text-lg">{subtitle}</p>}
            </div>
        </section>
    );
}

/** Tombol ajakan "lihat selengkapnya" ke halaman detail. */
export function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
    return (
        <div className="mt-8 text-center md:mt-10">
            <Button variant="outline" size="lg" className="h-11 w-full border-primary/30 px-6 text-primary hover:text-primary sm:w-auto" nativeButton={false} render={<Link href={href} />}>
                {children} <ChevronRight />
            </Button>
        </div>
    );
}

/** Menu default bila CMS belum mengatur navbar: dibangun dari section yang aktif. */
export function defaultNav(site: SiteConfig): NavMenuItem[] {
    const { brandShort, show, cfg } = site;
    const about: NavMenuItem[] = [
        show('about') && { label: `Profil ${brandShort}`, href: '/profil', description: 'Prakata, visi, dan misi' },
        show('legalitas') && { label: 'Legalitas', href: '/legalitas', description: 'Izin resmi dan akreditasi' },
        show('why_us') && { label: `Kenapa ${brandShort}`, href: '/keunggulan', description: 'Keunggulan layanan kami' },
        show('team') && cfg.team.length > 0 && { label: `Tim ${brandShort}`, href: '/tim', description: 'Pengurus dan pembimbing' },
        show('org') && cfg.org.length > 0 && { label: 'Struktur Organisasi', href: '/struktur-organisasi', description: 'Bagan kepengurusan perusahaan' },
    ].filter(Boolean) as NavMenuItem[];

    return [
        { label: 'Beranda', href: '/' },
        ...(about.length ? [{ label: brandShort, children: about }] : []),
        ...(show('katalog') ? [{ label: 'Paket', href: '/paket' }] : []),
        ...(show('news') && cfg.news.length > 0 ? [{ label: 'Berita', href: '/berita' }] : []),
        { label: 'Kontak', href: '/kontak' },
    ];
}

const isExternal = (href?: string) => !!href && /^(https?:|mailto:|tel:)/.test(href);

function isActive(href: string | undefined, currentPath: string): boolean {
    if (!href || isExternal(href)) {
        return false;
    }
    return href === '/' ? currentPath === '/' : currentPath.startsWith(href);
}

/** Tautan menu: path internal lewat Inertia, URL luar dibuka di tab baru. */
const NavHref = React.forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement> & { href?: string }>(
    function NavHref({ href = '/', children, ...props }, ref) {
        if (isExternal(href)) {
            return <a ref={ref} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" {...props}>{children}</a>;
        }
        return <Link ref={ref} href={href} {...(props as Record<string, unknown>)}>{children}</Link>;
    },
);

interface LayoutProps {
    tenant?: SiteTenant | null;
    active: SitePage;
    title: string;
    /** Ringkasan halaman untuk mesin pencari dan pratinjau link. */
    description?: string;
    canLogin?: boolean;
    children: React.ReactNode;
}

/**
 * Kerangka company profile publik: navbar antar-halaman, footer kontak, dan tombol WhatsApp.
 */
export default function SiteLayout({ tenant, active, title, description, canLogin = true, children }: LayoutProps) {
    const site = useSiteConfig(tenant);
    const { cfg, travelName, brandShort, phone, waUrl, show } = site;
    const { auth } = usePage().props as { auth?: { user?: unknown } };
    const [mobileOpen, setMobileOpen] = useState(false);
    const [largeText, setLargeText] = useState(() => typeof window !== 'undefined' && localStorage.getItem('site_text_lg') === '1');

    // Huruf halaman publik sedikit lebih besar untuk calon jamaah lansia; tombol A+ memperbesar lagi.
    useEffect(() => {
        const root = document.documentElement;
        root.classList.add('site-public');
        root.classList.toggle('site-text-lg', largeText);
        localStorage.setItem('site_text_lg', largeText ? '1' : '0');
        return () => root.classList.remove('site-public', 'site-text-lg');
    }, [largeText]);

    const themeStyle = (themeData.themes[(tenant?.theme_name as keyof typeof themeData.themes) || 'islami']?.variables ??
        themeData.themes.islami.variables) as React.CSSProperties;

    const nav = cfg.nav.length ? cfg.nav : defaultNav(site);
    const flatNav = nav.flatMap((n) => (n.children?.length ? n.children : [n])).filter((n) => n.href);
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
    const socials = socialLinks(site);
    const accountHref = auth?.user ? route('dashboard') : route('login');
    const pageTitle = active === 'home' ? `${travelName} — ${cfg.branding.tagline}` : `${title} — ${travelName}`;
    const metaDescription = (description || cfg.hero.subtitle || cfg.about.visi || '').replace(/\s+/g, ' ').trim().slice(0, 160);

    // Data terstruktur schema.org agar Google mengenali travel ini sebagai agen perjalanan.
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'TravelAgency',
        name: travelName,
        url: typeof window !== 'undefined' ? window.location.origin : undefined,
        logo: tenant?.logo || undefined,
        slogan: cfg.branding.tagline,
        telephone: phone || undefined,
        email: cfg.contact.email || undefined,
        address: cfg.contact.alamat ? { '@type': 'PostalAddress', streetAddress: cfg.contact.alamat, addressCountry: 'ID' } : undefined,
        sameAs: socials.map((x) => x.url),
    };

    return (
        <div className="flex min-h-dvh flex-col bg-background pb-[calc(4rem+env(safe-area-inset-bottom))] font-sans text-foreground md:pb-0" style={themeStyle}>
            <Head title={pageTitle}>
                {metaDescription && <meta head-key="description" name="description" content={metaDescription} />}
                <meta head-key="og:title" property="og:title" content={pageTitle} />
                {metaDescription && <meta head-key="og:description" property="og:description" content={metaDescription} />}
                <script head-key="jsonld" type="application/ld+json">{JSON.stringify(jsonLd)}</script>
            </Head>

            <a href="#konten" className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
                Lewati ke konten
            </a>

            <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                    <Link href={route('home')} className="flex items-center gap-2.5 min-w-0">
                        <SiteLogo tenant={tenant} />
                        <span className="max-w-[52vw] truncate text-sm font-bold text-primary sm:max-w-none sm:text-base">{travelName}</span>
                    </Link>

                    <NavigationMenu className="hidden lg:flex" aria-label="Menu utama">
                        <NavigationMenuList>
                            {nav.map((item, i) => (
                                <NavigationMenuItem key={i}>
                                    {item.children?.length ? (
                                        <>
                                            <NavigationMenuTrigger data-active={item.children.some((c) => isActive(c.href, currentPath)) || undefined}>
                                                {item.label}
                                            </NavigationMenuTrigger>
                                            <NavigationMenuContent>
                                                <ul className={`grid gap-2 ${item.children.length > 3 ? 'w-[500px] grid-cols-2' : 'w-[300px]'}`}>
                                                    {item.children.map((child, j) => (
                                                        <li key={j}>
                                                            <NavigationMenuLink render={<NavHref href={child.href} />} data-active={isActive(child.href, currentPath) || undefined}>
                                                                <span className="text-sm leading-none font-medium text-foreground">{child.label}</span>
                                                                {child.description && <span className="line-clamp-2 text-sm leading-snug text-muted-foreground">{child.description}</span>}
                                                            </NavigationMenuLink>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </NavigationMenuContent>
                                        </>
                                    ) : (
                                        <NavigationMenuLink
                                            render={<NavHref href={item.href} />}
                                            className={navigationMenuTriggerStyle()}
                                            data-active={isActive(item.href, currentPath) || undefined}
                                        >
                                            {item.label}
                                        </NavigationMenuLink>
                                    )}
                                </NavigationMenuItem>
                            ))}
                        </NavigationMenuList>
                    </NavigationMenu>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="lg"
                            className="h-10 px-2.5 font-bold"
                            onClick={() => setLargeText((v) => !v)}
                            aria-pressed={largeText}
                            aria-label={largeText ? 'Kembalikan ukuran huruf' : 'Perbesar huruf'}
                            title={largeText ? 'Kembalikan ukuran huruf' : 'Perbesar huruf'}
                        >
                            {largeText ? 'A−' : 'A+'}
                        </Button>
                        {canLogin && (
                            <Button variant="outline" size="lg" className="hidden h-10 border-primary/30 px-4 text-primary hover:text-primary sm:inline-flex" nativeButton={false} render={<Link href={accountHref} />}>
                                {auth?.user ? 'Dashboard' : 'Masuk'}
                            </Button>
                        )}
                        <Button variant="secondary" size="lg" className="hidden h-10 px-4 sm:inline-flex" nativeButton={false} render={<Link href={route('public.tracking')} />}>
                            <ScanSearch /> Cek Status
                        </Button>
                        <Button size="lg" className="hidden h-10 px-4 sm:inline-flex" nativeButton={false} render={<Link href={route('public.register')} />}>
                            Daftar Umrah
                        </Button>

                        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                            <SheetTrigger render={<Button variant="ghost" size="icon-lg" className="lg:hidden" aria-label="Buka menu" />}>
                                <Menu className="size-5" />
                            </SheetTrigger>
                            <SheetContent side="right" className="w-[85vw] max-w-sm" style={themeStyle}>
                                <SheetHeader>
                                    <SheetTitle className="flex items-center gap-2.5">
                                        <SiteLogo tenant={tenant} />
                                        <span className="text-primary">{travelName}</span>
                                    </SheetTitle>
                                </SheetHeader>
                                <nav className="flex flex-col overflow-y-auto px-4" aria-label="Menu utama mobile">
                                    {nav.map((item, i) =>
                                        item.children?.length ? (
                                            <div key={i} className="py-2">
                                                <p className="py-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">{item.label}</p>
                                                {item.children.map((child, j) => (
                                                    <Button
                                                        key={j}
                                                        variant="ghost"
                                                        className={`h-11 w-full justify-start pl-3 text-base ${isActive(child.href, currentPath) ? 'bg-primary/10 text-primary' : ''}`}
                                                        nativeButton={false}
                                                        render={<NavHref href={child.href} onClick={() => setMobileOpen(false)} />}
                                                    >
                                                        {child.label}
                                                    </Button>
                                                ))}
                                                <Separator className="mt-2" />
                                            </div>
                                        ) : (
                                            <Button
                                                key={i}
                                                variant="ghost"
                                                className={`h-11 w-full justify-start px-0 text-base ${isActive(item.href, currentPath) ? 'text-primary' : ''}`}
                                                nativeButton={false}
                                                render={<NavHref href={item.href} onClick={() => setMobileOpen(false)} />}
                                            >
                                                {item.label}
                                            </Button>
                                        ),
                                    )}
                                </nav>
                                <div className="mt-auto grid grid-cols-2 gap-2 p-4">
                                    <Button variant="secondary" size="lg" className="col-span-2 h-12 text-base" nativeButton={false} render={<Link href={route('public.tracking')} />}>
                                        <ScanSearch /> Cek Status Pendaftaran
                                    </Button>
                                    {canLogin && (
                                        <Button variant="outline" size="lg" className="h-11 text-primary" nativeButton={false} render={<Link href={accountHref} />}>
                                            {auth?.user ? 'Dashboard' : 'Masuk'}
                                        </Button>
                                    )}
                                    <Button size="lg" className="h-11" nativeButton={false} render={<Link href={route('public.register')} />}>
                                        Daftar Umrah
                                    </Button>
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </header>

            <main id="konten" className="flex-1">{children}</main>

            <footer className="bg-primary text-primary-foreground relative overflow-hidden">
                <div className="absolute inset-0" style={{ backgroundImage: ISLAMIC_PATTERN }} />
                <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 md:gap-10 md:py-16">
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <span className="bg-white rounded-xl p-1.5"><SiteLogo tenant={tenant} /></span>
                            <span className="font-bold text-lg">{travelName}</span>
                        </div>
                        <p className="text-accent font-bold tracking-wide">{cfg.branding.tagline}</p>
                        {socials.length > 0 && (
                            <div className="flex gap-2 mt-6">
                                {socials.map((s) => (
                                    <Button
                                        key={s.key}
                                        variant="outline"
                                        size="icon-lg"
                                        aria-label={s.label}
                                        className="size-10 rounded-full border-white/25 bg-transparent text-white hover:border-accent hover:bg-accent hover:text-accent-foreground"
                                        nativeButton={false}
                                        render={<a href={s.url} target="_blank" rel="noopener noreferrer" />}
                                    >
                                        <s.icon className="size-4" />
                                    </Button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div>
                        <h3 className="font-bold text-accent mb-4">Hubungi Kami</h3>
                        <ul className="space-y-3 text-sm text-white/85">
                            {phone && <li className="flex gap-3"><Phone className="w-4 h-4 mt-0.5 shrink-0" /> <a href={`tel:${phone}`} className="hover:text-accent">{phone}</a></li>}
                            {cfg.contact.email && <li className="flex gap-3"><Mail className="w-4 h-4 mt-0.5 shrink-0" /> <a href={`mailto:${cfg.contact.email}`} className="hover:text-accent">{cfg.contact.email}</a></li>}
                            {cfg.contact.alamat && <li className="flex gap-3"><MapPin className="w-4 h-4 mt-0.5 shrink-0" /> <span className="whitespace-pre-line">{cfg.contact.alamat}</span></li>}
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-bold text-accent mb-4">Menu</h3>
                        <ul className="grid grid-cols-2 gap-x-4 text-sm text-white/85">
                            {flatNav.map((n, i) => <li key={i}><NavHref href={n.href} className="block py-2 hover:text-accent">{n.label}</NavHref></li>)}
                            <li><Link href={route('public.tracking')} className="block py-2 hover:text-accent">Cek Status</Link></li>
                            {tenant?.is_docs_enabled && <li><Link href={route('docs.index')} className="block py-2 hover:text-accent">Panduan</Link></li>}
                        </ul>
                    </div>
                </div>
                <Separator className="relative bg-white/15" />
                <div className="relative py-5 text-center text-xs text-white/60">
                    © {new Date().getFullYear()} {travelName}. {cfg.legalitas.nomor_ppiu}
                </div>
            </footer>

            {waUrl && (
                <Button
                    size="icon-lg"
                    aria-label="Chat WhatsApp"
                    className="fixed right-5 bottom-5 z-40 hidden size-14 rounded-full md:inline-flex bg-[#25D366] text-white shadow-lg transition hover:scale-105 hover:bg-[#25D366]"
                    nativeButton={false}
                    render={<a href={waUrl} target="_blank" rel="noopener noreferrer" />}
                >
                    <MessageCircle className="size-7" />
                </Button>
            )}

            {/* Bar aksi tetap di HP: dua tindakan terpenting selalu terjangkau jempol. */}
            <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 gap-1.5 border-t border-border bg-background/95 p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur md:hidden">
                {waUrl && (
                    <Button variant="outline" size="lg" className="h-12 flex-col gap-0.5 border-[#25D366]/40 px-1 text-xs text-[#128C4A]" nativeButton={false} render={<a href={waUrl} target="_blank" rel="noopener noreferrer" />}>
                        <MessageCircle /> WhatsApp
                    </Button>
                )}
                <Button variant="secondary" size="lg" className={`h-12 flex-col gap-0.5 px-1 text-xs ${waUrl ? '' : 'col-span-2'}`} nativeButton={false} render={<Link href={route('public.tracking')} />}>
                    <ScanSearch /> Cek Status
                </Button>
                <Button size="lg" className="h-12 flex-col gap-0.5 px-1 text-xs" nativeButton={false} render={<Link href={route('public.register')} />}>
                    <Plane /> Daftar Umrah
                </Button>
            </div>
        </div>
    );
}
