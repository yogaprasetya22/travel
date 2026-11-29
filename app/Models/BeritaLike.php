<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BeritaLike extends Model
{
    protected $table = 'berita_like';

    protected $fillable = ['berita_id', 'device_id'];
}
