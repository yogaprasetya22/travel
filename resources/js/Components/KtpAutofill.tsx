import React, { useRef, useState } from 'react';
import { Camera, CheckCircle2, Loader2, ScanLine, TriangleAlert } from 'lucide-react';
import { Button } from '@/Components/ui/button';

export interface KtpFields {
    nik?: string;
    nama_lengkap?: string;
    tempat_lahir?: string;
    tanggal_lahir?: string;
    jenis_kelamin?: string;
    golongan_darah?: string;
    status_pernikahan?: string;
}

const LABELS: Record<keyof KtpFields, string> = {
    nik: 'NIK',
    nama_lengkap: 'Nama',
    tempat_lahir: 'Tempat lahir',
    tanggal_lahir: 'Tanggal lahir',
    jenis_kelamin: 'Jenis kelamin',
    golongan_darah: 'Golongan darah',
    status_pernikahan: 'Status pernikahan',
};

function xsrfToken(): string {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

/**
 * Foto KTP → isi form otomatis. Foto yang sama juga dipakai sebagai lampiran KTP (onFile),
 * jadi jamaah tidak perlu mengunggah dua kali.
 */
export default function KtpAutofill({ scanUrl, onFile, onFields, compact = false }: { scanUrl: string; onFile?: (file: File) => void; onFields: (fields: KtpFields) => void; compact?: boolean }) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [status, setStatus] = useState<'idle' | 'reading' | 'done' | 'error'>('idle');
    const [filled, setFilled] = useState<string[]>([]);
    const [warnings, setWarnings] = useState<string[]>([]);

    const scan = async (file: File) => {
        onFile?.(file);
        if (!file.type.startsWith('image/')) {
            setStatus('error');
            setWarnings(['File PDF sudah dilampirkan, tetapi tidak bisa dibaca otomatis. Silakan isi data secara manual.']);
            return;
        }
        setStatus('reading');
        setWarnings([]);
        try {
            const body = new FormData();
            body.append('file', file);
            const response = await fetch(scanUrl, {
                method: 'POST',
                body,
                credentials: 'same-origin',
                headers: { Accept: 'application/json', 'X-XSRF-TOKEN': xsrfToken(), 'X-Requested-With': 'XMLHttpRequest' },
            });
            const json = (await response.json().catch(() => ({}))) as { fields?: KtpFields; warnings?: string[]; message?: string; errors?: Record<string, string[]> };
            if (!response.ok) {
                setStatus('error');
                setWarnings([json.errors?.file?.[0] ?? json.message ?? 'KTP belum bisa dibaca otomatis. Silakan isi data secara manual.']);
                return;
            }
            const fields = json.fields ?? {};
            onFields(fields);
            setFilled(Object.keys(fields).map((key) => LABELS[key as keyof KtpFields]).filter(Boolean));
            setWarnings(json.warnings ?? []);
            setStatus(Object.keys(fields).length ? 'done' : 'error');
        } catch {
            setStatus('error');
            setWarnings(['Koneksi terputus. Silakan coba lagi atau isi data secara manual.']);
        }
    };

    return (
        <div className="rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 p-4">
            <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><ScanLine className="size-5" /></span>
                <div className="min-w-0">
                    <p className={`${compact ? 'text-sm' : 'text-base'} font-bold text-foreground`}>{compact ? 'Isi otomatis dari foto KTP' : 'Malas mengetik? Foto KTP saja'}</p>
                    <p className={`${compact ? 'text-xs' : 'text-sm'} text-muted-foreground`}>
                        Nama, NIK, tempat & tanggal lahir akan terisi otomatis.{onFile ? ' Foto ini sekaligus jadi lampiran KTP.' : ' Foto hanya dibaca, tidak disimpan.'}
                    </p>
                </div>
            </div>

            <Button type="button" size="lg" className={`mt-3 w-full ${compact ? 'h-10 text-sm' : 'h-12 text-base'}`} disabled={status === 'reading'} onClick={() => inputRef.current?.click()}>
                {status === 'reading' ? <><Loader2 className="animate-spin" /> Sedang membaca KTP…</> : <><Camera /> {status === 'idle' ? 'Foto / Pilih Gambar KTP' : 'Foto Ulang KTP'}</>}
            </Button>
            <input
                ref={inputRef}
                type="file"
                accept={onFile ? 'image/jpeg,image/png,image/webp,.pdf' : 'image/jpeg,image/png,image/webp'}
                capture="environment"
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && (onFile || file.type.startsWith('image/'))) {
                        void scan(file);
                    }
                    e.target.value = '';
                }}
            />

            {status === 'done' && (
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-background p-3 text-sm text-foreground">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span><strong>Terisi otomatis:</strong> {filled.join(', ')}. Mohon <strong>periksa kembali</strong> sebelum mengirim, karena hasil baca bisa keliru.</span>
                </p>
            )}
            {warnings.map((warning) => (
                <p key={warning} className="mt-2 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                    <TriangleAlert className="mt-0.5 size-4 shrink-0" /> {warning}
                </p>
            ))}
        </div>
    );
}
