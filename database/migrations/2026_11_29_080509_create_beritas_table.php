<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/**
 * Berita pindah dari JSON `landing_config.news` ke tabel sendiri agar bisa punya halaman detail,
 * komentar, dan like. Berita lama di JSON ikut dipindahkan.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('berita', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->string('judul');
            $table->string('slug');
            $table->text('ringkasan')->nullable();
            $table->longText('isi')->nullable();
            $table->string('gambar')->nullable();
            $table->date('tanggal')->nullable();
            $table->boolean('is_published')->default(true);
            $table->boolean('komentar_aktif')->default(true);
            $table->timestamps();

            $table->unique(['tenant_id', 'slug']);
            $table->index(['tenant_id', 'is_published', 'tanggal']);
        });

        DB::table('tenants')->whereNotNull('landing_config')->orderBy('id')->each(function (object $tenant): void {
            $news = json_decode($tenant->landing_config, true)['news'] ?? [];

            foreach ($news as $index => $item) {
                $title = trim((string) ($item['judul'] ?? ''));
                if ($title === '') {
                    continue;
                }

                DB::table('berita')->insert([
                    'tenant_id' => $tenant->id,
                    'judul' => $title,
                    'slug' => Str::slug($title).'-'.($index + 1),
                    'ringkasan' => $item['ringkasan'] ?? null,
                    'isi' => $item['ringkasan'] ?? null,
                    'gambar' => $item['gambar'] ?? null,
                    'tanggal' => ($item['tanggal'] ?? null) ?: null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('berita');
    }
};
