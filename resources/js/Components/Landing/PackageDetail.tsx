import React from 'react';
import { Link } from '@inertiajs/react';
import { BedDouble, Calendar, CheckCircle2, MapPin, Star, Users, XCircle } from 'lucide-react';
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
                <Star key={i} className="size-3 fill-current" />
            ))}
        </span>
    );
}

export function PackageCard({ pkg, onOpen }: { pkg: LandingPackage; onOpen: () => void }) {
    const seats = pkg.available_seats ?? 0;
    const hotels = pkg.akomodasi ?? [];
    const start = formatDate(pkg.periode_mulai);

    return (
        <Card className="group w-full gap-0 overflow-hidden py-0 transition hover:-translate-y-0.5 hover:shadow-lg">
            <button type="button" onClick={onOpen} className={`relative overflow-hidden bg-muted text-left ${pkg.brosur_url ? 'aspect-[4/3]' : 'aspect-[16/9] sm:aspect-[4/3]'}`} aria-label={`Lihat detail ${pkg.nama_paket}`}>
                {pkg.brosur_url ? (
                    <img src={pkg.brosur_url} alt={pkg.nama_paket} className={`size-full object-cover transition group-hover:scale-105 ${pkg.is_sold ? 'grayscale' : ''}`} loading="lazy" />
                ) : (
                    <div className="size-full flex items-center justify-center bg-primary/10 px-6 text-center text-lg font-semibold text-primary">{pkg.nama_paket}</div>
                )}
                {pkg.is_sold ? (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/45">
                        <span className="-rotate-6 border-2 border-white px-6 py-2 text-2xl font-black tracking-[0.3em] text-white">SOLD</span>
                    </span>
                ) : (
                    seats > 0 && seats <= 10 && <Badge className="absolute top-3 left-3 bg-accent text-accent-foreground">Sisa {seats} kursi</Badge>
                )}
            </button>

            <CardHeader className="pt-5">
                <CardTitle className="text-lg leading-snug">{pkg.nama_paket}</CardTitle>
                {start && (
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="size-3.5" /> Berangkat {start}
                    </p>
                )}
            </CardHeader>

            {hotels.length > 0 && (
                <CardContent>
                    <ul className="space-y-1">
                        {hotels.slice(0, 4).map((h, i) => (
                            <li key={i} className="flex items-center gap-1.5 text-xs text-foreground/80">
                                <BedDouble className="size-3.5 shrink-0 text-primary" />
                                <span className="font-semibold">{h.kota}:</span>
                                <span className="truncate">{h.nama_hotel}</span>
                                <Stars count={h.bintang} />
                            </li>
                        ))}
                    </ul>
                </CardContent>
            )}

            <CardFooter className="mt-auto items-end justify-between gap-2 border-t pb-5 pt-4">
                <div>
                    <p className="text-[11px] text-muted-foreground">Mulai dari</p>
                    <p className="text-xl font-black text-primary">{rupiah(pkg.harga)}</p>
                </div>
                <Button variant="link" onClick={onOpen} className="px-0">Lihat detail</Button>
            </CardFooter>
        </Card>
    );
}

function FacilityCard({ title, items, tone }: { title: string; items: string[]; tone: 'include' | 'exclude' }) {
    const Icon = tone === 'include' ? CheckCircle2 : XCircle;
    const color = tone === 'include' ? 'border-emerald-200 bg-emerald-50/60 text-emerald-900' : 'border-rose-200 bg-rose-50/60 text-rose-900';
    return (
        <Card size="sm" className={color}>
            <CardHeader>
                <CardTitle className="text-sm">{title}</CardTitle>
            </CardHeader>
            <CardContent>
                {items.length ? (
                    <ul className="space-y-2">
                        {items.map((f, i) => (
                            <li key={i} className="flex gap-2 text-sm">
                                <Icon className={`mt-0.5 size-4 shrink-0 ${tone === 'include' ? 'text-emerald-600' : 'text-rose-600'}`} /> {f}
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

export function PackageDetailDialog({ pkg, onClose }: { pkg: LandingPackage | null; onClose: () => void }) {
    if (!pkg) {
        return null;
    }

    const hotels = pkg.akomodasi ?? [];
    const itinerary = pkg.itinerary ?? [];

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="flex max-h-[92dvh] w-[calc(100vw-1rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
                <DialogHeader className="p-4 pb-3 sm:p-6 sm:pb-4">
                    <div className="flex items-start justify-between gap-3 pr-6">
                        <DialogTitle className="text-lg font-bold sm:text-xl">{pkg.nama_paket}</DialogTitle>
                        {pkg.is_sold && <Badge variant="destructive">SOLD</Badge>}
                    </div>
                    <DialogDescription className="flex flex-wrap gap-x-4 gap-y-1">
                        {formatDate(pkg.periode_mulai) && (
                            <span className="inline-flex items-center gap-1"><Calendar className="size-3.5" /> {formatDate(pkg.periode_mulai)}</span>
                        )}
                        <span className="inline-flex items-center gap-1">
                            <Users className="size-3.5" /> {pkg.is_sold ? 'Kursi penuh' : `Sisa ${pkg.available_seats ?? 0} dari ${pkg.kuota ?? 0} kursi`}
                        </span>
                    </DialogDescription>
                </DialogHeader>

                <Tabs defaultValue="fasilitas" className="flex min-h-0 flex-1 flex-col">
                    <div className="px-4 sm:px-6">
                        <TabsList className="grid w-full grid-cols-3 sm:inline-flex sm:w-fit">
                            <TabsTrigger value="fasilitas" className="text-xs sm:text-sm">Fasilitas</TabsTrigger>
                            <TabsTrigger value="hotel" className="text-xs sm:text-sm">Hotel ({hotels.length})</TabsTrigger>
                            <TabsTrigger value="itinerary" className="text-xs sm:text-sm">
                                Itinerary<span className="hidden sm:inline">&nbsp;({itinerary.length} hari)</span>
                            </TabsTrigger>
                        </TabsList>
                    </div>
                    <Separator className="mt-4" />

                    <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
                        <TabsContent value="fasilitas" className="space-y-5">
                            {pkg.deskripsi && <p className="text-sm leading-relaxed text-foreground/80">{pkg.deskripsi}</p>}
                            <div className="grid gap-4 sm:grid-cols-2">
                                <FacilityCard title="Harga sudah termasuk" items={includeList(pkg)} tone="include" />
                                <FacilityCard title="Harga belum termasuk" items={pkg.fasilitas_exclude ?? []} tone="exclude" />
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

                <Separator />
                <div className="flex items-center justify-between gap-3 bg-muted/30 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4">
                    <div>
                        <p className="text-[11px] text-muted-foreground">Harga per jamaah</p>
                        <p className="text-lg font-black text-primary">{rupiah(pkg.harga)}</p>
                    </div>
                    {pkg.is_sold ? (
                        <Button variant="secondary" size="lg" disabled>Paket sudah terjual habis</Button>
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
