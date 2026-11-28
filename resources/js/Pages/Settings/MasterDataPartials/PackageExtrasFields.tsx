import React from 'react';
import InputLabel from '@/Components/InputLabel';
import { BedDouble, CheckCircle2, Plane, Plus, Trash2, XCircle } from 'lucide-react';

export const AKOMODASI_KOTA = ['Madinah', 'Makkah', 'Turki', 'Mesir'] as const;
export const JENIS_PENERBANGAN = ['Penerbangan langsung', 'Transit'] as const;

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

export interface PackageExtras {
    fasilitas_include: string[];
    fasilitas_exclude: string[];
    akomodasi: AkomodasiItem[];
    penerbangan: PenerbanganInfo;
    is_sold_out: boolean;
}

export const EMPTY_PACKAGE_EXTRAS: PackageExtras = {
    fasilitas_include: [],
    fasilitas_exclude: [],
    akomodasi: [],
    penerbangan: { maskapai: '', rute: '', jenis: 'Penerbangan langsung', keterangan: '' },
    is_sold_out: false,
};

/** Tambahkan field tambahan paket ke FormData yang dikirim ke server. */
export function appendPackageExtras(formData: FormData, extras: PackageExtras): void {
    const clean = (list: string[]) => list.map((s) => s.trim()).filter(Boolean);
    formData.append('fasilitas_include', JSON.stringify(clean(extras.fasilitas_include)));
    formData.append('fasilitas_exclude', JSON.stringify(clean(extras.fasilitas_exclude)));
    formData.append('akomodasi', JSON.stringify(extras.akomodasi.filter((a) => a.nama_hotel.trim())));
    formData.append('penerbangan', JSON.stringify(extras.penerbangan));
    formData.append('is_sold_out', extras.is_sold_out ? '1' : '0');
}

const inputClass =
    'block w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30';

