<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BeritaKomentar extends Model
{
    protected $table = 'berita_komentar';

    protected $fillable = ['berita_id', 'nama', 'isi', 'balasan', 'dibalas_oleh', 'dibalas_at', 'is_hidden', 'device_id', 'ip_address'];

    protected $hidden = ['device_id', 'ip_address'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_hidden' => 'boolean',
            'dibalas_at' => 'datetime',
        ];
    }

    public function berita(): BelongsTo
    {
        return $this->belongsTo(Berita::class);
    }

    public function pembalas(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dibalas_oleh');
    }
}
