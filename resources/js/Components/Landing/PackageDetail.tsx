import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { BedDouble, Calendar, CheckCircle2, MapPin, Star, Users, XCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/Components/ui/dialog';

export interface ItineraryItem {
    day: number;
    title: string;
    description: string;
    location?: string;
    rundowns?: Array<{ time: string; activity: string; notes?: string }>;
}

export interface AkomodasiItem {
    kota: string;
    nama_hotel: string;
    bintang?: number | null;
    malam?: number | null;
}

export interface LandingPackage {
    id: number;
    nama_paket: string;
    harga: number;
    kuota?: number;
    available_seats?: number;
    deskripsi?: string | null;
    brosur_url?: string | null;
    periode_mulai?: string | null;
    periode_selesai?: string | null;
    itinerary?: ItineraryItem[] | null;
    fasilitas?: string[] | null;
    fasilitas_include?: string[] | null;
    fasilitas_exclude?: string[] | null;
    akomodasi?: AkomodasiItem[] | null;
    is_sold?: boolean;
}

export const rupiah = (n: number) => 'Rp ' + Math.round(n).toLocaleString('id-ID');

export const formatDate = (iso?: string | null) => {
    if (!iso) {
        return null;
    }
    const d = new Date(iso);
    return isNaN(d.getTime()) ? null : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};

const includeList = (pkg: LandingPackage) => (pkg.fasilitas_include?.length ? pkg.fasilitas_include : pkg.fasilitas) ?? [];

function Stars({ count }: { count?: number | null }) {
    if (!count) {
        return null;
    }
    return (
        <span className="inline-flex text-accent" aria-label={`${count} bintang`}>
            {Array.from({ length: count }).map((_, i) => (
                <Star key={i} className="w-3 h-3 fill-current" />
            ))}
        </span>
    );
}

export function PackageCard({ pkg, onOpen }: { pkg: LandingPackage; onOpen: () => void }) {
    const seats = pkg.available_seats ?? 0;
    const hotels = pkg.akomodasi ?? [];
    const start = formatDate(pkg.periode_mulai);

    return (
        <article className={`group flex flex-col bg-card rounded-2xl border border-border overflow-hidden transition hover:shadow-lg hover:-translate-y-0.5 ${pkg.is_sold ? 'opacity-90' : ''}`}>
            <button type="button" onClick={onOpen} className="relative aspect-[4/3] bg-muted overflow-hidden text-left">
                {pkg.brosur_url ? (
                    <img src={pkg.brosur_url} alt={pkg.nama_paket} className={`w-full h-full object-cover transition group-hover:scale-105 ${pkg.is_sold ? 'grayscale' : ''}`} loading="lazy" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary font-semibold">{pkg.nama_paket}</div>
                )}
                {pkg.is_sold ? (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/45">
                        <span className="px-6 py-2 border-2 border-white text-white text-2xl font-black tracking-[0.3em] -rotate-6">SOLD</span>
                    </span>
                ) : (
                    seats > 0 && seats <= 10 && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-accent text-accent-foreground text-[11px] font-bold">
                            Sisa {seats} kursi
                        </span>
                    )
                )}
            </button>

            <div className="flex flex-col flex-1 p-5 gap-3">
                <h3 className="font-bold text-lg leading-snug text-foreground">{pkg.nama_paket}</h3>
                {start && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" /> Berangkat {start}
                    </p>
                )}

                {hotels.length > 0 && (
                    <ul className="space-y-1">
                        {hotels.slice(0, 4).map((h, i) => (
                            <li key={i} className="text-xs flex items-center gap-1.5 text-foreground/80">
                                <BedDouble className="w-3.5 h-3.5 text-primary shrink-0" />
                                <span className="font-semibold">{h.kota}:</span>
                                <span className="truncate">{h.nama_hotel}</span>
                                <Stars count={h.bintang} />
                            </li>
                        ))}
                    </ul>
                )}

                <div className="mt-auto pt-3 border-t border-border flex items-end justify-between gap-2">
                    <div>
                        <p className="text-[11px] text-muted-foreground">Mulai dari</p>
                        <p className="text-xl font-black text-primary">{rupiah(pkg.harga)}</p>
                    </div>
                    <button type="button" onClick={onOpen} className="text-sm font-semibold text-primary hover:underline">
                        Lihat detail
                    </button>
                </div>
            </div>
        </article>
    );
}

type DetailTab = 'fasilitas' | 'hotel' | 'itinerary';