/** Daftar item yang bisa ditambah/dihapus satu per satu (fasilitas include atau exclude). */
function ItemList({
    title,
    hint,
    items,
    onChange,
    tone,
    suggestions,
}: {
    title: string;
    hint: string;
    items: string[];
    onChange: (items: string[]) => void;
    tone: 'include' | 'exclude';
    suggestions: string[];
}) {
    const Icon = tone === 'include' ? CheckCircle2 : XCircle;
    const box = tone === 'include' ? 'border-emerald-200 bg-emerald-50/50' : 'border-rose-200 bg-rose-50/50';
    const iconColor = tone === 'include' ? 'text-emerald-600' : 'text-rose-600';
    const unused = suggestions.filter((sug) => !items.some((i) => i.trim().toLowerCase() === sug.toLowerCase()));

    return (
        <div className={`flex flex-col gap-2 rounded-2xl border p-3 ${box}`}>
            <div>
                <InputLabel value={title} />
                <p className="text-[11px] text-muted-foreground">{hint}</p>
            </div>
            {items.map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                    <Icon className={`size-4 shrink-0 ${iconColor}`} />
                    <input
                        value={item}
                        onChange={(e) => onChange(items.map((v, idx) => (idx === i ? e.target.value : v)))}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                onChange([...items.slice(0, i + 1), '', ...items.slice(i + 1)]);
                            }
                        }}
                        className={inputClass}
                        placeholder={tone === 'include' ? 'mis. Tiket pesawat pulang-pergi' : 'mis. Pembuatan paspor'}
                        autoFocus={item === '' && i === items.length - 1}
                    />
                    <button type="button" onClick={() => onChange(items.filter((_, idx) => idx !== i))} className="text-rose-500 hover:text-rose-700" aria-label="Hapus item">
                        <Trash2 className="size-4" />
                    </button>
                </div>
            ))}
            <button type="button" onClick={() => onChange([...items, ''])} className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-primary hover:underline">
                <Plus className="size-3.5" /> Tambah item
            </button>
            {unused.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                    {unused.map((sug) => (
                        <button
                            key={sug}
                            type="button"
                            onClick={() => onChange([...items.filter((i) => i.trim()), sug])}
                            className="rounded-full border border-border bg-background px-2.5 py-1 text-[11px] text-foreground/80 hover:border-primary hover:text-primary"
                        >
                            + {sug}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

const INCLUDE_SUGGESTIONS = ['Tiket pesawat pulang-pergi', 'Visa umrah', 'Hotel sesuai paket', 'Makan 3x sehari', 'Muthawif / pembimbing ibadah', 'Bus AC selama di Arab Saudi', 'Air zamzam 5 liter', 'Perlengkapan umrah', 'Asuransi perjalanan', 'Manasik umrah'];
const EXCLUDE_SUGGESTIONS = ['Pembuatan paspor', 'Vaksin', 'Kelebihan bagasi', 'Pengeluaran pribadi', 'Tour tambahan di luar program', 'Biaya perlengkapan tambahan'];

interface Props {
    value: PackageExtras;
    onChange: (value: PackageExtras) => void;
}

export default function PackageExtrasFields({ value, onChange }: Props) {
    const set = <K extends keyof PackageExtras>(key: K, v: PackageExtras[K]) => onChange({ ...value, [key]: v });
    const setFlight = (patch: Partial<PenerbanganInfo>) => set('penerbangan', { ...value.penerbangan, ...patch });

    const updateHotel = (index: number, patch: Partial<AkomodasiItem>) => {
        const next = [...value.akomodasi];
        next[index] = { ...next[index], ...patch };
        set('akomodasi', next);
    };

    return (
        <div className="flex flex-col gap-4">
            {/* Penerbangan */}
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/30 p-4">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                    <Plane className="size-3.5" /> Penerbangan
                </h4>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input value={value.penerbangan.maskapai ?? ''} onChange={(e) => setFlight({ maskapai: e.target.value })} className={inputClass} placeholder="Maskapai, mis. Saudia Airlines" aria-label="Maskapai" />
                    <select value={value.penerbangan.jenis ?? JENIS_PENERBANGAN[0]} onChange={(e) => setFlight({ jenis: e.target.value })} className={inputClass} aria-label="Jenis penerbangan">
                        {JENIS_PENERBANGAN.map((j) => <option key={j} value={j}>{j}</option>)}
                    </select>
                    <input value={value.penerbangan.rute ?? ''} onChange={(e) => setFlight({ rute: e.target.value })} className={inputClass} placeholder="Rute, mis. Jakarta (CGK) – Madinah (MED)" aria-label="Rute" />
                    <input value={value.penerbangan.keterangan ?? ''} onChange={(e) => setFlight({ keterangan: e.target.value })} className={inputClass} placeholder="Keterangan, mis. Bagasi 23 kg" aria-label="Keterangan penerbangan" />
                </div>
            </div>

            {/* Include / Exclude */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <ItemList
                    title="Harga Termasuk (Include)"
                    hint="Yang jamaah dapatkan dari paket ini. Tekan Enter untuk baris baru."
                    items={value.fasilitas_include}
                    onChange={(items) => set('fasilitas_include', items)}
                    tone="include"
                    suggestions={INCLUDE_SUGGESTIONS}
                />
                <ItemList
                    title="Harga Tidak Termasuk (Exclude)"
                    hint="Yang tidak didapat / ditanggung sendiri oleh jamaah."
                    items={value.fasilitas_exclude}
                    onChange={(items) => set('fasilitas_exclude', items)}
                    tone="exclude"
                    suggestions={EXCLUDE_SUGGESTIONS}
                />
            </div>

            {/* Akomodasi Hotel */}
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/30 p-4">
                <div className="flex items-center justify-between">
                    <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                        <BedDouble className="size-3.5" /> Akomodasi Hotel
                    </h4>
                    <button
                        type="button"
                        onClick={() => set('akomodasi', [...value.akomodasi, { kota: value.akomodasi.length === 0 ? 'Madinah' : 'Makkah', nama_hotel: '', bintang: 5, malam: 4 }])}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                        <Plus className="size-3.5" /> Tambah Hotel
                    </button>
                </div>

                {value.akomodasi.length === 0 && (
                    <p className="text-xs text-muted-foreground">Belum ada hotel. Tambahkan hotel untuk Madinah, Makkah, Turki, atau Mesir.</p>
                )}

                {value.akomodasi.map((hotel, i) => (
                    <div key={i} className="grid grid-cols-12 items-center gap-2">
                        <select value={hotel.kota} onChange={(e) => updateHotel(i, { kota: e.target.value })} className={`${inputClass} col-span-6 sm:col-span-3`} aria-label="Kota">
                            {AKOMODASI_KOTA.map((k) => <option key={k} value={k}>{k}</option>)}
                        </select>
                        <select value={hotel.bintang ?? 5} onChange={(e) => updateHotel(i, { bintang: Number(e.target.value) })} className={`${inputClass} col-span-3 sm:col-span-2`} aria-label="Bintang">
                            {[3, 4, 5].map((b) => <option key={b} value={b}>{b}★</option>)}
                        </select>
                        <input
                            type="number"
                            min={1}
                            value={hotel.malam ?? ''}
                            onChange={(e) => updateHotel(i, { malam: e.target.value ? Number(e.target.value) : null })}
                            className={`${inputClass} col-span-3 sm:col-span-2`}
                            placeholder="Malam"
                            aria-label="Jumlah malam"
                        />
                        <input value={hotel.nama_hotel} onChange={(e) => updateHotel(i, { nama_hotel: e.target.value })} className={`${inputClass} col-span-10 sm:col-span-4`} placeholder="Nama hotel" />
                        <button type="button" onClick={() => set('akomodasi', value.akomodasi.filter((_, idx) => idx !== i))} className="col-span-2 flex justify-center text-rose-500 hover:text-rose-700 sm:col-span-1" aria-label="Hapus hotel">
                            <Trash2 className="size-4" />
                        </button>
                    </div>
                ))}
            </div>

            {/* Sold out */}
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border p-3 hover:bg-muted/40">
                <input type="checkbox" checked={value.is_sold_out} onChange={(e) => set('is_sold_out', e.target.checked)} className="mt-0.5 rounded border-border text-primary focus:ring-primary" />
                <span>
                    <span className="block text-xs font-semibold text-foreground">Tandai paket sudah terjual habis (Sold)</span>
                    <span className="block text-[11px] text-muted-foreground">Label SOLD juga muncul otomatis di website saat seluruh kursi terisi.</span>
                </span>
            </label>
        </div>
    );
}
