import React from 'react';
import qrcode from 'qrcode-generator';
import { Download, MessageCircle, ScanSearch } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import CuteQrCode from '@/Components/CuteQrCode';

interface StatusCardProps {
    url: string;
    name?: string;
    code: string;
    phone?: string;
    travelName: string;
    /** `admin`: kartu dibuka petugas untuk dikirim/dicetak bagi jamaah. */
    audience?: 'self' | 'admin';
}

function toWaNumber(phone?: string): string {
    return (phone ?? '').replace(/\D/g, '').replace(/^0/, '62');
}

/** Gambar kartu (nama, kode, QR) ke canvas lalu unduh sebagai PNG agar bisa disimpan di galeri HP atau dicetak. */
function downloadCard({ url, name, code, travelName }: StatusCardProps) {
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    const count = qr.getModuleCount();

    const width = 720;
    const height = 1000;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        return;
    }
    const primary = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
    const brand = primary ? `hsl(${primary})` : '#14532d';

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = brand;
    ctx.fillRect(0, 0, width, 150);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px Figtree, sans-serif';
    ctx.fillText(travelName, width / 2, 70);
    ctx.font = '28px Figtree, sans-serif';
    ctx.fillText('Kartu Cek Status Jamaah', width / 2, 115);

    const qrSize = 480;
    const cell = qrSize / count;
    const left = (width - qrSize) / 2;
    const top = 200;
    ctx.fillStyle = '#000000';
    for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
            if (qr.isDark(r, c)) {
                ctx.fillRect(left + c * cell, top + r * cell, Math.ceil(cell), Math.ceil(cell));
            }
        }
    }

    ctx.fillStyle = '#111111';
    ctx.font = 'bold 40px Figtree, sans-serif';
    ctx.fillText(name ?? '', width / 2, 760);
    ctx.font = 'bold 36px monospace';
    ctx.fillStyle = brand;
    ctx.fillText(code, width / 2, 820);
    ctx.fillStyle = '#555555';
    ctx.font = '28px Figtree, sans-serif';
    ctx.fillText('Arahkan kamera HP ke kode QR di atas', width / 2, 900);
    ctx.fillText('untuk melihat status pendaftaran.', width / 2, 940);

    const link = document.createElement('a');
    link.download = `kartu-status-${code}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
}

/**
 * Kartu cek status untuk jamaah: QR berisi link status pribadi (tanpa perlu mengetik kode/PIN),
 * dengan tombol kirim ke WhatsApp sendiri dan simpan sebagai gambar.
 */
export default function StatusCard(props: StatusCardProps) {
    const { url, name, code, phone, travelName, audience = 'self' } = props;
    const isAdmin = audience === 'admin';
    const waNumber = toWaNumber(phone);
    const waText = encodeURIComponent(
        `Assalamu'alaikum, berikut link cek status pendaftaran umrah ${travelName} atas nama ${name} (${code}):\n${url}\n\nSimpan pesan ini. Cukup klik link di atas untuk melihat status kapan saja.`,
    );

    return (
        <div className="flex w-full flex-col items-center gap-4 rounded-2xl border-2 border-primary/30 bg-primary/5 p-5 text-center">
            <div>
                <p className="text-lg font-bold text-foreground">{isAdmin ? `Kartu Status — ${name}` : 'Kartu Cek Status Anda'}</p>
                <p className="mt-1 text-[15px] text-muted-foreground">
                    {isAdmin ? (
                        <>Kirim link ini ke WhatsApp jamaah, atau simpan gambarnya untuk dicetak. Jamaah cukup <strong>scan QR / klik link</strong> tanpa mengetik kode atau PIN.</>
                    ) : (
                        <>Simpan kartu ini. Untuk melihat perkembangan pendaftaran, cukup <strong>arahkan kamera HP ke kode QR</strong> ini — tidak perlu mengetik apa pun.</>
                    )}
                </p>
            </div>
            <div className="rounded-2xl bg-white p-3 shadow-sm">
                <CuteQrCode value={url} size={180} />
            </div>
            <div className="grid w-full gap-2">
                {waNumber && (
                    <Button size="lg" className="h-12 w-full bg-[#16a34a] text-base text-white hover:bg-[#15803d]" nativeButton={false} render={<a href={`https://wa.me/${waNumber}?text=${waText}`} target="_blank" rel="noopener noreferrer" />}>
                        <MessageCircle /> {isAdmin ? 'Kirim Link ke WhatsApp Jamaah' : 'Kirim Link ke WhatsApp Saya'}
                    </Button>
                )}
                <Button variant="outline" size="lg" className="h-12 w-full text-base" onClick={() => downloadCard(props)}>
                    <Download /> {isAdmin ? 'Unduh Kartu untuk Dicetak' : 'Simpan Kartu ke Galeri'}
                </Button>
                <Button variant="secondary" size="lg" className="h-12 w-full text-base" nativeButton={false} render={<a href={url} target={isAdmin ? '_blank' : undefined} rel="noopener noreferrer" />}>
                    <ScanSearch /> {isAdmin ? 'Buka Halaman Status' : 'Lihat Status Sekarang'}
                </Button>
            </div>
        </div>
    );
}
