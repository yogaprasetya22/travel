import React, { FormEvent, useMemo, useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import { Edit3, ExternalLink, Eye, EyeOff, Heart, MessageSquare, Newspaper, Plus, Reply, Trash2 } from 'lucide-react';
import PageLayout from '@/Components/Layouts/PageLayout';
import { PageProps } from '@/Types';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/Components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { Checkbox } from '@/Components/ui/checkbox';
import RichTextEditor from '@/Components/RichTextEditor';

interface NewsRow {
    id: number;
    judul: string;
    slug: string;
    ringkasan?: string | null;
    isi?: string | null;
    gambar?: string | null;
    tanggal?: string | null;
    is_published: boolean;
    komentar_aktif: boolean;
    likes_count: number;
    komentar_count: number;
    komentar_belum_dibalas_count: number;
}

interface CommentRow {
    id: number;
    nama: string;
    isi: string;
    balasan?: string | null;
    is_hidden: boolean;
    created_at: string;
    berita: { id: number; judul: string; slug: string };
}

interface Props extends PageProps {
    berita: NewsRow[];
    komentar: CommentRow[];
}

const fieldClass = 'w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';

function NewsFormDialog({ editing, open, onClose }: { editing: NewsRow | null; open: boolean; onClose: () => void }) {
    const form = useForm({
        judul: editing?.judul ?? '',
        tanggal: editing?.tanggal ?? new Date().toISOString().slice(0, 10),
        ringkasan: editing?.ringkasan ?? '',
        isi: editing?.isi ?? '',
        is_published: editing?.is_published ?? true,
        komentar_aktif: editing?.komentar_aktif ?? true,
        gambar_file: null as File | null,
        hapus_gambar: false,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const url = editing ? route('settings.news.update', editing.id) : route('settings.news.store');
        form.transform((data) => ({ ...data, is_published: data.is_published ? 1 : 0, komentar_aktif: data.komentar_aktif ? 1 : 0, hapus_gambar: data.hapus_gambar ? 1 : 0 }));
        form.post(url, { forceFormData: true, preserveScroll: true, onSuccess: onClose });
    };

    return (
        <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
            <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-3xl">
                <SheetHeader className="border-b border-border">
                    <SheetTitle>{editing ? 'Edit Berita' : 'Tulis Berita Baru'}</SheetTitle>
                    <SheetDescription>Berita yang diterbitkan langsung tampil di website dan bisa diberi like serta komentar.</SheetDescription>
                </SheetHeader>
                <form id="news-form" onSubmit={submit} className="grid flex-1 content-start gap-4 overflow-y-auto p-4">
                    <label className="grid gap-1.5 text-sm font-semibold">
                        Judul *
                        <input value={form.data.judul} onChange={(e) => form.setData('judul', e.target.value)} className={fieldClass} required maxLength={200} />
                        {form.errors.judul && <span className="text-xs text-destructive">{form.errors.judul}</span>}
                    </label>
                    <label className="grid gap-1.5 text-sm font-semibold">
                        Tanggal
                        <input type="date" value={form.data.tanggal} onChange={(e) => form.setData('tanggal', e.target.value)} className={fieldClass} />
                    </label>
                    <label className="grid gap-1.5 text-sm font-semibold">
                        Ringkasan (tampil di kartu berita)
                        <textarea rows={2} value={form.data.ringkasan} onChange={(e) => form.setData('ringkasan', e.target.value)} className={fieldClass} maxLength={500} />
                    </label>
                    <div className="grid gap-1.5 text-sm font-semibold">
                        Isi Berita
                        <RichTextEditor
                            value={form.data.isi}
                            onChange={(html) => form.setData('isi', html)}
                            placeholder="Tulis isi berita di sini… Gunakan toolbar untuk judul, huruf tebal, daftar, link, dan gambar."
                            uploadUrl={route('settings.news.image')}
                        />
                        {form.errors.isi && <span className="text-xs text-destructive">{form.errors.isi}</span>}
                    </div>
                    <div className="grid gap-1.5 text-sm font-semibold">
                        Gambar (JPG/PNG/WebP, maks 4MB)
                        {editing?.gambar && !form.data.hapus_gambar && !form.data.gambar_file && (
                            <div className="flex items-center gap-3">
                                <img src={editing.gambar} alt="" className="h-16 w-28 rounded-lg object-cover" />
                                <Button type="button" variant="outline" size="sm" onClick={() => form.setData('hapus_gambar', true)}>Hapus gambar</Button>
                            </div>
                        )}
                        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => form.setData('gambar_file', e.target.files?.[0] ?? null)} className="text-sm" />
                        {form.errors.gambar_file && <span className="text-xs text-destructive">{form.errors.gambar_file}</span>}
                    </div>
                    <label className="flex items-center gap-2 text-sm">
                        <Checkbox checked={form.data.is_published} onCheckedChange={(v) => form.setData('is_published', v === true)} /> Terbitkan di website
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                        <Checkbox checked={form.data.komentar_aktif} onCheckedChange={(v) => form.setData('komentar_aktif', v === true)} /> Izinkan pembaca berkomentar
                    </label>
                </form>
                <SheetFooter className="flex-row justify-end border-t border-border">
                    <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
                    <Button type="submit" form="news-form" disabled={form.processing}>{form.processing ? 'Menyimpan…' : 'Simpan'}</Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}

function CommentCard({ comment }: { comment: CommentRow }) {
    const [replying, setReplying] = useState(false);
    const [reply, setReply] = useState(comment.balasan ?? '');

    const save = (payload: { balasan?: string; is_hidden?: boolean }, done?: () => void) =>
        router.put(route('settings.news.comment.reply', comment.id), payload, { preserveScroll: true, onSuccess: done });

    return (
        <Card size="sm" className={comment.is_hidden ? 'opacity-60' : ''}>
            <CardContent className="grid gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">{comment.nama}</span>
                    <span>·</span>
                    <span>{new Date(comment.created_at).toLocaleString('id-ID')}</span>
                    <span>·</span>
                    <a href={route('public.news.show', comment.berita.slug)} target="_blank" rel="noopener noreferrer" className="truncate text-primary hover:underline">{comment.berita.judul}</a>
                    {comment.is_hidden && <Badge variant="outline">Disembunyikan</Badge>}
                    {!comment.balasan && !comment.is_hidden && <Badge>Belum dibalas</Badge>}
                </div>
                <p className="whitespace-pre-line text-sm">{comment.isi}</p>
                {comment.balasan && !replying && (
                    <div className="rounded-lg border-l-4 border-primary bg-primary/5 p-2 text-sm"><span className="font-semibold text-primary">Balasan Anda: </span>{comment.balasan}</div>
                )}
                {replying && (
                    <div className="grid gap-2">
                        <textarea rows={3} value={reply} onChange={(e) => setReply(e.target.value)} className={fieldClass} placeholder="Tulis balasan untuk pembaca…" autoFocus />
                        <div className="flex gap-2">
                            <Button size="sm" onClick={() => save({ balasan: reply }, () => setReplying(false))}>Kirim Balasan</Button>
                            <Button size="sm" variant="outline" onClick={() => setReplying(false)}>Batal</Button>
                        </div>
                    </div>
                )}
                {!replying && (
                    <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" onClick={() => setReplying(true)}><Reply /> {comment.balasan ? 'Ubah Balasan' : 'Balas'}</Button>
                        <Button size="sm" variant="outline" onClick={() => save({ is_hidden: !comment.is_hidden })}>
                            {comment.is_hidden ? <><Eye /> Tampilkan</> : <><EyeOff /> Sembunyikan</>}
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            className="text-destructive"
                            onClick={() => confirm('Hapus komentar ini?') && router.delete(route('settings.news.comment.destroy', comment.id), { preserveScroll: true })}
                        >
                            <Trash2 /> Hapus
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

export default function NewsCms({ berita, komentar }: Props) {
    const { flash } = usePage<Props & { flash?: { success?: string } }>().props;
    const [editing, setEditing] = useState<NewsRow | null>(null);
    const [formOpen, setFormOpen] = useState(false);
    const [onlyUnanswered, setOnlyUnanswered] = useState(true);
    const unansweredTotal = useMemo(() => komentar.filter((c) => !c.balasan && !c.is_hidden).length, [komentar]);
    const visibleComments = onlyUnanswered ? komentar.filter((c) => !c.balasan && !c.is_hidden) : komentar;

    const openForm = (row: NewsRow | null) => {
        setEditing(row);
        setFormOpen(true);
    };

    return (
        <PageLayout title="Berita & Komentar" breadcrumbParent="Website & Promosi" breadcrumbPage="Berita & Komentar" contentClass="p-4 md:p-8 flex flex-col gap-6 w-full max-w-6xl mx-auto">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Berita & Komentar</h1>
                    <p className="text-sm text-muted-foreground">Tulis kabar terbaru untuk website, lalu balas komentar dan pertanyaan pembaca.</p>
                </div>
                <Button onClick={() => openForm(null)}><Plus /> Tulis Berita</Button>
            </div>

            {flash?.success && <p className="rounded-xl bg-primary/10 p-3 text-sm font-semibold text-primary">{flash.success}</p>}

            <Tabs defaultValue={unansweredTotal > 0 ? 'komentar' : 'berita'} className="gap-4">
                <TabsList>
                    <TabsTrigger value="berita"><Newspaper /> Berita ({berita.length})</TabsTrigger>
                    <TabsTrigger value="komentar">
                        <MessageSquare /> Komentar {unansweredTotal > 0 && <Badge className="ml-1">{unansweredTotal} baru</Badge>}
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="berita" className="grid gap-3">
                    {berita.length === 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Belum ada berita</CardTitle>
                                <CardDescription>Mulai dengan kabar keberangkatan, kegiatan manasik, atau promo paket.</CardDescription>
                            </CardHeader>
                        </Card>
                    )}
                    {berita.map((row) => (
                        <Card key={row.id} size="sm">
                            <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                {row.gambar ? (
                                    <img src={row.gambar} alt="" className="h-20 w-full shrink-0 rounded-lg object-cover sm:w-32" />
                                ) : (
                                    <div className="flex h-20 w-full shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground sm:w-32"><Newspaper /></div>
                                )}
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="font-semibold">{row.judul}</p>
                                        {!row.is_published && <Badge variant="outline">Draf</Badge>}
                                        {row.komentar_belum_dibalas_count > 0 && <Badge>{row.komentar_belum_dibalas_count} komentar belum dibalas</Badge>}
                                    </div>
                                    <p className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
                                        <span>{row.tanggal}</span>
                                        <span className="inline-flex items-center gap-1"><Heart className="size-3" /> {row.likes_count}</span>
                                        <span className="inline-flex items-center gap-1"><MessageSquare className="size-3" /> {row.komentar_count}</span>
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    {row.is_published && (
                                        <Button size="sm" variant="outline" nativeButton={false} render={<a href={route('public.news.show', row.slug)} target="_blank" rel="noopener noreferrer" />}>
                                            <ExternalLink /> Lihat
                                        </Button>
                                    )}
                                    <Button size="sm" variant="outline" onClick={() => openForm(row)}><Edit3 /> Edit</Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="text-destructive"
                                        onClick={() => confirm(`Hapus berita "${row.judul}" beserta komentar dan likenya?`) && router.delete(route('settings.news.destroy', row.id), { preserveScroll: true })}
                                        aria-label="Hapus berita"
                                    >
                                        <Trash2 />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </TabsContent>

                <TabsContent value="komentar" className="grid gap-3">
                    <label className="flex items-center gap-2 text-sm">
                        <Checkbox checked={onlyUnanswered} onCheckedChange={(v) => setOnlyUnanswered(v === true)} /> Hanya tampilkan yang belum dibalas
                    </label>
                    {visibleComments.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">{onlyUnanswered ? 'Semua komentar sudah dibalas. 👍' : 'Belum ada komentar.'}</p>}
                    {visibleComments.map((c) => <CommentCard key={c.id} comment={c} />)}
                </TabsContent>
            </Tabs>

            {formOpen && <NewsFormDialog key={editing?.id ?? 'new'} editing={editing} open={formOpen} onClose={() => setFormOpen(false)} />}
        </PageLayout>
    );
}
