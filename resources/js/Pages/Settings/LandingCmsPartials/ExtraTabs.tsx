import React from 'react';
import { ChevronDown, ChevronUp, ExternalLink, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { SOCIAL_PLATFORMS, socialUrl, type LandingConfig, type NavMenuItem, type OrgMember } from '@/lib/landing-config';
import { SOCIAL_ICONS } from '@/Components/Landing/SiteLayout';
import OrgChart from '@/Components/Landing/OrgChart';

export const fieldClass =
    'w-full px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground';

interface TabProps {
    form: LandingConfig;
    setForm: (form: LandingConfig) => void;
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
    return (
        <div>
            <label className="block text-xs font-bold text-foreground mb-1.5">{label}</label>
            {children}
            {hint && <p className="text-[11px] text-muted-foreground mt-1">{hint}</p>}
        </div>
    );
}

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
    return (
        <Card className="rounded-3xl border border-border shadow-xs">
            <CardHeader className="pb-4">
                <CardTitle className="text-base font-bold">{title}</CardTitle>
                <CardDescription className="text-xs">{description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">{children}</CardContent>
        </Card>
    );
}

/**
 * Editor daftar berulang (tim, berita, alasan, dokumen legal). Setiap baris berisi beberapa kolom teks.
 */
function RepeaterEditor<T extends Record<string, string | undefined>>({
    items,
    onChange,
    fields,
    emptyItem,
    addLabel,
}: {
    items: T[];
    onChange: (items: T[]) => void;
    fields: Array<{ key: keyof T & string; label: string; placeholder?: string; multiline?: boolean }>;
    emptyItem: T;
    addLabel: string;
}) {
    const update = (index: number, key: keyof T, value: string) => {
        const next = [...items];
        next[index] = { ...next[index], [key]: value };
        onChange(next);
    };

    return (
        <div className="space-y-3">
            {items.length === 0 && <p className="text-xs text-muted-foreground">Belum ada data.</p>}
            {items.map((item, i) => (
                <div key={i} className="p-4 rounded-2xl border border-border bg-muted/20 space-y-3 relative">
                    <button
                        type="button"
                        onClick={() => onChange(items.filter((_, idx) => idx !== i))}
                        className="absolute top-3 right-3 text-rose-500 hover:text-rose-700"
                        aria-label="Hapus"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-6">
                        {fields.map((f) => (
                            <div key={f.key} className={f.multiline ? 'sm:col-span-2' : ''}>
                                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">{f.label}</label>
                                {f.multiline ? (
                                    <textarea
                                        rows={3}
                                        value={item[f.key] ?? ''}
                                        onChange={(e) => update(i, f.key, e.target.value)}
                                        placeholder={f.placeholder}
                                        className={fieldClass}
                                    />
                                ) : (
                                    <input
                                        value={item[f.key] ?? ''}
                                        onChange={(e) => update(i, f.key, e.target.value)}
                                        placeholder={f.placeholder}
                                        className={fieldClass}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
            <Button
                type="button"
                variant="outline"
                onClick={() => onChange([...items, { ...emptyItem }])}
                className="rounded-xl text-xs font-bold"
            >
                <Plus className="w-3.5 h-3.5 mr-1" /> {addLabel}
            </Button>
        </div>
    );
}

/** Kotak unggah gambar: klik atau seret file ke dalamnya, dengan pratinjau. */
function ImageDropzone({
    preview,
    onFile,
    hint,
    aspect = 'aspect-[12/5]',
    fit = 'cover',
}: {
    preview?: string;
    onFile: (f: File) => void;
    hint: string;
    aspect?: string;
    fit?: 'cover' | 'contain';
}) {
    const [dragging, setDragging] = React.useState(false);
    const inputRef = React.useRef<HTMLInputElement>(null);

    const accept = (file?: File) => {
        if (file && file.type.startsWith('image/')) {
            onFile(file);
        }
    };

    return (
        <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                accept(e.dataTransfer.files?.[0]);
            }}
            className={`relative w-full ${aspect} rounded-xl overflow-hidden border-2 border-dashed transition flex items-center justify-center text-center ${dragging ? 'border-primary bg-primary/5' : 'border-border bg-muted/40 hover:border-primary/60'}`}
        >
            {preview && <img src={preview} alt="" className={`absolute inset-0 h-full w-full ${fit === 'contain' ? 'object-contain p-3' : 'object-cover'}`} />}
            <span className={`relative flex flex-col items-center gap-1 px-3 py-2 rounded-lg text-xs ${preview ? 'bg-black/55 text-white opacity-0 hover:opacity-100 transition' : 'text-muted-foreground'}`}>
                <ImagePlus className="w-6 h-6" />
                <span className="font-semibold">{preview ? 'Ganti gambar' : 'Klik atau seret gambar ke sini'}</span>
                <span className="text-[11px] opacity-80">{hint}</span>
            </span>
            <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => accept(e.target.files?.[0])} />
        </button>
    );
}

type FileMap = Record<number, File>;

/** Pindahkan / hapus entri file yang belum tersimpan agar tetap menempel di slide yang sama. */
function remapFiles(files: FileMap, map: (index: number) => number | null): FileMap {
    const next: FileMap = {};
    Object.entries(files).forEach(([k, f]) => {
        const to = map(Number(k));
        if (to !== null) {
            next[to] = f;
        }
    });
    return next;
}

export function CarouselTab({
    form,
    setForm,
    slideFiles,
    setSlideFiles,
    slideMobileFiles,
    setSlideMobileFiles,
}: TabProps & {
    slideFiles: FileMap;
    setSlideFiles: (files: FileMap) => void;
    slideMobileFiles: FileMap;
    setSlideMobileFiles: (files: FileMap) => void;
}) {
    const slides = form.hero_slides ?? [];
    const setSlides = (next: NonNullable<LandingConfig['hero_slides']>) => setForm({ ...form, hero_slides: next });
    const updateSlide = (i: number, patch: Partial<NonNullable<LandingConfig['hero_slides']>[number]>) =>
        setSlides(slides.map((sl, idx) => (idx === i ? { ...sl, ...patch } : sl)));

    // URL pratinjau untuk file yang belum disimpan; dilepas saat file berganti.
    const toPreviews = (files: FileMap) => Object.fromEntries(Object.entries(files).map(([k, f]) => [k, URL.createObjectURL(f)])) as Record<string, string>;
    const previews = React.useMemo(() => toPreviews(slideFiles), [slideFiles]);
    const mobilePreviews = React.useMemo(() => toPreviews(slideMobileFiles), [slideMobileFiles]);
    React.useEffect(() => () => Object.values(previews).forEach((u) => URL.revokeObjectURL(u)), [previews]);
    React.useEffect(() => () => Object.values(mobilePreviews).forEach((u) => URL.revokeObjectURL(u)), [mobilePreviews]);

    /** Pindahkan slide beserta file unggahannya yang belum tersimpan. */
    const moveSlide = (from: number, to: number) => {
        if (to < 0 || to >= slides.length) {
            return;
        }
        const next = [...slides];
        [next[from], next[to]] = [next[to], next[from]];
        const swapIndex = (idx: number) => (idx === from ? to : idx === to ? from : idx);
        setSlides(next);
        setSlideFiles(remapFiles(slideFiles, swapIndex));
        setSlideMobileFiles(remapFiles(slideMobileFiles, swapIndex));
    };

    const removeSlide = (i: number) => {
        const shift = (idx: number) => (idx === i ? null : idx > i ? idx - 1 : idx);
        setSlides(slides.filter((_, idx) => idx !== i));
        setSlideFiles(remapFiles(slideFiles, shift));
        setSlideMobileFiles(remapFiles(slideMobileFiles, shift));
    };

    return (
        <Section
            title="Carousel Banner Utama"
            description="Gambar yang tampil bergantian di bagian paling atas Beranda, maksimal 8 slide. Teks dan tombol sebaiknya sudah ada di dalam desain gambar. Klik Simpan Perubahan setelah selesai."
        >
            {slides.length === 0 && (
                <p className="text-xs text-muted-foreground p-4 rounded-xl bg-muted/40">
                    Belum ada slide. Selama kosong, carousel otomatis memakai foto brosur paket yang masih tersedia.
                </p>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {slides.map((slide, i) => (
                    <div key={i} className="p-4 rounded-2xl border border-border bg-card space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-primary">Slide {i + 1}</span>
                            <div className="flex gap-1">
                                <button type="button" onClick={() => moveSlide(i, i - 1)} disabled={i === 0} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30" aria-label="Pindah ke kiri">
                                    <ChevronUp className="w-4 h-4 -rotate-90" />
                                </button>
                                <button type="button" onClick={() => moveSlide(i, i + 1)} disabled={i === slides.length - 1} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30" aria-label="Pindah ke kanan">
                                    <ChevronDown className="w-4 h-4 -rotate-90" />
                                </button>
                                <button type="button" onClick={() => removeSlide(i)} className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50" aria-label="Hapus slide">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        <ImageDropzone
                            preview={previews[i] ?? slide.gambar}
                            onFile={(file) => setSlideFiles({ ...slideFiles, [i]: file })}
                            hint="JPG/PNG/WEBP, ideal 1920×800 px, maks 5MB"
                        />
                        <details className="rounded-xl border border-border p-3" open={!!(slide.gambar_mobile || slideMobileFiles[i])}>
                            <summary className="cursor-pointer text-xs font-semibold text-foreground">Gambar versi HP (opsional)</summary>
                            <div className="mt-3 max-w-[220px]">
                                <ImageDropzone
                                    preview={mobilePreviews[i] ?? slide.gambar_mobile}
                                    onFile={(file) => setSlideMobileFiles({ ...slideMobileFiles, [i]: file })}
                                    hint="Kotak 1080×1080 px"
                                    aspect="aspect-square"
                                />
                            </div>
                            <p className="mt-2 text-[11px] text-muted-foreground">Bila kosong, gambar utama ditampilkan utuh di HP tanpa terpotong.</p>
                        </details>
                        {(slideFiles[i] || slideMobileFiles[i]) && <p className="text-[11px] text-amber-600">Gambar baru belum disimpan.</p>}
                        <input value={slide.link ?? ''} onChange={(e) => updateSlide(i, { link: e.target.value })} placeholder="Link saat gambar diklik (opsional), mis. /paket" className={fieldClass} />
                        <input value={slide.judul ?? ''} onChange={(e) => updateSlide(i, { judul: e.target.value })} placeholder="Deskripsi gambar untuk SEO (opsional)" className={fieldClass} />
                    </div>
                ))}
            </div>
            {slides.length < 8 && (
                <Button type="button" variant="outline" onClick={() => setSlides([...slides, { judul: '', subjudul: '', gambar: '' }])} className="rounded-xl text-xs font-bold">
                    <Plus className="w-3.5 h-3.5 mr-1" /> Tambah Slide
                </Button>
            )}
        </Section>
    );
}

export function BrandingTab({
    form,
    setForm,
    logoUrl,
    onLogoFile,
    onBackgroundFile,
}: TabProps & { logoUrl?: string | null; onLogoFile: (f: File | null) => void; onBackgroundFile: (f: File | null) => void }) {
    const b = form.branding ?? {};
    const set = (patch: Partial<NonNullable<LandingConfig['branding']>>) => setForm({ ...form, branding: { ...b, ...patch } });

    return (
        <div className="space-y-6">
            <Section title="Logo & Background" description="Logo tampil di menu atas dan footer. Background tampil di belakang banner utama.">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Logo Travel" hint="PNG/SVG transparan, maks 2MB.">
                        {logoUrl && <img src={logoUrl} alt="Logo saat ini" className="h-14 mb-2 object-contain" />}
                        <input type="file" accept="image/*" onChange={(e) => onLogoFile(e.target.files?.[0] ?? null)} className="text-xs" />
                    </Field>
                    <Field label="Gambar Background Banner" hint="JPG/WEBP lanskap, maks 5MB. Contoh: foto Masjidil Haram.">
                        {b.background_image && <img src={b.background_image} alt="Background saat ini" className="h-14 mb-2 rounded-lg object-cover" />}
                        <input type="file" accept="image/*" onChange={(e) => onBackgroundFile(e.target.files?.[0] ?? null)} className="text-xs" />
                    </Field>
                </div>
            </Section>

            <Section title="Tagline & Banner Aplikasi" description="Tagline tampil besar di banner utama. Banner aplikasi mengajak calon jamaah mendaftar online.">
                <Field label="Tagline">
                    <input value={b.tagline ?? ''} onChange={(e) => set({ tagline: e.target.value })} placeholder="DISINI MUDAHNYA KE BAITULLAH" className={fieldClass} />
                </Field>
                <Field label="Judul Banner / CTA">
                    <input value={b.cta_app_title ?? ''} onChange={(e) => set({ cta_app_title: e.target.value })} placeholder="Daftar Umrah semakin mudah dengan Aplikasi" className={fieldClass} />
                </Field>
                <Field label="Keterangan Banner">
                    <textarea rows={2} value={b.cta_app_subtitle ?? ''} onChange={(e) => set({ cta_app_subtitle: e.target.value })} className={fieldClass} />
                </Field>
                <Field label="Link Aplikasi (opsional)" hint="Kosongkan agar tombol membuka formulir pendaftaran online.">
                    <input value={b.app_link ?? ''} onChange={(e) => set({ app_link: e.target.value })} placeholder="https://play.google.com/store/apps/..." className={fieldClass} />
                </Field>
            </Section>
        </div>
    );
}

export function AboutTab({ form, setForm }: TabProps) {
    const a = form.about ?? {};
    const set = (patch: Partial<NonNullable<LandingConfig['about']>>) => setForm({ ...form, about: { ...a, ...patch } });

    return (
        <Section title="Profil: Prakata, Visi & Misi" description="Tampil di menu Profil pada website.">
            <Field label="Prakata">
                <textarea rows={5} value={a.prakata ?? ''} onChange={(e) => set({ prakata: e.target.value })} className={fieldClass} />
            </Field>
            <Field label="Visi">
                <textarea rows={2} value={a.visi ?? ''} onChange={(e) => set({ visi: e.target.value })} className={fieldClass} />
            </Field>
            <Field label="Misi" hint="Satu misi per baris.">
                <textarea
                    rows={5}
                    value={(a.misi ?? []).join('\n')}
                    onChange={(e) => set({ misi: e.target.value.split('\n') })}
                    className={fieldClass}
                />
            </Field>
        </Section>
    );
}

export function LegalDocumentsEditor({ form, setForm }: TabProps) {
    const l = form.legalitas ?? {};
    return (
        <Section title="Dokumen Legalitas" description="Daftar izin resmi (PPIU, PIHK, SIUP, NIB, akta, dll) yang tampil di menu Legalitas.">
            <Field label="Link verifikasi izin di situs resmi (opsional)" hint="Mis. halaman profil travel Anda di situs resmi Kementerian Agama. Pengunjung bisa mengecek sendiri keaslian izin.">
                <input value={l.verify_url ?? ''} onChange={(e) => setForm({ ...form, legalitas: { ...l, verify_url: e.target.value } })} placeholder="https://..." className={fieldClass} />
            </Field>
            <RepeaterEditor
                items={l.documents ?? []}
                onChange={(documents) => setForm({ ...form, legalitas: { ...l, documents } })}
                fields={[
                    { key: 'nama', label: 'Nama Izin', placeholder: 'Izin PPIU Kemenag' },
                    { key: 'nomor', label: 'Nomor', placeholder: 'No. 123 Tahun 2021' },
                ]}
                emptyItem={{ nama: '', nomor: '' }}
                addLabel="Tambah Dokumen"
            />
        </Section>
    );
}

export function WhyTeamTab({ form, setForm }: TabProps) {
    return (
        <div className="space-y-6">
            <Section title="Kenapa Memilih Kami" description="Alasan utama jamaah memilih travel Anda.">
                <RepeaterEditor
                    items={form.why_us ?? []}
                    onChange={(why_us) => setForm({ ...form, why_us })}
                    fields={[
                        { key: 'title', label: 'Judul', placeholder: 'Pembimbing Berpengalaman' },
                        { key: 'description', label: 'Keterangan', multiline: true },
                    ]}
                    emptyItem={{ title: '', description: '' }}
                    addLabel="Tambah Alasan"
                />
            </Section>
            <Section title="Tim Kami" description="Pengurus, pembimbing ibadah, dan staf yang ditampilkan di website.">
                <RepeaterEditor
                    items={form.team ?? []}
                    onChange={(team) => setForm({ ...form, team })}
                    fields={[
                        { key: 'nama', label: 'Nama', placeholder: 'Ust. Ahmad Fauzi' },
                        { key: 'jabatan', label: 'Jabatan', placeholder: 'Pembimbing Ibadah' },
                        { key: 'foto', label: 'URL Foto (opsional)', placeholder: 'https://...' },
                    ]}
                    emptyItem={{ nama: '', jabatan: '', foto: '' }}
                    addLabel="Tambah Anggota Tim"
                />
            </Section>
        </div>
    );
}

export function NewsTab(_props: TabProps) {
    return (
        <Section title="Berita Terkini" description="Berita kini punya halaman sendiri: pembaca bisa memberi like dan komentar, dan Anda bisa membalasnya.">
            <Button nativeButton={false} render={<a href={route('settings.news.index')} />}>
                <ExternalLink /> Buka Kelola Berita & Komentar
            </Button>
        </Section>
    );
}

export function ContactTab({ form, setForm }: TabProps) {
    const c = form.contact ?? {};
    const setC = (patch: Partial<NonNullable<LandingConfig['contact']>>) => setForm({ ...form, contact: { ...c, ...patch } });

    return (
        <div className="space-y-6">
            <Section title="Informasi Kontak" description="Tampil di bagian Kontak dan footer website.">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="No. Telepon / WhatsApp">
                        <input value={c.telepon ?? ''} onChange={(e) => setC({ telepon: e.target.value })} placeholder="0812-3456-7890" className={fieldClass} />
                    </Field>
                    <Field label="Email">
                        <input type="email" value={c.email ?? ''} onChange={(e) => setC({ email: e.target.value })} placeholder="info@travel.co.id" className={fieldClass} />
                    </Field>
                </div>
                <Field label="Alamat Kantor">
                    <textarea rows={2} value={c.alamat ?? ''} onChange={(e) => setC({ alamat: e.target.value })} className={fieldClass} />
                </Field>
                <Field label="Link Google Maps (opsional)">
                    <input value={c.maps_url ?? ''} onChange={(e) => setC({ maps_url: e.target.value })} placeholder="https://maps.app.goo.gl/..." className={fieldClass} />
                </Field>
            </Section>
        </div>
    );
}

export function SocialTab({ form, setForm }: TabProps) {
    const s = (form.social ?? {}) as Record<string, string | undefined>;
    const setS = (key: string, value: string) => setForm({ ...form, social: { ...s, [key]: value } });

    return (
        <Section
            title="Sosial Media"
            description="Cukup tulis username (contoh: @setiaharamaintour) atau tempel link lengkap. Kolom yang kosong tidak ditampilkan di website."
        >
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {SOCIAL_PLATFORMS.map((p) => {
                    const Icon = SOCIAL_ICONS[p.key];
                    const value = s[p.key] ?? '';
                    const url = socialUrl(p.key, value);
                    return (
                        <div key={p.key} className="flex flex-col gap-2 rounded-xl border border-border p-3">
                            <div className="flex items-center gap-2">
                                <span className={`flex size-8 items-center justify-center rounded-lg ${url ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                                    <Icon className="size-4" />
                                </span>
                                <span className="text-sm font-semibold text-foreground">{p.label}</span>
                                <span className="ml-auto text-xs text-muted-foreground">{p.hint}</span>
                            </div>
                            <input value={value} onChange={(e) => setS(p.key, e.target.value)} placeholder={p.placeholder} className={fieldClass} />
                            {value && (
                                url ? (
                                    <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 truncate text-xs text-primary hover:underline">
                                        <ExternalLink className="size-3 shrink-0" /> {url}
                                    </a>
                                ) : (
                                    <p className="text-xs text-destructive">Format belum dikenali. Tulis username tanpa spasi atau link yang diawali https://</p>
                                )
                            )}
                        </div>
                    );
                })}
            </div>
        </Section>
    );
}

/** Halaman internal yang bisa dipilih sebagai tujuan menu. */
const INTERNAL_PAGES = [
    { href: '/', label: 'Beranda' },
    { href: '/profil', label: 'Profil' },
    { href: '/legalitas', label: 'Legalitas' },
    { href: '/keunggulan', label: 'Keunggulan' },
    { href: '/tim', label: 'Tim' },
    { href: '/paket', label: 'Paket' },
    { href: '/berita', label: 'Berita' },
    { href: '/kontak', label: 'Kontak' },
    { href: '/cek-status', label: 'Cek Status' },
    { href: '/daftar', label: 'Daftar Umrah' },
];

function MenuRow({
    item,
    onChange,
    onRemove,
    onMove,
    canUp,
    canDown,
    isChild = false,
}: {
    item: NavMenuItem;
    onChange: (item: NavMenuItem) => void;
    onRemove: () => void;
    onMove: (dir: -1 | 1) => void;
    canUp: boolean;
    canDown: boolean;
    isChild?: boolean;
}) {
    const hasChildren = !isChild && !!item.children?.length;
    return (
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 items-start">
            <input value={item.label ?? ''} onChange={(e) => onChange({ ...item, label: e.target.value })} placeholder={isChild ? 'Nama submenu' : 'Nama menu'} className={fieldClass} />
            {hasChildren ? (
                <p className="text-[11px] text-muted-foreground self-center px-1">Menu dropdown (berisi submenu di bawah)</p>
            ) : (
                <div className="space-y-2">
                    <input list="cms-internal-pages" value={item.href ?? ''} onChange={(e) => onChange({ ...item, href: e.target.value })} placeholder="/paket atau https://..." className={fieldClass} />
                    {isChild && (
                        <input value={item.description ?? ''} onChange={(e) => onChange({ ...item, description: e.target.value })} placeholder="Keterangan singkat (opsional)" className={fieldClass} />
                    )}
                </div>
            )}
            <div className="flex gap-1 justify-end">
                <button type="button" onClick={() => onMove(-1)} disabled={!canUp} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30" aria-label="Naikkan">
                    <ChevronUp className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => onMove(1)} disabled={!canDown} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30" aria-label="Turunkan">
                    <ChevronDown className="w-4 h-4" />
                </button>
                <button type="button" onClick={onRemove} className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50" aria-label="Hapus">
                    <Trash2 className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}

const swap = <T,>(list: T[], i: number, j: number): T[] => {
    if (j < 0 || j >= list.length) {
        return list;
    }
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    return next;
};

/**
 * Editor navbar website: menu utama dan submenu dropdown.
 * `defaultMenu` dipakai sebagai titik awal bila tenant belum mengatur menu sendiri.
 */
export function NavMenuTab({ form, setForm, defaultMenu }: TabProps & { defaultMenu: NavMenuItem[] }) {
    const menu = form.nav ?? [];
    const setMenu = (nav: NavMenuItem[]) => setForm({ ...form, nav });
    const updateAt = (i: number, item: NavMenuItem) => setMenu(menu.map((m, idx) => (idx === i ? item : m)));

    return (
        <Section
            title="Menu Navbar"
            description="Atur urutan menu di bagian atas website. Menu dengan submenu tampil sebagai dropdown. Kosongkan seluruh menu untuk memakai menu otomatis."
        >
            <datalist id="cms-internal-pages">
                {INTERNAL_PAGES.map((p) => <option key={p.href} value={p.href}>{p.label}</option>)}
            </datalist>

            {menu.length === 0 ? (
                <div className="p-4 rounded-xl bg-muted/40 text-xs text-muted-foreground flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                    <span>Saat ini memakai menu otomatis: {defaultMenu.map((m) => m.label).join(' · ')}</span>
                    <Button type="button" variant="outline" onClick={() => setMenu(defaultMenu)} className="rounded-xl text-xs font-bold shrink-0">
                        Ubah menu otomatis
                    </Button>
                </div>
            ) : (
                <div className="space-y-3">
                    {menu.map((item, i) => (
                        <div key={i} className="p-4 rounded-2xl border border-border bg-muted/20 space-y-3">
                            <MenuRow
                                item={item}
                                onChange={(next) => updateAt(i, next)}
                                onRemove={() => setMenu(menu.filter((_, idx) => idx !== i))}
                                onMove={(dir) => setMenu(swap(menu, i, i + dir))}
                                canUp={i > 0}
                                canDown={i < menu.length - 1}
                            />
                            {(item.children ?? []).length > 0 && (
                                <div className="pl-4 border-l-2 border-accent/40 space-y-3">
                                    {(item.children ?? []).map((child, j) => {
                                        const children = item.children ?? [];
                                        const setChildren = (next: NavMenuItem[]) => updateAt(i, { ...item, children: next, href: next.length ? undefined : item.href });
                                        return (
                                            <MenuRow
                                                key={j}
                                                isChild
                                                item={child}
                                                onChange={(next) => setChildren(children.map((c, idx) => (idx === j ? next : c)))}
                                                onRemove={() => setChildren(children.filter((_, idx) => idx !== j))}
                                                onMove={(dir) => setChildren(swap(children, j, j + dir))}
                                                canUp={j > 0}
                                                canDown={j < children.length - 1}
                                            />
                                        );
                                    })}
                                </div>
                            )}
                            {(item.children ?? []).length < 10 && (
                                <button
                                    type="button"
                                    onClick={() => updateAt(i, { ...item, href: undefined, children: [...(item.children ?? []), { label: '', href: '' }] })}
                                    className="text-xs font-semibold text-primary inline-flex items-center gap-1 hover:underline"
                                >
                                    <Plus className="w-3.5 h-3.5" /> Tambah submenu
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}

            <div className="flex flex-wrap gap-2">
                {menu.length < 10 && (
                    <Button type="button" variant="outline" onClick={() => setMenu([...menu, { label: '', href: '' }])} className="rounded-xl text-xs font-bold">
                        <Plus className="w-3.5 h-3.5 mr-1" /> Tambah Menu
                    </Button>
                )}
                {menu.length > 0 && (
                    <Button type="button" variant="outline" onClick={() => setMenu([])} className="rounded-xl text-xs font-bold">
                        Kembali ke menu otomatis
                    </Button>
                )}
            </div>
        </Section>
    );
}

export function TrustTab({ form, setForm }: TabProps) {
    return (
        <div className="space-y-6">
            <Section
                title="Testimoni Jamaah"
                description="Tulis hanya testimoni asli dari jamaah yang sudah berangkat, dengan izin mereka. Bagian ini tidak tampil di website selama kosong."
            >
                <RepeaterEditor
                    items={form.testimonials ?? []}
                    onChange={(testimonials) => setForm({ ...form, testimonials })}
                    fields={[
                        { key: 'nama', label: 'Nama jamaah', placeholder: 'Ibu Siti Aminah' },
                        { key: 'kota', label: 'Kota asal', placeholder: 'Bekasi' },
                        { key: 'tahun', label: 'Tahun / program', placeholder: 'Umrah Syawal 2026' },
                        { key: 'foto', label: 'URL foto (opsional)', placeholder: 'https://...' },
                        { key: 'isi', label: 'Isi testimoni', multiline: true },
                    ]}
                    emptyItem={{ nama: '', kota: '', tahun: '', foto: '', isi: '' }}
                    addLabel="Tambah Testimoni"
                />
            </Section>
            <Section title="Tanya Jawab (FAQ)" description="Pertanyaan yang sering diajukan calon jamaah. Tampil di Beranda, halaman Paket, dan Kontak.">
                <RepeaterEditor
                    items={form.faq ?? []}
                    onChange={(faq) => setForm({ ...form, faq })}
                    fields={[
                        { key: 'q', label: 'Pertanyaan', placeholder: 'Apakah pembayaran bisa dicicil?' },
                        { key: 'a', label: 'Jawaban', multiline: true },
                    ]}
                    emptyItem={{ q: '', a: '' }}
                    addLabel="Tambah Pertanyaan"
                />
            </Section>
        </div>
    );
}

const newOrgId = () => `org-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

/** Semua id keturunan seorang anggota, agar tidak bisa dipilih sebagai atasannya (mencegah siklus). */
function descendantIds(members: OrgMember[], id: string): Set<string> {
    const result = new Set<string>();
    const walk = (parentId: string) => {
        members.filter((m) => m.parent === parentId && !result.has(m.id)).forEach((m) => {
            result.add(m.id);
            walk(m.id);
        });
    };
    walk(id);
    return result;
}

/**
 * Editor struktur organisasi kantor. Owner mengisi sendiri anggota dan atasannya; tidak diambil dari data user sistem.
 */
export function OrgTab({ form, setForm, orgFiles, setOrgFiles }: TabProps & { orgFiles: Record<string, File>; setOrgFiles: (files: Record<string, File>) => void }) {
    const org = form.org ?? [];
    const setOrg = (next: OrgMember[]) => setForm({ ...form, org: next });
    const update = (id: string, patch: Partial<OrgMember>) => setOrg(org.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    const add = (parent: string | null) => setOrg([...org, { id: newOrgId(), nama: '', jabatan: '', foto: '', parent }]);
    const remove = (id: string) => {
        const target = org.find((m) => m.id === id);
        // Bawahan dari anggota yang dihapus naik ke atasan anggota tersebut.
        setOrg(org.filter((m) => m.id !== id).map((m) => (m.parent === id ? { ...m, parent: target?.parent ?? null } : m)));
        const { [id]: _removed, ...rest } = orgFiles;
        setOrgFiles(rest);
    };

    const previews = React.useMemo(
        () => Object.fromEntries(Object.entries(orgFiles).map(([k, f]) => [k, URL.createObjectURL(f)])) as Record<string, string>,
        [orgFiles],
    );
    React.useEffect(() => () => Object.values(previews).forEach((u) => URL.revokeObjectURL(u)), [previews]);
    const previewMembers = org.map((m) => ({ ...m, foto: previews[m.id] ?? m.foto }));

    return (
        <div className="space-y-6">
            <Section
                title="Struktur Organisasi"
                description="Susun bagan kepengurusan kantor Anda. Isi nama, jabatan, dan pilih atasannya. Anggota tanpa atasan menjadi puncak bagan."
            >
                {org.length === 0 && <p className="text-xs text-muted-foreground">Belum ada anggota. Mulai dari pimpinan tertinggi, misalnya Direktur Utama.</p>}
                <div className="space-y-3">
                    {org.map((m) => {
                        const blocked = descendantIds(org, m.id);
                        const parentOptions = org.filter((o) => o.id !== m.id && !blocked.has(o.id));
                        const foto = previews[m.id] ?? m.foto;
                        return (
                            <div key={m.id} className="grid grid-cols-[56px_1fr] gap-3 rounded-2xl border border-border bg-muted/20 p-3 sm:grid-cols-[56px_1fr_1fr_1fr_auto] sm:items-center">
                                <label className="relative flex size-14 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-border bg-background text-[10px] text-muted-foreground hover:border-primary">
                                    {foto ? <img src={foto} alt="" className="size-full object-cover" /> : 'Foto'}
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="sr-only"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                setOrgFiles({ ...orgFiles, [m.id]: file });
                                            }
                                        }}
                                    />
                                </label>
                                <input value={m.nama ?? ''} onChange={(e) => update(m.id, { nama: e.target.value })} placeholder="Nama, mis. H. Ahmad Fauzi" className={fieldClass} />
                                <input value={m.jabatan ?? ''} onChange={(e) => update(m.id, { jabatan: e.target.value })} placeholder="Jabatan, mis. Direktur Utama" className={`${fieldClass} col-start-2 sm:col-start-auto`} />
                                <select
                                    value={m.parent ?? ''}
                                    onChange={(e) => update(m.id, { parent: e.target.value || null })}
                                    className={`${fieldClass} col-start-2 sm:col-start-auto`}
                                    aria-label="Atasan"
                                >
                                    <option value="">— Puncak (tanpa atasan) —</option>
                                    {parentOptions.map((o) => (
                                        <option key={o.id} value={o.id}>Atasan: {o.nama || '(tanpa nama)'}{o.jabatan ? ` · ${o.jabatan}` : ''}</option>
                                    ))}
                                </select>
                                <div className="col-start-2 flex gap-1 sm:col-start-auto">
                                    <Button type="button" variant="outline" size="sm" onClick={() => add(m.id)} className="rounded-lg text-xs">
                                        <Plus className="mr-1 size-3.5" /> Bawahan
                                    </Button>
                                    <button type="button" onClick={() => remove(m.id)} className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50" aria-label="Hapus anggota">
                                        <Trash2 className="size-4" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
                {org.length < 150 && (
                    <Button type="button" variant="outline" onClick={() => add(null)} className="rounded-xl text-xs font-bold">
                        <Plus className="mr-1 size-3.5" /> Tambah Anggota
                    </Button>
                )}
            </Section>

            {org.some((m) => m.nama) && (
                <Section title="Pratinjau Bagan" description="Tampilan seperti yang dilihat pengunjung website. Klik Simpan Perubahan untuk menerbitkan.">
                    <OrgChart members={previewMembers.filter((m) => m.nama)} />
                </Section>
            )}
        </div>
    );
}

/** Editor logo mitra: nama, file logo, dan link opsional. */
export function PartnersTab({
    form,
    setForm,
    partnerFiles,
    setPartnerFiles,
}: TabProps & { partnerFiles: FileMap; setPartnerFiles: (files: FileMap) => void }) {
    const logos = form.partner_logos ?? [];
    const setLogos = (next: NonNullable<LandingConfig['partner_logos']>) => setForm({ ...form, partner_logos: next });
    const previews = React.useMemo(
        () => Object.fromEntries(Object.entries(partnerFiles).map(([k, f]) => [k, URL.createObjectURL(f)])) as Record<string, string>,
        [partnerFiles],
    );
    React.useEffect(() => () => Object.values(previews).forEach((u) => URL.revokeObjectURL(u)), [previews]);

    const move = (from: number, to: number) => {
        if (to < 0 || to >= logos.length) {
            return;
        }
        const next = [...logos];
        [next[from], next[to]] = [next[to], next[from]];
        setLogos(next);
        setPartnerFiles(remapFiles(partnerFiles, (i) => (i === from ? to : i === to ? from : i)));
    };
    const remove = (index: number) => {
        setLogos(logos.filter((_, i) => i !== index));
        setPartnerFiles(remapFiles(partnerFiles, (i) => (i === index ? null : i > index ? i - 1 : i)));
    };

    return (
        <Section
            title="Logo Mitra"
            description="Unggah logo mitra resmi Anda (maskapai, hotel, bank, asosiasi). Tampilkan hanya mitra yang benar-benar bekerja sama. Format PNG/JPG/WEBP, latar transparan lebih rapi, maks 1MB."
        >
            {logos.length === 0 && <p className="text-xs text-muted-foreground">Belum ada logo. Bagian Mitra tidak tampil di website selama kosong.</p>}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {logos.map((item, i) => (
                    <div key={i} className="space-y-2 rounded-2xl border border-border bg-card p-3">
                        <ImageDropzone
                            preview={previews[i] ?? item.logo}
                            onFile={(file) => setPartnerFiles({ ...partnerFiles, [i]: file })}
                            hint="PNG transparan, maks 1MB"
                            aspect="aspect-[5/2]"
                            fit="contain"
                        />
                        <input value={item.nama ?? ''} onChange={(e) => setLogos(logos.map((l, idx) => (idx === i ? { ...l, nama: e.target.value } : l)))} placeholder="Nama mitra, mis. Saudia Airlines" className={fieldClass} />
                        <input value={item.link ?? ''} onChange={(e) => setLogos(logos.map((l, idx) => (idx === i ? { ...l, link: e.target.value } : l)))} placeholder="Link website mitra (opsional)" className={fieldClass} />
                        <div className="flex items-center justify-between">
                            {partnerFiles[i] ? <span className="text-[11px] text-amber-600">Logo baru belum disimpan.</span> : <span />}
                            <div className="flex gap-1">
                                <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="rounded-lg p-1.5 hover:bg-muted disabled:opacity-30" aria-label="Geser ke kiri">
                                    <ChevronUp className="size-4 -rotate-90" />
                                </button>
                                <button type="button" onClick={() => move(i, i + 1)} disabled={i === logos.length - 1} className="rounded-lg p-1.5 hover:bg-muted disabled:opacity-30" aria-label="Geser ke kanan">
                                    <ChevronDown className="size-4 -rotate-90" />
                                </button>
                                <button type="button" onClick={() => remove(i)} className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50" aria-label="Hapus logo">
                                    <Trash2 className="size-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            {logos.length < 40 && (
                <Button type="button" variant="outline" onClick={() => setLogos([...logos, { nama: '', logo: '', link: '' }])} className="rounded-xl text-xs font-bold">
                    <Plus className="mr-1 size-3.5" /> Tambah Logo
                </Button>
            )}
        </Section>
    );
}

export function SeniorCareTab({ form, setForm }: TabProps) {
    return (
        <Section
            title="Layanan Ramah Lansia"
            description="Tampil di beranda sebagai bagian 'Orang Tua Tenang, Keluarga Tenang'. Isi hanya layanan yang benar-benar Anda sediakan, misalnya pendamping khusus lansia, kursi roda, atau manasik untuk pemula. Bagian ini tidak tampil selama kosong."
        >
            <RepeaterEditor
                items={(form.senior_care ?? []) as Array<{ judul?: string; deskripsi?: string }>}
                onChange={(items) => setForm({ ...form, senior_care: items })}
                fields={[
                    { key: 'judul', label: 'Nama layanan', placeholder: 'Contoh: Pendamping khusus jamaah lansia' },
                    { key: 'deskripsi', label: 'Penjelasan singkat', placeholder: 'Contoh: Petugas mendampingi saat tawaf dan sa\'i.', multiline: true },
                ]}
                emptyItem={{ judul: '', deskripsi: '' }}
                addLabel="Tambah Layanan"
            />
        </Section>
    );
}

export function GalleryTab({ form, setForm, galleryFiles, setGalleryFiles }: TabProps & { galleryFiles: FileMap; setGalleryFiles: (files: FileMap) => void }) {
    const photos = form.gallery ?? [];
    const setPhotos = (next: NonNullable<LandingConfig['gallery']>) => setForm({ ...form, gallery: next });
    const previews = React.useMemo(
        () => Object.fromEntries(Object.entries(galleryFiles).map(([k, f]) => [k, URL.createObjectURL(f)])) as Record<string, string>,
        [galleryFiles],
    );
    React.useEffect(() => () => Object.values(previews).forEach((u) => URL.revokeObjectURL(u)), [previews]);
    const remove = (index: number) => {
        setPhotos(photos.filter((_, i) => i !== index));
        setGalleryFiles(remapFiles(galleryFiles, (i) => (i === index ? null : i > index ? i - 1 : i)));
    };

    return (
        <Section title="Galeri Dokumentasi" description="Foto asli keberangkatan, manasik, atau kegiatan jamaah. Foto pertama tampil paling besar. JPG/PNG/WEBP, maks 4MB per foto.">
            {photos.length === 0 && <p className="text-xs text-muted-foreground">Belum ada foto. Bagian Galeri tidak tampil di website selama kosong.</p>}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {photos.map((item, i) => (
                    <div key={i} className="space-y-2 rounded-2xl border border-border bg-card p-3">
                        <ImageDropzone preview={previews[i] ?? item.gambar} onFile={(file) => setGalleryFiles({ ...galleryFiles, [i]: file })} hint="Foto, maks 4MB" aspect="aspect-[4/3]" />
                        <input value={item.keterangan ?? ''} onChange={(e) => setPhotos(photos.map((p, idx) => (idx === i ? { ...p, keterangan: e.target.value } : p)))} placeholder="Keterangan, mis. Manasik akbar Oktober 2026" className={fieldClass} />
                        <div className="flex items-center justify-between">
                            {galleryFiles[i] ? <span className="text-[11px] text-amber-600">Foto baru belum disimpan.</span> : <span />}
                            <button type="button" onClick={() => remove(i)} className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50" aria-label="Hapus foto">
                                <Trash2 className="size-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            {photos.length < 40 && (
                <Button type="button" variant="outline" onClick={() => setPhotos([...photos, { gambar: '', keterangan: '' }])} className="rounded-xl text-xs font-bold">
                    <Plus className="mr-1 size-3.5" /> Tambah Foto
                </Button>
            )}
        </Section>
    );
}
