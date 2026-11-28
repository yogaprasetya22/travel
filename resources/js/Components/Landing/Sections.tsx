import React, { useMemo, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { ArrowRight, Award, Calculator, CheckCircle2, FileCheck2, Mail, MapPin, MessageCircle, Phone, Search, ShieldCheck, Smartphone } from 'lucide-react';
import { ISLAMIC_PATTERN, MoreLink, SectionHeading, SiteConfig, socialLinks } from '@/Components/Landing/SiteLayout';
import { LandingPackage, PackageCard, PackageDetailDialog, formatDate, rupiah } from '@/Components/Landing/PackageDetail';

const inputClass = 'w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30';
const page = (slug: string) => route('public.page', { page: slug });

export function StatsBand({ site }: { site: SiteConfig }) {
    const s = site.cfg.stats;
    return (
        <section className="bg-primary text-white border-t border-white/10">
            <dl className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 divide-x divide-white/15">
                {[
                    { label: 'Jamaah diberangkatkan', value: s.jamaah_count },
                    { label: 'Tahun pengalaman', value: s.experience_years },
                    { label: 'Tingkat kepuasan', value: s.satisfaction_rate },
                    { label: 'Tepat jadwal', value: s.on_time_rate },
                ].map((item) => (
                    <div key={item.label} className="py-6 text-center flex flex-col-reverse">
                        <dt className="text-xs text-white/70">{item.label}</dt>
                        <dd className="text-2xl md:text-3xl font-black text-accent">{item.value}</dd>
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
        <section className="py-20">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <SectionHeading eyebrow={`Tentang ${site.brandShort}`} title={compact ? `Mengenal ${site.travelName}` : 'Prakata, Visi & Misi'} />
                <div className="grid lg:grid-cols-5 gap-8">
                    <div className="lg:col-span-3 bg-card border border-border rounded-2xl p-8 relative">
                        <span className="absolute -top-4 left-8 px-3 py-1 rounded-full bg-accent text-accent-foreground text-xs font-bold">Prakata</span>
                        <p className={`text-base leading-relaxed text-foreground/85 whitespace-pre-line ${compact ? 'line-clamp-6' : ''}`}>{a.prakata}</p>
                    </div>
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-primary text-primary-foreground rounded-2xl p-6">
                            <h3 className="text-sm font-bold tracking-wider uppercase text-accent mb-2">Visi</h3>
                            <p className="text-base leading-relaxed">{a.visi}</p>
                        </div>
                        {!compact && misi.length > 0 && (
                            <div className="bg-card border border-border rounded-2xl p-6">
                                <h3 className="text-sm font-bold tracking-wider uppercase text-primary mb-3">Misi</h3>
                                <ol className="space-y-2.5">
                                    {misi.map((m, i) => (
                                        <li key={i} className="flex gap-3 text-sm text-foreground/85">
                                            <span className="w-6 h-6 shrink-0 rounded-full bg-secondary text-secondary-foreground font-bold text-xs flex items-center justify-center">{i + 1}</span>
                                            {m}
                                        </li>
                                    ))}
                                </ol>
                            </div>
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
        <section className={`py-20 ${compact ? 'bg-muted/40' : ''}`}>
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                {compact && <SectionHeading eyebrow="Keunggulan" title={`Kenapa Memilih ${site.brandShort}?`} />}
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {items.map((w, i) => (
                        <div key={i} className="bg-card border border-border rounded-2xl p-6 hover:border-accent transition">
                            <div className="w-11 h-11 rounded-xl bg-secondary text-secondary-foreground flex items-center justify-center mb-4">
                                <CheckCircle2 className="w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-foreground mb-2">{w.title}</h3>
                            <p className="text-sm text-muted-foreground leading-relaxed">{w.description}</p>
                        </div>
                    ))}
                </div>
                {compact && site.cfg.why_us.length > 4 && <MoreLink href={page('keunggulan')}>Lihat semua keunggulan</MoreLink>}
            </div>
        </section>
    );
}

export function LegalSection({ site, compact = false }: { site: SiteConfig; compact?: boolean }) {
    const l = site.cfg.legalitas;
    const docs = [{ nama: 'Izin PPIU', nomor: l.nomor_ppiu }, { nama: 'Akreditasi', nomor: l.akreditasi }, ...(l.documents ?? [])].filter((d) => d.nomor || d.nama);
    const shown = compact ? docs.slice(0, 3) : docs;
    return (
        <section className="py-20 bg-primary text-primary-foreground relative overflow-hidden">
            <div className="absolute inset-0" style={{ backgroundImage: ISLAMIC_PATTERN }} />
            <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
                <SectionHeading eyebrow="Legalitas" title={l.title ?? 'Legalitas Resmi'} subtitle={l.subtitle} light />
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {shown.map((doc, i) => (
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
                {compact && (
                    <div className="text-center mt-10">
                        <Link href={page('legalitas')} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/30 text-white font-semibold hover:bg-white/10">
                            Lihat dokumen legalitas <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );
}

export function TeamSection({ site, compact = false }: { site: SiteConfig; compact?: boolean }) {
    const team = compact ? site.cfg.team.slice(0, 4) : site.cfg.team;
    if (!team.length) {
        return <p className="text-center text-muted-foreground py-20">Profil tim akan segera ditampilkan.</p>;
    }
    return (
        <section className="py-20">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                {compact && <SectionHeading eyebrow="Tim Kami" title={`Tim ${site.brandShort}`} />}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {team.map((m, i) => (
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
                {compact && site.cfg.team.length > 4 && <MoreLink href={page('tim')}>Lihat seluruh tim</MoreLink>}
            </div>
        </section>
    );
}

export function AppCtaSection({ site }: { site: SiteConfig }) {
    const b = site.cfg.branding;
    return (
        <section className="py-16 px-4 sm:px-6">
            <div className="max-w-6xl mx-auto rounded-3xl bg-secondary border border-accent/30 p-8 md:p-12 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
                <div className="absolute -right-10 -top-10 w-60 h-60 opacity-60" style={{ backgroundImage: ISLAMIC_PATTERN }} />
                <div className="w-20 h-20 shrink-0 rounded-2xl bg-primary text-accent flex items-center justify-center">
                    <Smartphone className="w-10 h-10" />
                </div>
                <div className="flex-1 text-center md:text-left relative">
                    <h2 className="text-2xl md:text-3xl font-bold text-foreground">{b.cta_app_title}</h2>
                    <p className="mt-2 text-foreground/75">{b.cta_app_subtitle}</p>
                </div>
                <a href={b.app_link || route('public.register')} className="relative shrink-0 inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90">
                    Daftar Sekarang <ArrowRight className="w-5 h-5" />
                </a>
            </div>
        </section>
    );
}

export function NewsSection({ site, compact = false }: { site: SiteConfig; compact?: boolean }) {
    const news = compact ? site.cfg.news.slice(0, 3) : site.cfg.news;
    if (!news.length) {
        return compact ? null : <p className="text-center text-muted-foreground py-20">Belum ada berita.</p>;
    }
    return (
        <section className="py-20">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                {compact && <SectionHeading eyebrow="Kabar Terbaru" title="Berita Terkini" />}
                <div className="grid md:grid-cols-3 gap-6">
                    {news.map((n, i) => {
                        const body = (
                            <>
                                {n.gambar && (
                                    <div className="aspect-video bg-muted overflow-hidden">
                                        <img src={n.gambar} alt="" className="w-full h-full object-cover group-hover:scale-105 transition" loading="lazy" />
                                    </div>
                                )}
                                <div className="p-5 flex flex-col flex-1">
                                    {formatDate(n.tanggal) && <p className="text-xs font-semibold text-accent mb-2">{formatDate(n.tanggal)}</p>}
                                    <h3 className="font-bold text-foreground leading-snug group-hover:text-primary">{n.judul}</h3>
                                    <p className={`text-sm text-muted-foreground mt-2 whitespace-pre-line ${compact ? 'line-clamp-3' : ''}`}>{n.ringkasan}</p>
                                    {n.link && <span className="mt-auto pt-4 text-sm font-semibold text-primary inline-flex items-center gap-1">Baca selengkapnya <ArrowRight className="w-4 h-4" /></span>}
                                </div>
                            </>
                        );
                        const cls = 'group bg-card border border-border rounded-2xl overflow-hidden flex flex-col hover:shadow-md transition';
                        return n.link ? (
                            <a key={i} href={n.link} target="_blank" rel="noopener noreferrer" className={cls}>{body}</a>
                        ) : (
                            <article key={i} className={cls}>{body}</article>
                        );
                    })}
                </div>
                {compact && site.cfg.news.length > 3 && <MoreLink href={page('berita')}>Lihat semua berita</MoreLink>}
            </div>
        </section>
    );
}

export function PartnersStrip({ site }: { site: SiteConfig }) {
    const names = [...site.cfg.partners.airlines, ...site.cfg.partners.hotels];
    if (!site.show('partners') || !names.length) {
        return null;
    }
    return (
        <section className="py-10 border-y border-border">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm font-semibold text-muted-foreground">
                <span className="text-xs uppercase tracking-widest text-accent">Mitra kami</span>
                {names.map((p) => <span key={p}>{p}</span>)}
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
        <section className={`py-20 ${isFull ? '' : 'bg-muted/40'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                {!isFull && (
                    <SectionHeading eyebrow="Paket Perjalanan" title="Paket Umrah Pilihan" subtitle="Rincian fasilitas, hotel di Madinah, Makkah, Turki, dan Mesir, serta sisa kursi terkini." />
                )}

                {isFull && site.show('search_bar') && packages.length > 3 && (
                    <div className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto mb-10">
                        <label className="relative flex-1">
                            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari paket, misal: Turki" className={`${inputClass} pl-11`} aria-label="Cari paket" />
                        </label>
                        <label className="flex items-center gap-2 px-4 text-sm cursor-pointer select-none">
                            <input type="checkbox" checked={hideSold} onChange={(e) => setHideSold(e.target.checked)} className="rounded text-primary" />
                            Sembunyikan yang sold
                        </label>
                    </div>
                )}

                {shown.length ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {shown.map((pkg) => <PackageCard key={pkg.id} pkg={pkg} onOpen={() => setSelected(pkg)} />)}
                    </div>
                ) : (
                    <p className="text-center text-muted-foreground py-12">
                        {packages.length ? 'Paket tidak ditemukan.' : 'Paket akan segera tersedia. Hubungi kami untuk info jadwal terdekat.'}
                    </p>
                )}

                {!isFull && packages.length > (limit ?? 0) && <MoreLink href={page('paket')}>Lihat semua paket</MoreLink>}
            </div>
            <PackageDetailDialog key={selected?.id} pkg={selected} onClose={() => setSelected(null)} />
        </section>
    );
}

/** Simulasi tabungan dan cek status pendaftaran. */
export function ToolsSection({ site, packages }: { site: SiteConfig; packages: LandingPackage[] }) {
    const [calcPackageId, setCalcPackageId] = useState<number>(packages[0]?.id ?? 0);
    const [calcDp, setCalcDp] = useState(5000000);
    const [calcTenor, setCalcTenor] = useState(12);
    const price = packages.find((p) => p.id === calcPackageId)?.harga ?? 0;
    const monthly = Math.ceil(Math.max(0, price - calcDp) / (calcTenor || 1));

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
        <section className="py-16 bg-muted/40">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-6">
                {showCalc && (
                    <div className="bg-card border border-border rounded-2xl p-6 md:p-8">
                        <h3 className="text-xl font-bold flex items-center gap-2 mb-1"><Calculator className="w-5 h-5 text-primary" /> Simulasi Tabungan Umrah</h3>
                        <p className="text-sm text-muted-foreground mb-6">Perkiraan setoran per bulan sesuai paket dan uang muka.</p>
                        <div className="space-y-4">
                            <label className="block text-sm font-medium">
                                Paket
                                <select value={calcPackageId} onChange={(e) => setCalcPackageId(Number(e.target.value))} className={`${inputClass} mt-1`}>
                                    {packages.map((p) => <option key={p.id} value={p.id}>{p.nama_paket} — {rupiah(p.harga)}</option>)}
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
                {showTrack && (
                    <div className="bg-card border border-border rounded-2xl p-6 md:p-8">
                        <h3 className="text-xl font-bold flex items-center gap-2 mb-1"><Search className="w-5 h-5 text-primary" /> Cek Status Pendaftaran</h3>
                        <p className="text-sm text-muted-foreground mb-6">Pantau pembayaran, invoice, dan dokumen keberangkatan Anda.</p>
                        <form onSubmit={submit} className="space-y-4">
                            <label className="block text-sm font-medium">
                                Kode pendaftaran / No. invoice / No. WhatsApp
                                <input value={code} onChange={(e) => setCode(e.target.value)} required placeholder="Contoh: REG-2026-0012" className={`${inputClass} mt-1`} />
                            </label>
                            <label className="block text-sm font-medium">
                                4 digit terakhir NIK KTP
                                <input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="••••" className={`${inputClass} mt-1 tracking-[0.5em]`} />
                            </label>
                            <button type="submit" className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90">Cek Status</button>
                        </form>
                    </div>
                )}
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
        <section className="py-20">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
                {cards.length ? (
                    <div className="grid md:grid-cols-3 gap-5">
                        {cards.map((card) => {
                            const inner = (
                                <>
                                    <div className="w-12 h-12 rounded-xl bg-secondary text-secondary-foreground flex items-center justify-center mb-4"><card.icon className="w-6 h-6" /></div>
                                    <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{card.label}</p>
                                    <p className="font-semibold text-foreground whitespace-pre-line break-words">{card.value}</p>
                                </>
                            );
                            const cls = 'block bg-card border border-border rounded-2xl p-6 hover:border-accent transition';
                            return card.href ? (
                                <a key={card.label} href={card.href} target={card.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className={cls}>{inner}</a>
                            ) : (
                                <div key={card.label} className={cls}>{inner}</div>
                            );
                        })}
                    </div>
                ) : (
                    <p className="text-center text-muted-foreground">Informasi kontak akan segera diperbarui.</p>
                )}

                {site.waUrl && (
                    <div className="rounded-3xl bg-primary text-primary-foreground p-8 md:p-10 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
                        <div className="absolute inset-0" style={{ backgroundImage: ISLAMIC_PATTERN }} />
                        <div className="relative flex-1 text-center md:text-left">
                            <h2 className="text-2xl font-bold">Konsultasi gratis dengan tim kami</h2>
                            <p className="mt-2 text-white/80">Tanyakan jadwal, paket, atau persyaratan umrah langsung lewat WhatsApp.</p>
                        </div>
                        <a href={site.waUrl} target="_blank" rel="noopener noreferrer" className="relative inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-accent text-accent-foreground font-bold hover:brightness-105">
                            <MessageCircle className="w-5 h-5" /> Chat WhatsApp
                        </a>
                    </div>
                )}

                {socials.length > 0 && (
                    <div className="text-center">
                        <p className="text-sm text-muted-foreground mb-4">Ikuti kami di media sosial</p>
                        <div className="flex justify-center gap-3">
                            {socials.map((s) => (
                                <a key={s.key} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border hover:border-primary hover:text-primary text-sm font-semibold">
                                    <s.icon className="w-4 h-4" /> {s.label}
                                </a>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
