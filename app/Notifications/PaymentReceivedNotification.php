<?php

namespace App\Notifications;

use App\Models\Pembayaran;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;

/**
 * Dikirim ke Admin setiap ada bukti pembayaran baru masuk dari jamaah (DP / cicilan / pelunasan).
 */
class PaymentReceivedNotification extends Notification implements ShouldBroadcastNow
{
    use Queueable;

    public function __construct(public Pembayaran $pembayaran) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', 'broadcast'];
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $jamaah = $this->pembayaran->jamaah;
        $nominal = 'Rp '.number_format((float) $this->pembayaran->nominal, 0, ',', '.');

        return [
            'type' => 'payment_received',
            'title' => 'Pembayaran Masuk',
            'message' => "Pembayaran {$this->pembayaran->tipe_pembayaran} {$nominal} dari {$jamaah?->nama_lengkap} menunggu verifikasi.",
            'pembayaran_id' => $this->pembayaran->id,
            'nomor_invoice' => $this->pembayaran->nomor_invoice,
            'jamaah_id' => $this->pembayaran->jamaah_id,
            'nominal' => (float) $this->pembayaran->nominal,
            'tenant_id' => $this->pembayaran->tenant_id,
            'created_at' => now()->toISOString(),
        ];
    }

    public function toBroadcast(object $notifiable): BroadcastMessage
    {
        return new BroadcastMessage($this->toArray($notifiable));
    }
}