export function PackageDetailDialog({ pkg, onClose }: { pkg: LandingPackage | null; onClose: () => void }) {
    const [tab, setTab] = useState<DetailTab>('fasilitas');

    if (!pkg) {
        return null;
    }

    const include = includeList(pkg);
    const exclude = pkg.fasilitas_exclude ?? [];
    const hotels = pkg.akomodasi ?? [];
    const itinerary = pkg.itinerary ?? [];

    const tabs: Array<{ key: DetailTab; label: string }> = [
        { key: 'fasilitas', label: 'Include / Exclude' },
        { key: 'hotel', label: `Hotel (${hotels.length})` },
        { key: 'itinerary', label: `Itinerary (${itinerary.length} hari)` },
    ];

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-3xl w-[95vw] max-h-[90vh] flex flex-col p-0 overflow-hidden rounded-2xl">
                <DialogHeader className="p-6 pb-4 border-b border-border">
                    <div className="flex items-start gap-3 justify-between pr-6">
                        <div>
                            <DialogTitle className="text-xl font-bold">{pkg.nama_paket}</DialogTitle>
                            <p className="text-sm text-muted-foreground mt-1 flex flex-wrap gap-x-4 gap-y-1">
                                {formatDate(pkg.periode_mulai) && (
                                    <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {formatDate(pkg.periode_mulai)}</span>
                                )}
                                <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {pkg.is_sold ? 'Kursi penuh' : `Sisa ${pkg.available_seats ?? 0} dari ${pkg.kuota ?? 0} kursi`}</span>
                            </p>
                        </div>
                        {pkg.is_sold && <span className="px-3 py-1 rounded-full bg-destructive text-destructive-foreground text-xs font-bold">SOLD</span>}
                    </div>
                    <div className="flex gap-1 mt-4 p-1 rounded-xl bg-muted w-fit" role="tablist">
                        {tabs.map((t) => (
                            <button
                                key={t.key}
                                type="button"
                                role="tab"
                                aria-selected={tab === t.key}
                                onClick={() => setTab(t.key)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${tab === t.key ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto p-6">
                    {tab === 'fasilitas' && (
                        <div className="space-y-5">
                            {pkg.deskripsi && <p className="text-sm text-foreground/80 leading-relaxed">{pkg.deskripsi}</p>}
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                                    <h4 className="font-bold text-sm text-emerald-800 mb-3">Harga sudah termasuk</h4>
                                    {include.length ? (
                                        <ul className="space-y-2">
                                            {include.map((f, i) => (
                                                <li key={i} className="text-sm flex gap-2 text-emerald-900"><CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" /> {f}</li>
                                            ))}
                                        </ul>
                                    ) : <p className="text-xs text-muted-foreground">Hubungi kami untuk rincian.</p>}
                                </div>
                                <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4">
                                    <h4 className="font-bold text-sm text-rose-800 mb-3">Harga belum termasuk</h4>
                                    {exclude.length ? (
                                        <ul className="space-y-2">
                                            {exclude.map((f, i) => (
                                                <li key={i} className="text-sm flex gap-2 text-rose-900"><XCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600" /> {f}</li>
                                            ))}
                                        </ul>
                                    ) : <p className="text-xs text-muted-foreground">Hubungi kami untuk rincian.</p>}
                                </div>
                            </div>
                        </div>
                    )}

                    {tab === 'hotel' && (
                        hotels.length ? (
                            <div className="grid sm:grid-cols-2 gap-3">
                                {hotels.map((h, i) => (
                                    <div key={i} className="rounded-xl border border-border p-4 flex gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0"><MapPin className="w-5 h-5" /></div>
                                        <div>
                                            <p className="text-[11px] uppercase tracking-wider font-bold text-accent-foreground/70">{h.kota}</p>
                                            <p className="font-semibold text-foreground">{h.nama_hotel}</p>
                                            <p className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                                                <Stars count={h.bintang} />
                                                {h.malam ? `${h.malam} malam` : null}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : <p className="text-sm text-muted-foreground">Informasi hotel akan segera diperbarui.</p>
                    )}

                    {tab === 'itinerary' && (
                        itinerary.length ? (
                            <ol className="relative border-l-2 border-primary/20 ml-3 space-y-6">
                                {itinerary.map((it) => (
                                    <li key={it.day} className="pl-6 relative">
                                        <span className="absolute -left-[13px] top-0 w-6 h-6 rounded-full bg-primary text-primary-foreground text-[11px] font-bold flex items-center justify-center">{it.day}</span>
                                        <h4 className="font-semibold text-foreground">{it.title}</h4>
                                        {it.location && <p className="text-xs text-muted-foreground">{it.location}</p>}
                                        <p className="text-sm text-foreground/80 mt-1">{it.description}</p>
                                        {!!it.rundowns?.length && (
                                            <ul className="mt-2 space-y-1">
                                                {it.rundowns.map((r, i) => (
                                                    <li key={i} className="text-xs text-foreground/70"><span className="font-mono text-primary">{r.time}</span> — {r.activity}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </li>
                                ))}
                            </ol>
                        ) : <p className="text-sm text-muted-foreground">Itinerary akan segera diperbarui.</p>
                    )}
                </div>

                <div className="p-4 border-t border-border flex items-center justify-between gap-3 bg-muted/30">
                    <div>
                        <p className="text-[11px] text-muted-foreground">Harga per jamaah</p>
                        <p className="text-lg font-black text-primary">{rupiah(pkg.harga)}</p>
                    </div>
                    {pkg.is_sold ? (
                        <span className="px-5 py-2.5 rounded-xl bg-muted text-muted-foreground text-sm font-semibold">Paket sudah terjual habis</span>
                    ) : (
                        <Link href={route('public.register', { paket: pkg.id })} className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90">
                            Daftar Paket Ini
                        </Link>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
