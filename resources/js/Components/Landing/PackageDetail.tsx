import React from 'react';
import { Link } from '@inertiajs/react';
import { BedDouble, Calendar, CheckCircle2, Clock, MapPin, MessageCircle, Plane, Star, Users, XCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/Components/ui/dialog';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/Components/ui/accordion';
import { Separator } from '@/Components/ui/separator';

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

export interface PenerbanganInfo {
    maskapai?: string;
    rute?: string;
    jenis?: string;
    keterangan?: string;
}

export interface LandingPackage {
    id: number;
    nama_paket: string;
    harga: number;
    kuota?: number;
    available_seats?: number;
    booked_seats?: number;
    deskripsi?: string | null;
    brosur_url?: string | null;
    periode_mulai?: string | null;
    periode_selesai?: string | null;
    itinerary?: ItineraryItem[] | null;
    fasilitas?: string[] | null;
    fasilitas_include?: string[] | null;
    fasilitas_exclude?: string[] | null;
    akomodasi?: AkomodasiItem[] | null;
    penerbangan?: PenerbanganInfo | null;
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

/** Lama perjalanan dari tanggal berangkat & pulang, atau dari jumlah hari itinerary. */
function durationDays(pkg: LandingPackage): number | null {
    if (pkg.periode_mulai && pkg.periode_selesai) {
        const days = Math.round((new Date(pkg.periode_selesai).getTime() - new Date(pkg.periode_mulai).getTime()) / 86400000) + 1;
        if (days > 0) {
            return days;
        }
    }
    return pkg.itinerary?.length || null;
}

function seats(pkg: LandingPackage) {
    const total = pkg.kuota ?? 45;
    const booked = Math.min(total, pkg.booked_seats ?? total - (pkg.available_seats ?? total));
    return { total, booked, left: Math.max(0, total - booked) };
}

const isSold = (pkg: LandingPackage) => !!pkg.is_sold || seats(pkg).left === 0;

/** Pesan WhatsApp untuk paket penuh: masuk daftar tunggu atau minta jadwal berikutnya. */
export const waitlistUrl = (waUrl: string | null, pkg: LandingPackage) =>
    waUrl ? `${waUrl.split('?')[0]}?text=${encodeURIComponent(`Assalamu'alaikum, paket "${pkg.nama_paket}" sudah penuh. Saya ingin masuk daftar tunggu / info jadwal berikutnya.`)}` : null;

function Stars({ count }: { count?: number | null }) {
    if (!count) {
        return null;
    }
    return (
        <span className="inline-flex text-accent" aria-label={`${count} bintang`}>
            {Array.from({ length: count }).map((_, i) => (
                <Star key={i} className="size-3 fill-current" />
            ))}
        </span>
    );
}

/** Meter kursi: "35 dari 45 kursi terisi", warna makin hangat saat makin penuh. */
export function SeatMeter({ pkg, size = 'sm' }: { pkg: LandingPackage; size?: 'sm' | 'lg' }) {
    const { total, booked, left } = seats(pkg);
    const full = isSold(pkg);
    const shown = full ? total : booked;
    const pct = Math.round((shown / total) * 100);
    const bar = full ? 'bg-destructive' : left <= 5 ? 'bg-orange-500' : left <= 15 ? 'bg-accent' : 'bg-primary';

    return (
        <div className="space-y-1.5">
            <div className={`flex items-baseline justify-between gap-2 ${size === 'lg' ? 'text-sm' : 'text-xs'}`}>
                <span className="text-foreground/80">
                    <Users className="mr-1 inline size-3.5 align-[-2px]" />
                    <span className="font-semibold text-foreground">{shown}</span> dari {total} kursi terisi
                </span>
                <span className={`font-bold ${full ? 'text-destructive' : left <= 5 ? 'text-orange-600' : 'text-primary'}`}>{full ? 'Penuh' : `Sisa ${left}`}</span>
            </div>
            <div
                className={`overflow-hidden rounded-full bg-muted ${size === 'lg' ? 'h-2.5' : 'h-2'}`}
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={shown}
                aria-label={`${shown} dari ${total} kursi terisi`}
            >
                <div className={`h-full rounded-full transition-all ${bar}`} style={{ width: `${pct}%` }} />
            </div>
        </div>
    );
}

/** Stempel "Kuota Penuh" untuk paket yang sudah terjual habis. */
function SoldStamp() {
    return (
        <div className="flex size-28 -rotate-12 flex-col items-center justify-center rounded-full border-4 border-double border-white bg-destructive/90 text-white shadow-xl">
            <span className="text-[10px] font-semibold tracking-[0.25em]">KUOTA</span>
            <span className="text-2xl leading-none font-black tracking-wider">PENUH</span>
            <span className="mt-0.5 text-[10px] font-semibold tracking-[0.25em]">SOLD OUT</span>
        </div>
    );
}

export function PackageCard({ pkg, onOpen, waUrl = null }: { pkg: LandingPackage; onOpen: () => void; waUrl?: string | null }) {
    const hotels = pkg.akomodasi ?? [];
    const flight = pkg.penerbangan;
    const includes = includeList(pkg);
    const start = formatDate(pkg.periode_mulai);
    const days = durationDays(pkg);
    const { left } = seats(pkg);
    const sold = isSold(pkg);
    const waitlist = waitlistUrl(waUrl, pkg);

    return (
        <Card className={`group w-full gap-0 overflow-hidden py-0 transition ${sold ? 'bg-muted/40' : 'hover:-translate-y-0.5 hover:shadow-lg'}`}>
            <button type="button" onClick={onOpen} className={`relative overflow-hidden bg-muted text-left ${pkg.brosur_url ? 'aspect-[4/3]' : 'aspect-[16/9] sm:aspect-[4/3]'}`} aria-label={`Lihat detail ${pkg.nama_paket}`}>
                {pkg.brosur_url ? (
                    <img src={pkg.brosur_url} alt={pkg.nama_paket} className={`size-full object-cover transition ${sold ? 'opacity-60 grayscale' : 'group-hover:scale-105'}`} loading="lazy" />
                ) : (
                    <div className={`flex size-full items-center justify-center px-6 text-center text-lg font-semibold ${sold ? 'bg-muted text-muted-foreground' : 'bg-primary/10 text-primary'}`}>{pkg.nama_paket}</div>
                )}
                {sold ? (
                    <>
                        <span className="absolute inset-0 bg-black/20" />
                        <span className="absolute top-5 -right-12 w-44 rotate-45 bg-destructive py-1 text-center text-xs font-black tracking-[0.2em] text-white shadow">SOLD OUT</span>
                        <span className="absolute inset-0 flex items-center justify-center"><SoldStamp /></span>
                    </>
                ) : (
                    <span className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        {left <= 10 && <Badge className="bg-orange-500 text-white">Sisa {left} kursi</Badge>}
                        {days && <Badge variant="secondary" className="bg-background/90">{days} hari</Badge>}
                    </span>
                )}
            </button>

            <CardHeader className="pt-4">
                <CardTitle className={`text-lg leading-snug ${sold ? 'text-muted-foreground' : ''}`}>{pkg.nama_paket}</CardTitle>
                {start && (
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="size-3.5" /> Berangkat {start}
                    </p>
                )}
            </CardHeader>

            <CardContent className="space-y-3 pt-3">
                {(flight?.maskapai || hotels.length > 0) && (
                    <ul className="space-y-1.5 text-xs text-foreground/80">
                        {flight?.maskapai && (
                            <li className="flex items-start gap-1.5">
                                <Plane className="mt-0.5 size-3.5 shrink-0 text-primary" />
                                <span>
                                    <span className="font-semibold">{flight.maskapai}</span>
                                    {flight.jenis && <span className="text-muted-foreground"> · {flight.jenis}</span>}
                                </span>
                            </li>
                        )}
                        {hotels.slice(0, 4).map((h, i) => (
                            <li key={i} className="flex items-center gap-1.5">
                                <BedDouble className="size-3.5 shrink-0 text-primary" />
                                <span className="font-semibold">{h.kota}:</span>
                                <span className="truncate">{h.nama_hotel}</span>
                                <Stars count={h.bintang} />
                            </li>
                        ))}
                    </ul>
                )}

                {includes.length > 0 && (
                    <ul className="space-y-1 border-t border-dashed pt-3 text-xs">
                        {includes.slice(0, 3).map((item, i) => (
                            <li key={i} className="flex items-start gap-1.5 text-foreground/80">
                                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" /> {item}
                            </li>
                        ))}
                        {includes.length > 3 && (
                            <li>
                                <button type="button" onClick={onOpen} className="pl-5 font-semibold text-primary hover:underline">+{includes.length - 3} fasilitas lainnya</button>
                            </li>
                        )}
                    </ul>
                )}

                <SeatMeter pkg={pkg} />
            </CardContent>

            <CardFooter className="mt-auto flex-col items-stretch gap-3 border-t pt-4 pb-4">
                <div className="flex items-end justify-between gap-2">
                    <div>
                        <p className="text-[11px] text-muted-foreground">Harga per jamaah</p>
                        <p className={`text-xl font-black ${sold ? 'text-muted-foreground line-through decoration-1' : 'text-primary'}`}>{rupiah(pkg.harga)}</p>
                    </div>
                    <Button variant="link" onClick={onOpen} className="px-0">Detail paket</Button>
                </div>
                {sold ? (
                    <div className={`grid gap-2 ${waitlist ? 'grid-cols-2' : 'grid-cols-1'}`}>
                        {waitlist && (
                            <Button variant="outline" className="h-10" nativeButton={false} render={<a href={waitlist} target="_blank" rel="noopener noreferrer" />}>
                                <MessageCircle /> Daftar tunggu
                            </Button>
                        )}
                        <Button variant="secondary" className="h-10" nativeButton={false} render={<Link href={route('public.page', { page: 'paket' })} />}>
                            Paket lain
                        </Button>
                    </div>
                ) : (
                    <Button className="h-10 w-full" nativeButton={false} render={<Link href={route('public.register', { paket: pkg.id })} />}>
                        Daftar paket ini
                    </Button>
                )}
            </CardFooter>
        </Card>
    );
}

function FacilityCard({ title, items, tone }: { title: string; items: string[]; tone: 'include' | 'exclude' }) {
    const Icon = tone === 'include' ? CheckCircle2 : XCircle;
    const color = tone === 'include' ? 'bg-emerald-50/60 text-emerald-900 ring-emerald-200' : 'bg-rose-50/60 text-rose-900 ring-rose-200';
    const iconColor = tone === 'include' ? 'text-emerald-600' : 'text-rose-600';
    return (
        <Card size="sm" className={color}>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                    <Icon className={`size-4 ${iconColor}`} /> {title}
                </CardTitle>
            </CardHeader>
            <CardContent>
                {items.length ? (
                    <ul className="space-y-2">
                        {items.map((f, i) => (
                            <li key={i} className="flex gap-2 text-sm">
                                <Icon className={`mt-0.5 size-4 shrink-0 ${iconColor}`} /> {f}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-xs text-muted-foreground">Hubungi kami untuk rincian.</p>
                )}
            </CardContent>
        </Card>
    );
}

/** Ringkasan fakta utama di atas tab detail: penerbangan, durasi, dan jadwal. */
function KeyFacts({ pkg }: { pkg: LandingPackage }) {
    const flight = pkg.penerbangan;
    const days = durationDays(pkg);
    const facts = [
        flight?.maskapai && { icon: Plane, label: 'Penerbangan', value: [flight.maskapai, flight.jenis].filter(Boolean).join(' · '), sub: [flight.rute, flight.keterangan].filter(Boolean).join(' · ') },
        days && { icon: Clock, label: 'Durasi', value: `${days} hari`, sub: '' },
        pkg.periode_mulai && { icon: Calendar, label: 'Berangkat', value: formatDate(pkg.periode_mulai) ?? '', sub: pkg.periode_selesai ? `Pulang ${formatDate(pkg.periode_selesai)}` : '' },
    ].filter(Boolean) as Array<{ icon: typeof Plane; label: string; value: string; sub: string }>;

    if (!facts.length) {
        return null;
    }
    return (
        <div className="grid gap-2 sm:grid-cols-3">
            {facts.map((f) => (
                <div key={f.label} className="flex gap-3 rounded-xl bg-muted/50 p-3">
                    <f.icon className="mt-0.5 size-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{f.label}</p>
                        <p className="text-sm font-semibold text-foreground">{f.value}</p>
                        {f.sub && <p className="text-xs text-muted-foreground">{f.sub}</p>}
                    </div>
                </div>
            ))}
        </div>
    );
}

export function PackageDetailDialog({ pkg, onClose, waUrl = null }: { pkg: LandingPackage | null; onClose: () => void; waUrl?: string | null }) {
    if (!pkg) {
        return null;
    }

    const hotels = pkg.akomodasi ?? [];
    const itinerary = pkg.itinerary ?? [];
    const sold = isSold(pkg);
    const waitlist = waitlistUrl(waUrl, pkg);

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="flex max-h-[92dvh] w-[calc(100vw-1rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
                {sold && (
                    <div className="flex items-center gap-3 bg-destructive px-4 py-2.5 pr-12 text-sm text-white sm:px-6">
                        <span className="shrink-0 rounded bg-white/20 px-2 py-0.5 text-xs font-black tracking-widest">SOLD OUT</span>
                        <span>Kuota paket ini sudah penuh. Hubungi kami untuk daftar tunggu atau jadwal berikutnya.</span>
                    </div>
                )}
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                <DialogHeader className="space-y-3 p-4 pb-3 sm:p-6 sm:pb-4">
                    <DialogTitle className="pr-6 text-lg font-bold sm:text-xl">{pkg.nama_paket}</DialogTitle>
                    <DialogDescription className="sr-only">Rincian paket {pkg.nama_paket}: kursi, penerbangan, hotel, fasilitas, dan itinerary.</DialogDescription>
                    <SeatMeter pkg={pkg} size="lg" />
                    <KeyFacts pkg={pkg} />
                </DialogHeader>

                <Tabs defaultValue="fasilitas" className="flex flex-col gap-0">
                    <div className="sticky top-0 z-10 border-b bg-popover px-4 py-3 sm:px-6">
                        <TabsList className="grid w-full grid-cols-3 sm:inline-flex sm:w-fit">
                            <TabsTrigger value="fasilitas" className="text-xs sm:text-sm">Include/Exclude</TabsTrigger>
                            <TabsTrigger value="hotel" className="text-xs sm:text-sm">Hotel ({hotels.length})</TabsTrigger>
                            <TabsTrigger value="itinerary" className="text-xs sm:text-sm">
                                Itinerary<span className="hidden sm:inline">&nbsp;({itinerary.length} hari)</span>
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <div className="p-4 sm:p-6">
                        <TabsContent value="fasilitas" className="space-y-5">
                            {pkg.deskripsi && <p className="text-sm leading-relaxed text-foreground/80">{pkg.deskripsi}</p>}
                            <div className="grid gap-4 sm:grid-cols-2">
                                <FacilityCard title="Yang Anda dapatkan" items={includeList(pkg)} tone="include" />
                                <FacilityCard title="Tidak termasuk" items={pkg.fasilitas_exclude ?? []} tone="exclude" />
                            </div>
                        </TabsContent>

                        <TabsContent value="hotel">
                            {hotels.length ? (
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {hotels.map((h, i) => (
                                        <Card key={i} size="sm">
                                            <CardContent className="flex gap-3">
                                                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><MapPin className="size-5" /></div>
                                                <div>
                                                    <Badge variant="secondary" className="mb-1">{h.kota}</Badge>
                                                    <p className="font-semibold text-foreground">{h.nama_hotel}</p>
                                                    <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                                                        <Stars count={h.bintang} />
                                                        {h.malam ? `${h.malam} malam` : null}
                                                    </p>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground">Informasi hotel akan segera diperbarui.</p>
                            )}
                        </TabsContent>

                        <TabsContent value="itinerary">
                            {itinerary.length ? (
                                <Accordion defaultValue={[itinerary[0]?.day]}>
                                    {itinerary.map((it) => (
                                        <AccordionItem key={it.day} value={it.day}>
                                            <AccordionTrigger>
                                                <span className="flex items-start gap-3">
                                                    <Badge className="shrink-0">Hari {it.day}</Badge>
                                                    <span>
                                                        <span className="block font-semibold text-foreground">{it.title}</span>
                                                        {it.location && <span className="block text-xs font-normal text-muted-foreground">{it.location}</span>}
                                                    </span>
                                                </span>
                                            </AccordionTrigger>
                                            <AccordionContent className="pl-0 sm:pl-16">
                                                <p className="text-foreground/80">{it.description}</p>
                                                {!!it.rundowns?.length && (
                                                    <ul className="mt-2 space-y-1">
                                                        {it.rundowns.map((r, i) => (
                                                            <li key={i} className="text-xs text-foreground/70"><span className="font-mono text-primary">{r.time}</span> — {r.activity}</li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </AccordionContent>
                                        </AccordionItem>
                                    ))}
                                </Accordion>
                            ) : (
                                <p className="text-sm text-muted-foreground">Itinerary akan segera diperbarui.</p>
                            )}
                        </TabsContent>
                    </div>
                </Tabs>
                </div>

                <Separator />
                <div className="flex items-center justify-between gap-3 bg-muted/30 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4">
                    <div>
                        <p className="text-[11px] text-muted-foreground">Harga per jamaah</p>
                        <p className={`text-lg font-black ${sold ? 'text-muted-foreground line-through decoration-1' : 'text-primary'}`}>{rupiah(pkg.harga)}</p>
                    </div>
                    {sold ? (
                        waitlist ? (
                            <Button size="lg" className="h-10 px-5" nativeButton={false} render={<a href={waitlist} target="_blank" rel="noopener noreferrer" />}>
                                <MessageCircle /> Masuk daftar tunggu
                            </Button>
                        ) : (
                            <Button variant="secondary" size="lg" disabled>Kuota penuh</Button>
                        )
                    ) : (
                        <Button size="lg" className="h-10 px-5" nativeButton={false} render={<Link href={route('public.register', { paket: pkg.id })} />}>
                            Daftar Paket Ini
                        </Button>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
