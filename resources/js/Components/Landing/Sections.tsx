import React, { useMemo, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import type { NewsItem } from '@/lib/landing-config';
import { ArrowRight, Images, HeartHandshake, UsersRound, QrCode, Heart, MessageSquare, Newspaper, Award, BadgeCheck, Banknote, Calculator, CalendarCheck, CheckCircle2, ClipboardList, ExternalLink, FileCheck2, Hotel, Mail, MapPin, MessageCircle, Phone, Plane, Quote, ReceiptText, Search, ShieldCheck, Smartphone, Stamp, UserRoundCheck } from 'lucide-react';
import { ISLAMIC_PATTERN, MoreLink, SectionHeading, SiteConfig, socialLinks } from '@/Components/Landing/SiteLayout';
import { LandingPackage, PackageCard, PackageDetailDialog, formatDate, rupiah } from '@/Components/Landing/PackageDetail';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Checkbox } from '@/Components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/Components/ui/accordion';

const page = (slug: string) => route('public.page', { page: slug });

const SWIPE_ITEM = 'w-[85%] shrink-0 snap-start sm:w-auto';

/**
 * Di HP: baris kartu yang digeser ke samping (hemat panjang halaman), lengkap dengan indikator titik
 * dan petunjuk "geser" agar jelas ini carousel. Mulai layar sm: grid biasa. `enabled=false` selalu grid.
 */
function SwipeRow({ children, className = '', enabled = true }: { children: React.ReactNode; className?: string; enabled?: boolean }) {
    const ref = React.useRef<HTMLDivElement>(null);
    const [active, setActive] = useState(0);
    const count = React.Children.count(children);

    if (!enabled) {
        return <div className={`grid gap-6 ${className}`}>{children}</div>;
    }

    const itemStep = () => {
        const el = ref.current;
        const first = el?.firstElementChild as HTMLElement | null;
        return first ? first.offsetWidth + 16 : 1;
    };

    const onScroll = () => {
        const el = ref.current;
        if (el) {
            setActive(Math.min(count - 1, Math.round(el.scrollLeft / itemStep())));
        }
    };

    const goTo = (i: number) => ref.current?.scrollTo({ left: i * itemStep(), behavior: 'smooth' });

    return (
        <div>
            <div
                ref={ref}
                onScroll={onScroll}
                className={`-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-1 no-scrollbar after:w-px after:shrink-0 after:content-[''] sm:mx-0 sm:grid sm:overflow-visible sm:px-0 sm:pb-0 sm:after:hidden ${className}`}
            >
                {children}
            </div>
            {count > 1 && (
                <div className="mt-4 flex items-center justify-center gap-3 sm:hidden">
                    <div className="flex items-center gap-1">
                        {Array.from({ length: count }).map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => goTo(i)}
                                aria-label={`Ke kartu ${i + 1} dari ${count}`}
                                aria-current={i === active}
                                className="flex h-6 items-center px-1"
                            >
                                <span className={`block h-1.5 rounded-full transition-all ${i === active ? 'w-6 bg-primary' : 'w-1.5 bg-primary/25'}`} />
                            </button>
                        ))}
                    </div>
                    <span className="text-xs text-muted-foreground">Geser untuk melihat lainnya</span>
                </div>
            )}
        </div>
    );
}

