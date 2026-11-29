<?php

namespace App\Models;

use Database\Factories\BeritaFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Berita extends Model
{
    /** @use HasFactory<BeritaFactory> */
    use HasFactory;

    protected $table = 'berita';

    protected $fillable = ['tenant_id', 'judul', 'slug', 'ringkasan', 'isi', 'gambar', 'tanggal', 'is_published', 'komentar_aktif'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tanggal' => 'date:Y-m-d',
            'is_published' => 'boolean',
            'komentar_aktif' => 'boolean',
        ];
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function komentar(): HasMany
    {
        return $this->hasMany(BeritaKomentar::class);
    }

    public function likes(): HasMany
    {
        return $this->hasMany(BeritaLike::class);
    }

    /**
     * Slug unik per tenant dari judul; berita yang sedang diedit tidak dihitung bentrok dengan dirinya sendiri.
     */
    public static function uniqueSlug(int $tenantId, string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'berita';
        $slug = $base;
        $counter = 2;

        while (static::where('tenant_id', $tenantId)->where('slug', $slug)->when($ignoreId, fn ($q) => $q->whereKeyNot($ignoreId))->exists()) {
            $slug = $base.'-'.$counter++;
        }

        return $slug;
    }
}
