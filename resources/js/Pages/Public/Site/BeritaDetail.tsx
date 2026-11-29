import { FormEvent } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Heart, MessageSquare, Send, ShieldCheck } from 'lucide-react';
import { PageProps } from '@/Types';
import SiteLayout, { SiteTenant, useSiteConfig } from '@/Components/Landing/SiteLayout';
import { NewsSection } from '@/Components/Landing/Sections';
import { formatDate } from '@/Components/Landing/PackageDetail';
import { Button } from '@/Components/ui/button';
import { Card, CardContent } from '@/Components/ui/card';
import type { NewsItem } from '@/lib/landing-config';

interface Comment {
    id: number;
    nama: string;
    isi: string;
    balasan?: string | null;
    dibalas_at?: string | null;
    created_at: string;
}

interface Props extends PageProps {
    tenant?: SiteTenant | null;
    canLogin?: boolean;
    berita: NewsItem & { isi?: string | null; komentar_aktif: boolean; liked: boolean; likes_count: number };
    komentar: Comment[];
    lainnya: NewsItem[];
}

function timeAgo(iso: string): string {
    const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (minutes < 1) {
        return 'baru saja';
    }
    if (minutes < 60) {
        return `${minutes} menit lalu`;
    }
    const hours = Math.round(minutes / 60);
    if (hours < 24) {
        return `${hours} jam lalu`;
    }
    return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function BeritaDetail({ tenant, canLogin = true, berita, komentar, lainnya }: Props) {
    const site = useSiteConfig(tenant);
    const { flash } = usePage<PageProps & { flash?: { success?: string } }>().props;
    const form = useForm({ nama: '', isi: '', website: '' });

    const toggleLike = () => router.post(route('public.news.like', berita.slug), {}, { preserveScroll: true });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('public.news.comment', berita.slug), { preserveScroll: true, onSuccess: () => form.reset('isi') });
    };

    return (
        <SiteLayout tenant={tenant} active="berita" title={berita.judul} description={berita.ringkasan ?? undefined} canLogin={canLogin}>
            <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6 md:py-12">
                <Button variant="ghost" size="lg" className="mb-4 -ml-3 h-11 text-base" nativeButton={false} render={<Link href={route('public.page', 'berita')} />}>
                    <ArrowLeft /> Semua Berita
                </Button>

                {formatDate(berita.tanggal ?? undefined) && <p className="text-base font-semibold text-primary">{formatDate(berita.tanggal ?? undefined)}</p>}
                <h1 className="mt-2 text-3xl font-black leading-tight text-foreground md:text-4xl">{berita.judul}</h1>
                {berita.ringkasan && <p className="mt-3 text-lg text-muted-foreground">{berita.ringkasan}</p>}

                {berita.gambar && <img src={berita.gambar} alt="" className="mt-6 w-full rounded-3xl object-cover" />}

                {berita.isi &&
                    (/<[a-z][\s\S]*>/i.test(berita.isi) ? (
                        // HTML sudah dibersihkan di server (NewsCmsController::sanitize) sebelum disimpan.
                        <div className="news-content news-content-lg mt-6" dangerouslySetInnerHTML={{ __html: berita.isi }} />
                    ) : (
                        <div className="mt-6 whitespace-pre-line text-lg leading-relaxed text-foreground">{berita.isi}</div>
                    ))}

                {/* Like: satu HP satu like; ditekan lagi untuk membatalkan. */}
                <div className="mt-8 flex flex-wrap items-center gap-3 border-y border-border py-4">
                    <Button
                        size="lg"
                        variant={berita.liked ? 'default' : 'outline'}
                        className="h-12 px-5 text-base"
                        onClick={toggleLike}
                        aria-pressed={berita.liked}
                    >
                        <Heart className={berita.liked ? 'fill-current' : ''} />
                        {berita.liked ? 'Anda menyukai ini' : 'Suka'}
                    </Button>
                    <span className="text-base text-muted-foreground">{berita.likes_count} orang menyukai berita ini</span>
                </div>

                <section className="mt-8" aria-labelledby="komentar">
                    <h2 id="komentar" className="flex items-center gap-2 text-2xl font-bold text-foreground">
                        <MessageSquare className="size-6 text-primary" /> Komentar ({komentar.length})
                    </h2>

                    {berita.komentar_aktif ? (
                        <Card className="mt-4">
                            <CardContent>
                                <form onSubmit={submit} className="grid gap-3">
                                    {flash?.success && <p className="rounded-xl bg-primary/10 p-3 text-base font-semibold text-primary">{flash.success}</p>}
                                    <label className="grid gap-1.5 text-base font-semibold text-foreground">
                                        Nama Anda
                                        <input
                                            value={form.data.nama}
                                            onChange={(e) => form.setData('nama', e.target.value)}
                                            className="h-12 rounded-xl border border-input bg-background px-4 text-base font-normal"
                                            placeholder="Contoh: Ibu Siti"
                                            maxLength={80}
                                            required
                                        />
                                    </label>
                                    {form.errors.nama && <p className="text-sm text-destructive">{form.errors.nama}</p>}
                                    <label className="grid gap-1.5 text-base font-semibold text-foreground">
                                        Komentar atau pertanyaan
                                        <textarea
                                            value={form.data.isi}
                                            onChange={(e) => form.setData('isi', e.target.value)}
                                            rows={4}
                                            className="rounded-xl border border-input bg-background p-4 text-base font-normal"
                                            placeholder="Tulis komentar Anda di sini…"
                                            maxLength={1000}
                                            required
                                        />
                                    </label>
                                    {form.errors.isi && <p className="text-sm text-destructive">{form.errors.isi}</p>}
                                    <input
                                        type="text"
                                        name="website"
                                        value={form.data.website}
                                        onChange={(e) => form.setData('website', e.target.value)}
                                        className="hidden"
                                        tabIndex={-1}
                                        autoComplete="off"
                                        aria-hidden
                                    />
                                    <Button type="submit" size="lg" className="h-12 text-base" disabled={form.processing}>
                                        <Send /> {form.processing ? 'Mengirim…' : 'Kirim Komentar'}
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    ) : (
                        <p className="mt-4 text-base text-muted-foreground">Komentar untuk berita ini ditutup.</p>
                    )}

                    <ul className="mt-6 grid gap-4">
                        {komentar.length === 0 && <li className="text-base text-muted-foreground">Belum ada komentar. Jadilah yang pertama berkomentar.</li>}
                        {komentar.map((c) => (
                            <li key={c.id} className="rounded-2xl border border-border bg-card p-4">
                                <div className="flex items-center gap-3">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-base font-bold text-secondary-foreground">
                                        {c.nama.charAt(0).toUpperCase()}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="truncate text-base font-bold text-foreground">{c.nama}</p>
                                        <p className="text-sm text-muted-foreground">{timeAgo(c.created_at)}</p>
                                    </div>
                                </div>
                                <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-foreground">{c.isi}</p>
                                {c.balasan && (
                                    <div className="mt-3 rounded-xl border-l-4 border-primary bg-primary/5 p-3">
                                        <p className="flex items-center gap-1.5 text-sm font-bold text-primary">
                                            <ShieldCheck className="size-4" /> Balasan {site.brandShort}
                                        </p>
                                        <p className="mt-1 whitespace-pre-line text-base text-foreground">{c.balasan}</p>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>
            </article>

            {lainnya.length > 0 && (
                <div className="border-t border-border bg-secondary/30">
                    <h2 className="mx-auto max-w-6xl px-4 pt-10 text-2xl font-bold text-foreground sm:px-6">Berita Lainnya</h2>
                    <NewsSection site={site} items={lainnya} />
                </div>
            )}
        </SiteLayout>
    );
}