/** Kotak ikon bulat yang dipakai berulang di kartu. */
function IconTile({ icon: Icon, tone = 'secondary' }: { icon: typeof Phone; tone?: 'secondary' | 'accent' }) {
    return (
        <div className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${tone === 'accent' ? 'bg-accent text-accent-foreground' : 'bg-secondary text-secondary-foreground'}`}>
            <Icon className="size-6" />
        </div>
    );
}

export function StatsBand({ site }: { site: SiteConfig }) {
    const s = site.cfg.stats;
    // Hanya angka yang diisi owner yang tampil; tidak ada angka contoh.
    const items = [
        { label: 'Jamaah diberangkatkan', value: s.jamaah_count },
        { label: 'Tahun pengalaman', value: s.experience_years },
        { label: 'Tingkat kepuasan', value: s.satisfaction_rate },
        { label: 'Tepat jadwal', value: s.on_time_rate },
    ].filter((item) => item.value?.trim());
    if (!items.length) {
        return null;
    }
    return (
        <section className="border-t border-white/10 bg-primary text-white">
            <dl className={`mx-auto grid max-w-5xl grid-cols-2 divide-x divide-white/15 px-4 ${items.length >= 4 ? 'md:grid-cols-4' : items.length === 3 ? 'md:grid-cols-3' : ''}`}>
                {items.map((item) => (
                    <div key={item.label} className="flex flex-col-reverse py-6 text-center">
                        <dt className="text-xs text-white/70">{item.label}</dt>
                        <dd className="text-2xl font-black text-accent md:text-3xl">{item.value}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

/** Prakata, visi, dan misi. `compact` memotong prakata dan menampilkan tautan ke halaman Profil. */
export function AboutSection({ site, compact = false }: { site: SiteConfig; compact?: boolean }) {
    const a = site.cfg.about;
    const misi = (a.misi ?? []).filter(Boolean);
    return (
        <section className="py-12 md:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <SectionHeading eyebrow={`Tentang ${site.brandShort}`} title={compact ? `Mengenal ${site.travelName}` : 'Prakata, Visi & Misi'} />
                <div className="grid gap-8 lg:grid-cols-5">
                    <Card className="relative overflow-visible lg:col-span-3">
                        <Badge className="absolute -top-3 left-6 bg-accent text-accent-foreground">Prakata</Badge>
                        <CardContent className="pt-4">
                            <p className={`whitespace-pre-line text-base leading-relaxed text-foreground/85 ${compact ? 'line-clamp-6' : ''}`}>{a.prakata}</p>
                        </CardContent>
                    </Card>
                    <div className="space-y-6 lg:col-span-2">
                        <Card className="bg-primary text-primary-foreground ring-0">
                            <CardHeader>
                                <CardTitle className="text-sm uppercase tracking-wider text-accent">Visi</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-base leading-relaxed">{a.visi}</p>
                            </CardContent>
                        </Card>
                        {!compact && misi.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-sm uppercase tracking-wider text-primary">Misi</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ol className="space-y-2.5">
                                        {misi.map((m, i) => (
                                            <li key={i} className="flex gap-3 text-sm text-foreground/85">
                                                <Badge variant="secondary" className="size-6 shrink-0 rounded-full p-0">{i + 1}</Badge>
                                                {m}
                                            </li>
                                        ))}
                                    </ol>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
                {compact && <MoreLink href={page('profil')}>Selengkapnya tentang {site.brandShort}</MoreLink>}
            </div>
        </section>
    );
}

export function WhyUsSection({ site, compact = false }: { site: SiteConfig; compact?: boolean }) {
    const items = compact ? site.cfg.why_us.slice(0, 4) : site.cfg.why_us;
    if (!items.length) {
        return null;
    }
    return (
        <section className={`py-12 md:py-20 ${compact ? 'bg-muted/40' : ''}`}>
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                {compact && <SectionHeading eyebrow="Keunggulan" title={`Kenapa Memilih ${site.brandShort}?`} />}
                <SwipeRow className="sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
                    {items.map((w, i) => (
                        <Card key={i} className={`${SWIPE_ITEM} transition hover:ring-accent`}>
                            <CardHeader>
                                <IconTile icon={CheckCircle2} />
                                <CardTitle className="pt-2">{w.title}</CardTitle>
                                <CardDescription className="leading-relaxed">{w.description}</CardDescription>
                            </CardHeader>
                        </Card>
                    ))}
                </SwipeRow>
                {compact && site.cfg.why_us.length > 4 && <MoreLink href={page('keunggulan')}>Lihat semua keunggulan</MoreLink>}
            </div>
        </section>
    );
}

export function LegalSection({ site, compact = false }: { site: SiteConfig; compact?: boolean }) {
    const l = site.cfg.legalitas;
    const docs = [{ nama: 'Izin PPIU', nomor: l.nomor_ppiu }, { nama: 'Akreditasi', nomor: l.akreditasi }, ...(l.documents ?? [])].filter((d) => d.nomor?.trim());
    const shown = compact ? docs.slice(0, 3) : docs;
    // Di Beranda jangan tampilkan blok legalitas kosong; halaman Legalitas tetap menampilkan keterangan.
    if (compact && !shown.length && !l.verify_url) {
        return null;
    }
    return (
        <section className="relative overflow-hidden bg-primary py-12 md:py-20 text-primary-foreground">
            <div className="absolute inset-0" style={{ backgroundImage: ISLAMIC_PATTERN }} />
            <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
                <SectionHeading eyebrow="Legalitas" title={l.title ?? 'Legalitas Resmi'} subtitle={l.subtitle} light />
                {shown.length === 0 && (
                    <p className="text-center text-white/70">Dokumen legalitas sedang diperbarui. Hubungi kami untuk salinan izin resmi.</p>
                )}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {shown.map((doc, i) => (
                        <Card key={i} className="bg-white/5 text-white ring-white/15">
                            <CardContent className="flex items-start gap-4">
                                <IconTile icon={i === 0 ? ShieldCheck : i === 1 ? Award : FileCheck2} tone="accent" />
                                <div>
                                    <p className="text-xs uppercase tracking-wider text-white/60">{doc.nama}</p>
                                    <p className="font-semibold">{doc.nomor}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
                <div className="mt-10 flex flex-wrap justify-center gap-3">
                    {compact && (
                        <Button variant="outline" size="lg" className="h-11 border-white/30 bg-transparent px-6 text-white hover:bg-white/10 hover:text-white" nativeButton={false} render={<Link href={page('legalitas')} />}>
                            Lihat dokumen legalitas <ArrowRight />
                        </Button>
                    )}
                    {l.verify_url && (
                        <Button size="lg" className="h-11 bg-accent px-6 text-accent-foreground hover:bg-accent/90" nativeButton={false} render={<a href={l.verify_url} target="_blank" rel="noopener noreferrer" />}>
                            <BadgeCheck /> Verifikasi izin di situs resmi <ExternalLink />
                        </Button>
                    )}
                </div>
            </div>
        </section>
    );
}

export function TeamSection({ site, compact = false }: { site: SiteConfig; compact?: boolean }) {
    const team = compact ? site.cfg.team.slice(0, 4) : site.cfg.team;
    if (!team.length) {
        return <p className="py-12 md:py-20 text-center text-muted-foreground">Profil tim akan segera ditampilkan.</p>;
    }
    return (
        <section className="py-12 md:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                {compact && <SectionHeading eyebrow="Tim Kami" title={`Tim ${site.brandShort}`} />}
                <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
                    {team.map((m, i) => (
                        <Card key={i} className="gap-0 overflow-hidden py-0 text-center transition hover:ring-accent">
                            <div className="aspect-square bg-secondary">
                                {m.foto ? (
                                    <img src={m.foto} alt={m.nama} className="size-full object-cover" loading="lazy" />
                                ) : (
                                    <div className="flex size-full items-center justify-center text-4xl font-black text-secondary-foreground/60">
                                        {(m.nama ?? '?').replace(/^(Ust\.?|H\.|Hj\.)\s*/i, '').charAt(0)}
                                    </div>
                                )}
                            </div>
                            <CardHeader className="py-4">
                                <CardTitle>{m.nama}</CardTitle>
                                <CardDescription className="text-primary">{m.jabatan}</CardDescription>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
                {compact && site.cfg.team.length > 4 && <MoreLink href={page('tim')}>Lihat seluruh tim</MoreLink>}
            </div>
        </section>
    );
}

export function AppCtaSection({ site }: { site: SiteConfig }) {
    const b = site.cfg.branding;
    return (
        <section className="px-4 py-10 md:py-16 sm:px-6">
            <Card className="relative mx-auto max-w-6xl flex-col items-center gap-5 overflow-hidden bg-secondary p-6 ring-accent/30 sm:gap-8 sm:p-8 md:flex-row md:p-12">
                <div className="absolute -top-10 -right-10 size-60 opacity-60" style={{ backgroundImage: ISLAMIC_PATTERN }} />
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-accent sm:size-20">
                    <Smartphone className="size-8 sm:size-10" />
                </div>
                <div className="relative flex-1 text-center md:text-left">
                    <h2 className="text-xl font-bold text-foreground sm:text-2xl md:text-3xl">{b.cta_app_title}</h2>
                    <p className="mt-2 text-foreground/75">{b.cta_app_subtitle}</p>
                </div>
                <Button size="lg" className="relative h-12 w-full px-7 text-base sm:w-auto" nativeButton={false} render={<a href={b.app_link || route('public.register')} />}>
                    Daftar Sekarang <ArrowRight />
                </Button>
            </Card>
        </section>
    );
}

export function NewsSection({ site, items, compact = false }: { site: SiteConfig; items: NewsItem[]; compact?: boolean }) {
    const news = compact ? items.slice(0, 3) : items;
    if (!news.length) {
        return compact ? null : <p className="py-12 md:py-20 text-center text-muted-foreground">Belum ada berita.</p>;
    }
    return (
        <section className="py-12 md:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                {compact && <SectionHeading eyebrow="Kabar Terbaru" title="Berita Terkini" />}
                <SwipeRow enabled={compact} className="sm:grid-cols-2 sm:gap-6 md:grid-cols-3">
                    {news.map((n) => (
                        <Link key={n.id} href={route('public.news.show', n.slug)} className={`${compact ? SWIPE_ITEM : ''} group block`}>
                            <Card className="h-full gap-0 overflow-hidden py-0 transition group-hover:shadow-md">
                                <div className="aspect-video overflow-hidden bg-muted">
                                    {n.gambar ? (
                                        <img src={n.gambar} alt="" className="size-full object-cover transition group-hover:scale-105" loading="lazy" />
                                    ) : (
                                        <div className="flex size-full items-center justify-center bg-primary/10 text-primary"><Newspaper className="size-10" /></div>
                                    )}
                                </div>
                                <CardHeader className="pt-5">
                                    {formatDate(n.tanggal ?? undefined) && <Badge variant="secondary" className="w-fit">{formatDate(n.tanggal ?? undefined)}</Badge>}
                                    <CardTitle className="pt-1 text-lg leading-snug group-hover:text-primary">{n.judul}</CardTitle>
                                    {n.ringkasan && <CardDescription className="line-clamp-3 text-base">{n.ringkasan}</CardDescription>}
                                </CardHeader>
                                <CardFooter className="mt-auto flex items-center gap-4 pb-5 text-sm text-muted-foreground">
                                    <span className="inline-flex items-center gap-1"><Heart className="size-4" /> {n.likes_count ?? 0}</span>
                                    <span className="inline-flex items-center gap-1"><MessageSquare className="size-4" /> {n.komentar_count ?? 0}</span>
                                    <span className="ml-auto inline-flex items-center gap-1 font-semibold text-primary">Baca <ArrowRight className="size-4" /></span>
                                </CardFooter>
                            </Card>
                        </Link>
                    ))}
                </SwipeRow>
                {compact && <MoreLink href={page('berita')}>Lihat semua berita</MoreLink>}
            </div>
        </section>
    );
}

/** Deretan logo mitra resmi yang diunggah owner. Tidak tampil bila belum ada logo. */
export function PartnersStrip({ site }: { site: SiteConfig }) {
    const logos = site.cfg.partner_logos;
    if (!site.show('partners') || !logos.length) {
        return null;
    }
    return (
        <section className="border-y border-border py-10 md:py-14">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <p className="mb-6 text-center text-xs font-bold uppercase tracking-[0.2em] text-accent">Mitra resmi kami</p>
                <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-6">
                    {logos.map((p, i) => {
                        const img = (
                            <img
                                src={p.logo}
                                alt={p.nama || 'Logo mitra'}
                                title={p.nama}
                                className="max-h-10 w-full object-contain opacity-70 grayscale transition group-hover:opacity-100 group-hover:grayscale-0 sm:max-h-12"
                                loading="lazy"
                            />
                        );
                        const tile = 'group flex h-16 items-center justify-center rounded-xl bg-card p-3 ring-1 ring-foreground/10 transition hover:ring-accent sm:h-20';
                        return (
                            <li key={i}>
                                {p.link ? (
                                    <a href={p.link} target="_blank" rel="noopener noreferrer" className={tile} aria-label={p.nama}>{img}</a>
                                ) : (
                                    <div className={tile}>{img}</div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}

/** Katalog paket. `limit` dipakai Beranda untuk paket unggulan; halaman Paket menampilkan semua dengan pencarian. */
export function PackagesSection({ site, packages, limit }: { site: SiteConfig; packages: LandingPackage[]; limit?: number }) {
    const [selected, setSelected] = useState<LandingPackage | null>(null);
    const [query, setQuery] = useState('');
    const [hideSold, setHideSold] = useState(false);
    const isFull = limit === undefined;

    const shown = useMemo(() => {
        if (!isFull) {
            return [...packages.filter((p) => !p.is_sold), ...packages.filter((p) => p.is_sold)].slice(0, limit);
        }
        const q = query.trim().toLowerCase();
        return packages.filter((p) => (!hideSold || !p.is_sold) && (!q || p.nama_paket.toLowerCase().includes(q) || (p.deskripsi ?? '').toLowerCase().includes(q)));
    }, [packages, query, hideSold, limit, isFull]);

    return (
        <section className={`py-12 md:py-20 ${isFull ? '' : 'bg-muted/40'}`}>
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
                {!isFull && (
                    <SectionHeading eyebrow="Paket Perjalanan" title="Paket Umrah Pilihan" subtitle="Rincian fasilitas, hotel di Madinah, Makkah, Turki, dan Mesir, serta sisa kursi terkini." />
                )}

                {isFull && site.show('search_bar') && packages.length > 3 && (
                    <div className="mx-auto mb-10 flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="relative flex-1">
                            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari paket, misal: Turki" className="h-11 pl-9" aria-label="Cari paket" />
                        </div>
                        <Label className="cursor-pointer gap-2 px-2">
                            <Checkbox checked={hideSold} onCheckedChange={(v) => setHideSold(Boolean(v))} />
                            Sembunyikan yang sold
                        </Label>
                    </div>
                )}

                {shown.length ? (
                    <SwipeRow enabled={!isFull} className="sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                        {shown.map((pkg) => (
                            <div key={pkg.id} className={isFull ? '' : `${SWIPE_ITEM} flex`}>
                                <PackageCard pkg={pkg} onOpen={() => setSelected(pkg)} waUrl={site.waUrl} />
                            </div>
                        ))}
                    </SwipeRow>
                ) : (
                    <p className="py-12 text-center text-muted-foreground">
                        {packages.length ? 'Paket tidak ditemukan.' : 'Paket akan segera tersedia. Hubungi kami untuk info jadwal terdekat.'}
                    </p>
                )}

                {!isFull && packages.length > (limit ?? 0) && <MoreLink href={page('paket')}>Lihat semua paket</MoreLink>}
            </div>
            <PackageDetailDialog key={selected?.id} pkg={selected} onClose={() => setSelected(null)} waUrl={site.waUrl} />
        </section>
    );
}

/** Simulasi tabungan dan cek status pendaftaran. */
export function ToolsSection({ site, packages }: { site: SiteConfig; packages: LandingPackage[] }) {
    const [calcPackageId, setCalcPackageId] = useState<string>(String(packages[0]?.id ?? ''));
    const [calcDp, setCalcDp] = useState(5000000);
    const [calcTenor, setCalcTenor] = useState('12');
    const selectedPkg = packages.find((p) => String(p.id) === calcPackageId);
    const monthly = Math.ceil(Math.max(0, (selectedPkg?.harga ?? 0) - calcDp) / (Number(calcTenor) || 1));

    const [code, setCode] = useState('');
    const [pin, setPin] = useState('');
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (code.trim()) {
            router.visit(route('public.tracking', { code: code.trim(), pin: pin.trim() }));
        }
    };

    const showCalc = site.show('kalkulator') && packages.length > 0;
    const showTrack = site.show('tracking');
    if (!showCalc && !showTrack) {
        return null;
    }

    return (
        <section className="bg-muted/40 py-10 md:py-16">
            <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-2">
                {showCalc && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-xl"><Calculator className="size-5 text-primary" /> Simulasi Tabungan Umrah</CardTitle>
                            <CardDescription>Perkiraan setoran per bulan sesuai paket dan uang muka.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="calc-paket">Paket</Label>
                                <Select value={calcPackageId} onValueChange={(v) => setCalcPackageId(String(v ?? ''))}>
                                    <SelectTrigger id="calc-paket" className="h-11 w-full">
                                        <SelectValue>{selectedPkg ? `${selectedPkg.nama_paket} — ${rupiah(selectedPkg.harga)}` : 'Pilih paket'}</SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {packages.map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.nama_paket} — {rupiah(p.harga)}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="calc-dp">Uang muka (Rp)</Label>
                                    <Input id="calc-dp" type="number" min={0} step={500000} value={calcDp} onChange={(e) => setCalcDp(Number(e.target.value))} className="h-11" />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="calc-tenor">Lama menabung</Label>
                                    <Select value={calcTenor} onValueChange={(v) => setCalcTenor(String(v ?? '12'))}>
                                        <SelectTrigger id="calc-tenor" className="h-11 w-full">
                                            <SelectValue>{`${calcTenor} bulan`}</SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {['3', '6', '12', '18', '24'].map((t) => <SelectItem key={t} value={t}>{t} bulan</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter className="justify-between bg-primary text-primary-foreground">
                            <span className="text-sm text-white/80">Setoran per bulan</span>
                            <span className="text-2xl font-black text-accent">{rupiah(monthly)}</span>
                        </CardFooter>
                    </Card>
                )}
                {showTrack && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-xl"><Search className="size-5 text-primary" /> Cek Status Pendaftaran</CardTitle>
                            <CardDescription>Pantau pembayaran, invoice, dan dokumen keberangkatan Anda.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-4">
                                <div className="space-y-1.5">
                                    <Label htmlFor="track-code">Kode pendaftaran / No. invoice / No. WhatsApp</Label>
                                    <Input id="track-code" value={code} onChange={(e) => setCode(e.target.value)} required placeholder="Contoh: REG-2026-0012" className="h-11" />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="track-pin">4 digit terakhir NIK KTP</Label>
                                    <Input id="track-pin" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="••••" className="h-11 tracking-[0.5em]" />
                                </div>
                                <Button type="submit" size="lg" className="h-11 w-full text-base">Cek Status</Button>
                            </form>
                        </CardContent>
                    </Card>
                )}
            </div>
        </section>
    );
}

/** Ajakan mengikuti akun sosial media travel; tidak tampil bila belum ada akun yang diisi. */
export function SocialSection({ site }: { site: SiteConfig }) {
    const socials = socialLinks(site);
    if (!socials.length) {
        return null;
    }

    return (
        <section className="bg-secondary/40 py-12 md:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
                <SectionHeading eyebrow="Ikuti Kami" title="Kabar Terbaru di Sosial Media" subtitle="Dokumentasi keberangkatan, info promo, dan kajian manasik setiap pekan." />
                <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {socials.map((s) => (
                        <a
                            key={s.key}
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-md"
                        >
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground group-hover:bg-accent group-hover:text-accent-foreground">
                                <s.icon className="size-5" />
                            </span>
                            <span className="min-w-0">
                                <span className="block font-semibold text-foreground">{s.label}</span>
                                <span className="block truncate text-sm text-muted-foreground">{s.handle}</span>
                            </span>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function ContactSection({ site }: { site: SiteConfig }) {
    const c = site.cfg.contact;
    const socials = socialLinks(site);
    const cards = [
        site.phone && { icon: Phone, label: 'Telepon / WhatsApp', value: site.phone, href: `tel:${site.phone}` },
        c.email && { icon: Mail, label: 'Email', value: c.email, href: `mailto:${c.email}` },
        c.alamat && { icon: MapPin, label: 'Alamat Kantor', value: c.alamat, href: c.maps_url || undefined },
    ].filter(Boolean) as Array<{ icon: typeof Phone; label: string; value: string; href?: string }>;

    return (
        <section className="py-12 md:py-20">
            <div className="mx-auto max-w-5xl space-y-10 px-4 sm:px-6">
                {cards.length ? (
                    <div className="grid gap-5 md:grid-cols-3">
                        {cards.map((card) => (
                            <Card key={card.label} className="transition hover:ring-accent">
                                <CardHeader>
                                    <IconTile icon={card.icon} />
                                    <CardDescription className="pt-2 text-xs uppercase tracking-wider">{card.label}</CardDescription>
                                    <CardTitle className="break-words whitespace-pre-line">{card.value}</CardTitle>
                                </CardHeader>
                                {card.href && (
                                    <CardFooter>
                                        <Button
                                            variant="link"
                                            className="px-0"
                                            nativeButton={false}
                                            render={<a href={card.href} target={card.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" />}
                                        >
                                            {card.href.startsWith('tel:') ? 'Telepon sekarang' : card.href.startsWith('mailto:') ? 'Kirim email' : 'Buka di Google Maps'} <ArrowRight />
                                        </Button>
                                    </CardFooter>
                                )}
                            </Card>
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-muted-foreground">Informasi kontak akan segera diperbarui.</p>
                )}

                {site.waUrl && (
                    <Card className="relative flex-col items-center gap-5 overflow-hidden bg-primary p-6 text-primary-foreground ring-0 sm:p-8 md:flex-row md:p-10">
                        <div className="absolute inset-0" style={{ backgroundImage: ISLAMIC_PATTERN }} />
                        <div className="relative flex-1 text-center md:text-left">
                            <h2 className="text-2xl font-bold">Konsultasi gratis dengan tim kami</h2>
                            <p className="mt-2 text-white/80">Tanyakan jadwal, paket, atau persyaratan umrah langsung lewat WhatsApp.</p>
                        </div>
                        <Button size="lg" className="relative h-12 w-full bg-accent px-7 text-base text-accent-foreground hover:bg-accent/90 sm:w-auto" nativeButton={false} render={<a href={site.waUrl} target="_blank" rel="noopener noreferrer" />}>
                            <MessageCircle /> Chat WhatsApp
                        </Button>
                    </Card>
                )}

                {socials.length > 0 && (
                    <div className="text-center">
                        <p className="mb-4 text-sm text-muted-foreground">Ikuti kami di media sosial</p>
                        <div className="flex flex-wrap justify-center gap-3">
                            {socials.map((s) => (
                                <Button key={s.key} variant="outline" size="lg" className="h-10 px-4" nativeButton={false} render={<a href={s.url} target="_blank" rel="noopener noreferrer" />}>
                                    <s.icon className="size-4" /> {s.label}
                                </Button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}

/**
 * Ringkasan fakta yang bisa dibuktikan, tepat di bawah banner: izin (bila diisi) dan fitur transparansi sistem.
 */
export function TrustBar({ site }: { site: SiteConfig }) {
    const l = site.cfg.legalitas;
    const items = [
        l.nomor_ppiu?.trim() && { icon: ShieldCheck, text: l.nomor_ppiu },
        l.akreditasi?.trim() && { icon: Award, text: l.akreditasi },
        { icon: ReceiptText, text: 'Invoice resmi bisa diverifikasi online' },
        { icon: Search, text: 'Status pendaftaran bisa dicek kapan saja' },
    ].filter(Boolean) as Array<{ icon: typeof Phone; text: string }>;

    return (
        <section className="border-b border-border bg-secondary/60">
            <ul className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 py-4 text-sm font-medium text-secondary-foreground sm:px-6">
                {items.map((item) => (
                    <li key={item.text} className="flex items-center gap-2">
                        <item.icon className="size-4 shrink-0 text-primary" /> {item.text}
                    </li>
                ))}
            </ul>
        </section>
    );
}

const STEPS = [
    { icon: ClipboardList, title: 'Pilih paket', text: 'Bandingkan jadwal, hotel, dan fasilitas di halaman Paket.' },
    { icon: UserRoundCheck, title: 'Daftar online', text: 'Isi data diri dan unggah KTP serta KK. Selesai dalam beberapa menit.' },
    { icon: Banknote, title: 'Bayar uang muka', text: 'Transfer ke rekening resmi perusahaan, lalu unggah bukti transfer.' },
    { icon: CalendarCheck, title: 'Pantau & berangkat', text: 'Cek pembayaran, invoice, dan jadwal keberangkatan secara online.' },
];

/** Alur pendaftaran 4 langkah, sesuai alur aplikasi. */
export function StepsSection() {
    return (
        <section className="py-12 md:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <SectionHeading eyebrow="Cara Daftar" title="Empat langkah menuju Baitullah" />
                <ol className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
                    {STEPS.map((step, i) => (
                        <li key={step.title}>
                            <Card className="h-full" size="sm">
                                <CardHeader className="flex flex-row items-start gap-4 sm:block">
                                    <div className="flex items-center justify-between sm:mb-2">
                                        <IconTile icon={step.icon} />
                                        <span className="hidden text-4xl font-black text-primary/15 sm:block">{i + 1}</span>
                                    </div>
                                    <div>
                                        <CardTitle className="text-base"><span className="mr-1 text-primary sm:hidden">{i + 1}.</span>{step.title}</CardTitle>
                                        <CardDescription className="mt-1 leading-relaxed">{step.text}</CardDescription>
                                    </div>
                                </CardHeader>
                            </Card>
                        </li>
                    ))}
                </ol>
                <div className="mt-8 grid grid-cols-2 gap-3 sm:mx-auto sm:mt-10 sm:flex sm:w-fit">
                    <Button size="lg" className="h-11 px-6" nativeButton={false} render={<Link href={route('public.register')} />}>
                        Daftar sekarang <ArrowRight />
                    </Button>
                    <Button variant="outline" size="lg" className="h-11 px-6" nativeButton={false} render={<Link href={page('paket')} />}>
                        Lihat paket
                    </Button>
                </div>
            </div>
        </section>
    );
}

const FIVE_PASTI = [
    { icon: Stamp, title: 'Pasti travelnya berizin', text: 'Terdaftar resmi sebagai Penyelenggara Perjalanan Ibadah Umrah.' },
    { icon: CalendarCheck, title: 'Pasti jadwalnya', text: 'Tanggal keberangkatan dan kepulangan jelas sejak awal.' },
    { icon: Plane, title: 'Pasti terbangnya', text: 'Tiket pesawat pulang-pergi terkonfirmasi.' },
    { icon: Hotel, title: 'Pasti hotelnya', text: 'Hotel di Makkah dan Madinah jelas nama dan lokasinya.' },
    { icon: BadgeCheck, title: 'Pasti visanya', text: 'Visa umrah diurus sesuai ketentuan resmi.' },
];

/** Gerakan "5 Pasti Umrah" dari Kementerian Agama RI, panduan calon jamaah memilih travel yang aman. */
export function FivePastiSection() {
    return (
        <section className="py-12 md:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <SectionHeading eyebrow="Standar Kemenag RI" title="Komitmen 5 Pasti Umrah" subtitle="Panduan resmi Kementerian Agama agar calon jamaah terhindar dari travel bermasalah." />
                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
                    {FIVE_PASTI.map((item, idx) => (
                        <Card key={item.title} size="sm" className={`text-center ${idx === FIVE_PASTI.length - 1 ? 'col-span-2 lg:col-span-1' : ''}`}>
                            <CardHeader className="items-center">
                                <div className="mx-auto"><IconTile icon={item.icon} /></div>
                                <CardTitle className="pt-2">{item.title}</CardTitle>
                                <CardDescription>{item.text}</CardDescription>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function TestimonialsSection({ site }: { site: SiteConfig }) {
    const items = site.cfg.testimonials;
    if (!site.show('testimoni') || !items.length) {
        return null;
    }
    return (
        <section className="bg-muted/40 py-12 md:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <SectionHeading eyebrow="Testimoni" title="Kata jamaah kami" />
                <SwipeRow className="sm:grid-cols-2 sm:gap-6 md:grid-cols-3">
                    {items.slice(0, 6).map((t, i) => (
                        <Card key={i} className={SWIPE_ITEM}>
                            <CardContent className="space-y-4">
                                <Quote className="size-8 text-accent" />
                                <p className="whitespace-pre-line leading-relaxed text-foreground/85">{t.isi}</p>
                            </CardContent>
                            <CardFooter className="mt-auto gap-3 border-t py-4">
                                {t.foto ? (
                                    <img src={t.foto} alt={t.nama} className="size-10 rounded-full object-cover" loading="lazy" />
                                ) : (
                                    <span className="flex size-10 items-center justify-center rounded-full bg-secondary font-bold text-secondary-foreground">{t.nama?.charAt(0)}</span>
                                )}
                                <div>
                                    <p className="font-semibold text-foreground">{t.nama}</p>
                                    <p className="text-xs text-muted-foreground">{[t.kota, t.tahun].filter(Boolean).join(' · ')}</p>
                                </div>
                            </CardFooter>
                        </Card>
                    ))}
                </SwipeRow>
            </div>
        </section>
    );
}

export function FaqSection({ site }: { site: SiteConfig }) {
    const items = site.cfg.faq;
    if (!site.show('faq') || !items.length) {
        return null;
    }
    return (
        <section className="py-12 md:py-20">
            <div className="mx-auto max-w-3xl px-4 sm:px-6">
                <SectionHeading eyebrow="FAQ" title="Pertanyaan yang sering diajukan" />
                <Card>
                    <CardContent>
                        <Accordion>
                            {items.map((f, i) => (
                                <AccordionItem key={i} value={i}>
                                    <AccordionTrigger className="text-base">{f.q}</AccordionTrigger>
                                    <AccordionContent className="whitespace-pre-line leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                </Card>
                {site.waUrl && (
                    <p className="mt-6 text-center text-sm text-muted-foreground">
                        Pertanyaan Anda belum terjawab?{' '}
                        <Button variant="link" className="h-auto px-0" nativeButton={false} render={<a href={site.waUrl} target="_blank" rel="noopener noreferrer" />}>
                            Tanya langsung via WhatsApp
                        </Button>
                    </p>
                )}
            </div>
        </section>
    );
}

export interface OfficialBank {
    id: number;
    nama_bank: string;
    nomor_rekening: string;
    atas_nama: string;
}

/** Daftar rekening resmi beserta peringatan transfer, untuk mencegah penipuan atas nama travel. */
export function OfficialBanksSection({ banks }: { banks: OfficialBank[] }) {
    if (!banks.length) {
        return null;
    }
    return (
        <section className="py-10 md:py-16">
            <div className="mx-auto max-w-5xl px-4 sm:px-6">
                <SectionHeading eyebrow="Pembayaran Aman" title="Rekening resmi perusahaan" subtitle="Lakukan pembayaran hanya ke rekening di bawah ini. Kami tidak pernah meminta transfer ke rekening pribadi." />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {banks.map((b) => (
                        <Card key={b.id}>
                            <CardHeader>
                                <CardDescription className="flex items-center gap-2 font-semibold text-foreground"><Banknote className="size-4 text-primary" /> {b.nama_bank}</CardDescription>
                                <CardTitle className="font-mono text-xl tracking-wide">{b.nomor_rekening}</CardTitle>
                                <CardDescription>a.n. {b.atas_nama}</CardDescription>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}

/**
 * Pembuka di bawah carousel: satu kalimat besar dan tiga tombol besar. Dibuat untuk calon jamaah
 * lansia — langsung jelas harus menekan apa.
 */
export function IntroHero({ site }: { site: SiteConfig }) {
    const { cfg, waUrl } = site;
    return (
        <section className="relative overflow-hidden bg-primary text-primary-foreground">
            <div className="absolute inset-0 opacity-60" style={{ backgroundImage: ISLAMIC_PATTERN }} aria-hidden />
            <div className="relative mx-auto max-w-6xl px-4 py-10 text-center sm:px-6 md:py-14">
                {cfg.branding.tagline && cfg.branding.tagline.toLowerCase() !== (cfg.hero.title ?? "").toLowerCase() && <p className="text-base font-bold tracking-wide text-accent md:text-lg">{cfg.branding.tagline}</p>}
                <h1 className="mx-auto mt-3 max-w-4xl text-3xl font-black leading-tight md:text-5xl">{cfg.hero.title}</h1>
                {cfg.hero.subtitle && <p className="mx-auto mt-4 max-w-3xl text-lg text-primary-foreground/85 md:text-xl">{cfg.hero.subtitle}</p>}
                <div className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
                    <Button size="lg" variant="secondary" className="h-14 text-lg font-bold" nativeButton={false} render={<Link href={page('paket')} />}>
                        <Plane /> Lihat Paket
                    </Button>
                    {waUrl && (
                        <Button size="lg" className="h-14 bg-[#25D366] text-lg font-bold text-white hover:bg-[#1ebe5b]" nativeButton={false} render={<a href={waUrl} target="_blank" rel="noopener noreferrer" />}>
                            <MessageCircle /> Tanya via WhatsApp
                        </Button>
                    )}
                    <Button size="lg" variant="outline" className="h-14 border-white/40 bg-transparent text-lg font-bold text-white hover:bg-white/10 hover:text-white" nativeButton={false} render={<Link href={route('public.tracking')} />}>
                        <Search /> Cek Status
                    </Button>
                </div>
            </div>
        </section>
    );
}

/** Layanan pendampingan lansia — hanya tampil bila owner mengisinya (tidak ada klaim bawaan). */
export function SeniorCareSection({ site }: { site: SiteConfig }) {
    const items = site.cfg.senior_care;
    if (!items.length) {
        return null;
    }
    return (
        <section className="bg-secondary/40 py-12 md:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <SectionHeading eyebrow="Ramah Lansia" title="Orang Tua Tenang, Keluarga Tenang" subtitle="Pendampingan yang kami siapkan khusus untuk jamaah lanjut usia." />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((item) => (
                        <Card key={item.judul} className="h-full">
                            <CardHeader className="flex flex-row items-start gap-4">
                                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground"><HeartHandshake className="size-6" /></span>
                                <div>
                                    <CardTitle className="text-lg">{item.judul}</CardTitle>
                                    {item.deskripsi && <CardDescription className="mt-1 text-base leading-relaxed">{item.deskripsi}</CardDescription>}
                                </div>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}

/** Galeri foto dokumentasi asli (keberangkatan, manasik). Tidak tampil bila kosong. */
export function GallerySection({ site }: { site: SiteConfig }) {
    const photos = site.cfg.gallery;
    const [open, setOpen] = useState<number | null>(null);
    if (!photos.length) {
        return null;
    }
    const current = open !== null ? photos[open] : null;
    return (
        <section className="py-12 md:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <SectionHeading eyebrow="Dokumentasi" title="Momen Bersama Jamaah" />
                <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4">
                    {photos.map((photo, i) => (
                        <button
                            key={photo.gambar}
                            type="button"
                            onClick={() => setOpen(i)}
                            className={`group relative overflow-hidden rounded-2xl bg-muted ${i === 0 ? 'col-span-2 row-span-2 aspect-square md:aspect-auto' : 'aspect-square'}`}
                            aria-label={photo.keterangan || 'Lihat foto'}
                        >
                            <img src={photo.gambar} alt={photo.keterangan ?? ''} loading="lazy" className="size-full object-cover transition group-hover:scale-105" />
                            {photo.keterangan && (
                                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-left text-sm font-semibold text-white">{photo.keterangan}</span>
                            )}
                        </button>
                    ))}
                </div>
            </div>
            {current && (
                <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4" role="dialog" aria-modal onClick={() => setOpen(null)}>
                    <img src={current.gambar} alt={current.keterangan ?? ''} className="max-h-[80dvh] max-w-full rounded-xl object-contain" />
                    {current.keterangan && <p className="mt-3 text-center text-lg text-white">{current.keterangan}</p>}
                    <Button size="lg" variant="secondary" className="mt-4 h-12 text-base" onClick={() => setOpen(null)}>Tutup</Button>
                </div>
            )}
        </section>
    );
}

/** Untuk anak yang mendaftarkan orang tua: semua langkah ini memakai fitur yang memang sudah ada. */
export function FamilySection() {
    const points = [
        { icon: UsersRound, title: 'Daftarkan orang tua dari HP Anda', text: 'Isi formulir atas nama orang tua. Cukup foto KTP, data terisi otomatis.' },
        { icon: QrCode, title: 'Pantau dengan kartu QR', text: 'Setelah daftar, simpan kartu QR atau kirim link status ke WhatsApp keluarga.' },
        { icon: ReceiptText, title: 'Pembayaran tercatat rapi', text: 'Setiap pembayaran punya invoice yang bisa dicek keasliannya kapan saja.' },
    ];
    return (
        <section className="py-12 md:py-20">
            <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-2">
                <div>
                    <SectionHeading eyebrow="Untuk Keluarga" title="Ingin memberangkatkan Ayah & Ibu?" subtitle="Anda yang mengurus pendaftaran, orang tua tinggal fokus beribadah." />
                    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Button size="lg" className="h-14 text-base" nativeButton={false} render={<Link href={route('public.register')} />}>Daftarkan Orang Tua <ArrowRight /></Button>
                        <Button size="lg" variant="outline" className="h-14 text-base" nativeButton={false} render={<Link href={route('public.tracking')} />}>Cek Status Pendaftaran</Button>
                    </div>
                </div>
                <ol className="grid gap-3">
                    {points.map((p, i) => (
                        <li key={p.title} className="flex gap-4 rounded-2xl border border-border bg-card p-4">
                            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-lg font-black text-secondary-foreground">{i + 1}</span>
                            <div>
                                <p className="flex items-center gap-2 text-lg font-bold text-foreground"><p.icon className="size-5 text-primary" /> {p.title}</p>
                                <p className="mt-1 text-base text-muted-foreground">{p.text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
