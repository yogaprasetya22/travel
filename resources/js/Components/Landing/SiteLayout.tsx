import React, { useMemo, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { ChevronRight, Mail, MapPin, Menu, MessageCircle, Phone, X } from 'lucide-react';
import themeData from '@/lib/theme-colors.json';
import ApplicationLogo from '@/Components/ApplicationLogo';
import { DEFAULT_LANDING_CONFIG, LandingConfig, NavMenuItem } from '@/Pages/Settings/LandingCms';
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
    navigationMenuTriggerStyle,
} from '@/Components/ui/navigation-menu';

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

export type SitePage = 'home' | 'profil' | 'legalitas' | 'keunggulan' | 'tim' | 'paket' | 'berita' | 'kontak';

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
            news: raw.news ?? [],
            social: { ...d.social, ...(raw.social ?? {}) },
            contact: { ...d.contact, ...(raw.contact ?? {}) },
            partners: {
                airlines: raw.partners?.airlines?.length ? raw.partners.airlines : d.partners?.airlines ?? [],
                hotels: raw.partners?.hotels?.length ? raw.partners.hotels : d.partners?.hotels ?? [],
            },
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

export function socialLinks(site: SiteConfig) {
    const s = site.cfg.social;
    return [
        { key: 'instagram', url: s.instagram, icon: InstagramIcon, label: 'Instagram' },
        { key: 'facebook', url: s.facebook, icon: FacebookIcon, label: 'Facebook' },
        { key: 'youtube', url: s.youtube, icon: YoutubeIcon, label: 'YouTube' },
        { key: 'tiktok', url: s.tiktok, icon: TikTokIcon, label: 'TikTok' },
    ].filter((x) => x.url);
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
        <div className="max-w-2xl mx-auto text-center mb-12">
            <p className="text-xs font-bold tracking-[0.25em] uppercase text-accent mb-3">{eyebrow}</p>
            <h2 className={`text-3xl md:text-4xl font-bold leading-tight ${light ? 'text-white' : 'text-foreground'}`}>{title}</h2>
            <div className="mx-auto mt-4 h-0.5 w-16 bg-accent" />
            {subtitle && <p className={`mt-4 text-base ${light ? 'text-white/75' : 'text-muted-foreground'}`}>{subtitle}</p>}
        </div>
    );
}

/** Banner judul di bagian atas setiap halaman selain Beranda. */
export function PageHeader({ title, subtitle, crumb }: { title: string; subtitle?: string; crumb: string }) {
    return (
        <section className="relative bg-primary text-white overflow-hidden">
            <div className="absolute inset-0" style={{ backgroundImage: ISLAMIC_PATTERN }} />
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-20">
                <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-white/70 mb-4">
                    <Link href={route('home')} className="hover:text-accent">Beranda</Link>
                    <ChevronRight className="w-4 h-4" />
                    <span className="text-white">{crumb}</span>
                </nav>
                <h1 className="text-3xl md:text-5xl font-black tracking-tight">{title}</h1>
                {subtitle && <p className="mt-4 max-w-2xl text-lg text-white/80">{subtitle}</p>}
            </div>
        </section>
    );
}

/** Tombol ajakan "lihat selengkapnya" ke halaman detail. */
export function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
    return (
        <div className="text-center mt-10">
            <Link href={href} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-primary/30 text-primary font-semibold hover:bg-primary/5">
                {children} <ChevronRight className="w-4 h-4" />
            </Link>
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
    canLogin?: boolean;
    children: React.ReactNode;
}

/**
 * Kerangka company profile publik: navbar antar-halaman, footer kontak, dan tombol WhatsApp.
 */
