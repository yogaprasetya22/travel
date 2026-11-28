import React from 'react';
import InputLabel from '@/Components/InputLabel';
import { BedDouble, CheckCircle2, Plus, Trash2, XCircle } from 'lucide-react';

export const AKOMODASI_KOTA = ['Madinah', 'Makkah', 'Turki', 'Mesir'] as const;

export interface AkomodasiItem {
    kota: string;
    nama_hotel: string;
    bintang?: number | null;
    malam?: number | null;
}

export interface PackageExtras {
    fasilitas_include: string[];
    fasilitas_exclude: string[];
    akomodasi: AkomodasiItem[];
    is_sold_out: boolean;
}

export const EMPTY_PACKAGE_EXTRAS: PackageExtras = {
    fasilitas_include: [],
    fasilitas_exclude: [],
    akomodasi: [],
    is_sold_out: false,
};

/** Tambahkan field tambahan paket ke FormData yang dikirim ke server. */
export function appendPackageExtras(formData: FormData, extras: PackageExtras): void {
    const clean = (list: string[]) => list.map((s) => s.trim()).filter(Boolean);
    formData.append('fasilitas_include', JSON.stringify(clean(extras.fasilitas_include)));
    formData.append('fasilitas_exclude', JSON.stringify(clean(extras.fasilitas_exclude)));
    formData.append('akomodasi', JSON.stringify(extras.akomodasi.filter((a) => a.nama_hotel.trim())));
    formData.append('is_sold_out', extras.is_sold_out ? '1' : '0');
}

const inputClass =
    'block w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30';

interface Props {
    value: PackageExtras;
    onChange: (value: PackageExtras) => void;
}

export default function PackageExtrasFields({ value, onChange }: Props) {
    const set = <K extends keyof PackageExtras>(key: K, v: PackageExtras[K]) => onChange({ ...value, [key]: v });

    const updateHotel = (index: number, patch: Partial<AkomodasiItem>) => {
        const next = [...value.akomodasi];
        next[index] = { ...next[index], ...patch };
        set('akomodasi', next);
    };

    return (
        <div className="flex flex-col gap-4">
            {/* Include / Exclude */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl border border-emerald-200 bg-emerald-50/50">
                    <InputLabel value="Harga Termasuk (Include)" />
                    <p className="text-[11px] text-muted-foreground mb-1.5 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Satu fasilitas per baris
                    </p>
                    <textarea
                        rows={5}
                        value={value.fasilitas_include.join('\n')}
                        onChange={(e) => set('fasilitas_include', e.target.value.split('\n'))}
                        className={inputClass}
                        placeholder={'Tiket pesawat PP\nVisa umrah\nHotel & makan 3x sehari\nMuthawif berpengalaman'}
                    />
                </div>
                <div className="p-3 rounded-2xl border border-rose-200 bg-rose-50/50">
                    <InputLabel value="Harga Tidak Termasuk (Exclude)" />
                    <p className="text-[11px] text-muted-foreground mb-1.5 flex items-center gap-1">
                        <XCircle className="w-3 h-3 text-rose-600" /> Satu item per baris
                    </p>
                    <textarea
                        rows={5}
                        value={value.fasilitas_exclude.join('\n')}
                        onChange={(e) => set('fasilitas_exclude', e.target.value.split('\n'))}
                        className={inputClass}
                        placeholder={'Pembuatan paspor\nVaksin meningitis\nKelebihan bagasi\nPengeluaran pribadi'}
                    />
                </div>
            </div>

            {/* Akomodasi Hotel */}
            <div className="p-4 rounded-2xl border border-border bg-muted/30 flex flex-col gap-3">
                <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                        <BedDouble className="w-3.5 h-3.5" /> Akomodasi Hotel
                    </h4>
                    <button
                        type="button"
                        onClick={() =>
                            set('akomodasi', [...value.akomodasi, { kota: 'Makkah', nama_hotel: '', bintang: 5, malam: 4 }])
                        }
                        className="text-xs font-semibold text-primary inline-flex items-center gap-1 hover:underline"
                    >
                        <Plus className="w-3.5 h-3.5" /> Tambah Hotel
                    </button>
                </div>

                {value.akomodasi.length === 0 && (
                    <p className="text-xs text-muted-foreground">Belum ada hotel. Tambahkan hotel untuk Madinah, Makkah, Turki, atau Mesir.</p>
                )}

                {value.akomodasi.map((hotel, i) => (
                    <div key={i} className="grid grid-cols-12 gap-2 items-center">
                        <select
                            value={hotel.kota}
                            onChange={(e) => updateHotel(i, { kota: e.target.value })}
                            className={`${inputClass} col-span-3`}
                            aria-label="Kota"
                        >
                            {AKOMODASI_KOTA.map((k) => (
                                <option key={k} value={k}>{k}</option>
                            ))}
                        </select>
                        <input
                            value={hotel.nama_hotel}
                            onChange={(e) => updateHotel(i, { nama_hotel: e.target.value })}
                            className={`${inputClass} col-span-5`}
                            placeholder="Nama hotel"
                        />
                        <select
                            value={hotel.bintang ?? 5}
                            onChange={(e) => updateHotel(i, { bintang: Number(e.target.value) })}
                            className={`${inputClass} col-span-2`}
                            aria-label="Bintang"
                        >
                            {[3, 4, 5].map((b) => (
                                <option key={b} value={b}>{b}★</option>
                            ))}
                        </select>
                        <input
                            type="number"
                            min={1}
                            value={hotel.malam ?? ''}
                            onChange={(e) => updateHotel(i, { malam: e.target.value ? Number(e.target.value) : null })}
                            className={`${inputClass} col-span-1 px-1.5`}
                            placeholder="Mlm"
                            aria-label="Jumlah malam"
                        />
                        <button
                            type="button"
                            onClick={() => set('akomodasi', value.akomodasi.filter((_, idx) => idx !== i))}
                            className="col-span-1 text-rose-500 hover:text-rose-700 flex justify-center"
                            aria-label="Hapus hotel"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>

            {/* Sold out */}
            <label className="flex items-start gap-3 p-3 rounded-2xl border border-border cursor-pointer hover:bg-muted/40">
                <input
                    type="checkbox"
                    checked={value.is_sold_out}
                    onChange={(e) => set('is_sold_out', e.target.checked)}
                    className="mt-0.5 rounded border-border text-primary focus:ring-primary"
                />
                <span>
                    <span className="block text-xs font-semibold text-foreground">Tandai paket sudah terjual habis (Sold)</span>
                    <span className="block text-[11px] text-muted-foreground">
                        Label SOLD juga muncul otomatis di website saat seluruh kursi terisi.
                    </span>
                </span>
            </label>
        </div>
    );
}
