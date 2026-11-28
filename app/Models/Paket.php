<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

/**
 * @property int $id
 * @property int $tenant_id
 * @property string $nama_paket
 * @property float $harga
 * @property float $komisi_flat
 * @property float $komisi_persentase
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Tenant $tenant
 */
class Paket extends Model
{
    use BelongsToTenant, HasFactory;

    protected $table = 'paket';

    protected $fillable = [
        'tenant_id',
        'nama_paket',
        'harga',
        'kuota',
        'deskripsi',
        'brosur_image',
        'itinerary',
        'fasilitas',
        'fasilitas_include',
        'fasilitas_exclude',
        'akomodasi',
        'penerbangan',
        'komisi_flat',
        'komisi_persentase',
        'periode_mulai',
        'periode_selesai',
        'is_active',
        'is_sold_out',
    ];

    protected $casts = [
        'harga' => 'float',
        'kuota' => 'integer',
        'itinerary' => 'array',
        'fasilitas' => 'array',
        'fasilitas_include' => 'array',
        'fasilitas_exclude' => 'array',
        'akomodasi' => 'array',
        'penerbangan' => 'array',
        'is_sold_out' => 'boolean',
        'komisi_flat' => 'float',
        'komisi_persentase' => 'float',
        'is_active' => 'boolean',
    ];

    protected $appends = ['available_seats', 'booked_seats', 'brosur_url', 'is_sold'];

    /**
     * Kursi yang sudah terisi, yaitu jamaah dengan pembayaran terverifikasi (dibatasi kuota).
     */
    public function getBookedSeatsAttribute(): int
    {
        return ($this->kuota ?? 45) - $this->available_seats;
    }

    /**
     * Paket dianggap terjual habis bila ditandai manual oleh admin atau kursi sudah penuh.
     */
    public function getIsSoldAttribute(): bool
    {
        return (bool) $this->is_sold_out || $this->available_seats === 0;
    }

    /**
     * Jumlah jamaah berpembayaran terverifikasi; disimpan per instance agar sisa kursi,
     * kursi terisi, dan status sold hanya memicu satu query.
     */
    private ?int $verifiedJamaahCount = null;

    private function verifiedJamaahCount(): int
    {
        return $this->verifiedJamaahCount ??= $this->jamaah()
            ->whereHas('pembayaran', fn ($q) => $q->where('status_verifikasi', 'Verified'))
            ->count();
    }

    /**
     * Muat ulang model sekaligus membuang hitungan kursi yang tersimpan.
     */
    public function refresh(): static
    {
        $this->verifiedJamaahCount = null;

        return parent::refresh();
    }

    public function getAvailableSeatsAttribute(): int
    {
        return max(0, ($this->kuota ?? 45) - $this->verifiedJamaahCount());
    }

    public function getBrosurUrlAttribute(): ?string
    {
        if (! $this->brosur_image) {
            return null;
        }

        if (str_starts_with($this->brosur_image, 'http')) {
            return $this->brosur_image;
        }

        return Storage::url($this->brosur_image);
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function inventaris(): BelongsToMany
    {
        return $this->belongsToMany(Inventaris::class, 'paket_inventaris')
            ->withPivot('qty')
            ->withTimestamps();
    }

    public function overrideKomisi(): HasMany
    {
        return $this->hasMany(OverrideKomisiAgen::class);
    }

    public function jamaah(): HasMany
    {
        return $this->hasMany(Jamaah::class);
    }
}