export default function SiteLayout({ tenant, active, title, canLogin = true, children }: LayoutProps) {
    const site = useSiteConfig(tenant);
    const { cfg, travelName, brandShort, phone, waUrl, show } = site;
    const { auth } = usePage().props as { auth?: { user?: unknown } };
    const [mobileOpen, setMobileOpen] = useState(false);

    const themeStyle = (themeData.themes[(tenant?.theme_name as keyof typeof themeData.themes) || 'islami']?.variables ??
        themeData.themes.islami.variables) as React.CSSProperties;

    const nav = cfg.nav.length ? cfg.nav : defaultNav(site);
    const flatNav = nav.flatMap((n) => (n.children?.length ? n.children : [n])).filter((n) => n.href);
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
    const socials = socialLinks(site);
    const accountHref = auth?.user ? route('dashboard') : route('login');

    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground font-sans" style={themeStyle}>
            <Head title={active === 'home' ? `${travelName} — ${cfg.branding.tagline}` : `${title} — ${travelName}`} />

            <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                    <Link href={route('home')} className="flex items-center gap-2.5 min-w-0">
                        <SiteLogo tenant={tenant} />
                        <span className="font-bold text-primary truncate hidden sm:block">{travelName}</span>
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
                                                <ul className={`grid gap-1 ${item.children.length > 3 ? 'w-[520px] grid-cols-2' : 'w-[280px]'}`}>
                                                    {item.children.map((child, j) => (
                                                        <li key={j}>
                                                            <NavigationMenuLink render={<NavHref href={child.href} />} data-active={isActive(child.href, currentPath) || undefined}>
                                                                <span className="font-semibold text-foreground">{child.label}</span>
                                                                {child.description && <span className="text-xs text-muted-foreground leading-snug">{child.description}</span>}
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
                        {canLogin && (
                            <Link href={accountHref} className="hidden sm:inline-flex px-4 py-2 rounded-xl text-sm font-semibold text-primary border border-primary/30 hover:bg-primary/5">
                                {auth?.user ? 'Dashboard' : 'Masuk'}
                            </Link>
                        )}
                        <Link href={route('public.register')} className="hidden sm:inline-flex px-4 py-2 rounded-xl text-sm font-semibold bg-primary text-primary-foreground hover:opacity-90">
                            Daftar Umrah
                        </Link>
                        <button type="button" className="lg:hidden p-2 rounded-lg hover:bg-muted" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Buka menu" aria-expanded={mobileOpen}>
                            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                {mobileOpen && (
                    <nav className="lg:hidden border-t border-border bg-background px-4 py-3 flex flex-col" aria-label="Menu utama mobile">
                        {nav.map((item, i) =>
                            item.children?.length ? (
                                <div key={i} className="py-2 border-b border-border/60">
                                    <p className="py-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">{item.label}</p>
                                    {item.children.map((child, j) => (
                                        <NavHref key={j} href={child.href} className={`block py-2.5 pl-3 text-base font-medium ${isActive(child.href, currentPath) ? 'text-primary' : ''}`}>
                                            {child.label}
                                        </NavHref>
                                    ))}
                                </div>
                            ) : (
                                <NavHref key={i} href={item.href} className={`py-3 text-base font-medium border-b border-border/60 ${isActive(item.href, currentPath) ? 'text-primary' : ''}`}>
                                    {item.label}
                                </NavHref>
                            ),
                        )}
                        <div className="grid grid-cols-2 gap-2 pt-3">
                            {canLogin && (
                                <Link href={accountHref} className="text-center py-3 rounded-xl font-semibold border border-primary/30 text-primary">
                                    {auth?.user ? 'Dashboard' : 'Masuk'}
                                </Link>
                            )}
                            <Link href={route('public.register')} className="text-center py-3 rounded-xl font-semibold bg-primary text-primary-foreground">
                                Daftar Umrah
                            </Link>
                        </div>
                    </nav>
                )}
            </header>

            <main className="flex-1">{children}</main>

            <footer className="bg-primary text-primary-foreground relative overflow-hidden">
                <div className="absolute inset-0" style={{ backgroundImage: ISLAMIC_PATTERN }} />
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 grid md:grid-cols-3 gap-10">
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <span className="bg-white rounded-xl p-1.5"><SiteLogo tenant={tenant} /></span>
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
                            {phone && <li className="flex gap-3"><Phone className="w-4 h-4 mt-0.5 shrink-0" /> <a href={`tel:${phone}`} className="hover:text-accent">{phone}</a></li>}
                            {cfg.contact.email && <li className="flex gap-3"><Mail className="w-4 h-4 mt-0.5 shrink-0" /> <a href={`mailto:${cfg.contact.email}`} className="hover:text-accent">{cfg.contact.email}</a></li>}
                            {cfg.contact.alamat && <li className="flex gap-3"><MapPin className="w-4 h-4 mt-0.5 shrink-0" /> <span className="whitespace-pre-line">{cfg.contact.alamat}</span></li>}
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-bold text-accent mb-4">Menu</h3>
                        <ul className="grid grid-cols-2 gap-2 text-sm text-white/85">
                            {flatNav.map((n, i) => <li key={i}><NavHref href={n.href} className="hover:text-accent">{n.label}</NavHref></li>)}
                            <li><Link href={route('public.tracking')} className="hover:text-accent">Cek Status</Link></li>
                            {tenant?.is_docs_enabled && <li><Link href={route('docs.index')} className="hover:text-accent">Panduan</Link></li>}
                        </ul>
                    </div>
                </div>
                <div className="relative border-t border-white/15 py-5 text-center text-xs text-white/60">
                    © {new Date().getFullYear()} {travelName}. {cfg.legalitas.nomor_ppiu}
                </div>
            </footer>

            {waUrl && (
                <a href={waUrl} target="_blank" rel="noopener noreferrer" aria-label="Chat WhatsApp" className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-[#25D366] text-white shadow-lg flex items-center justify-center hover:scale-105 transition">
                    <MessageCircle className="w-7 h-7" />
                </a>
            )}
        </div>
    );
}
