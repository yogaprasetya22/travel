<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Hapus angka statistik dan nomor izin contoh yang ikut tersimpan dari nilai default CMS lama.
 * Nilai itu bukan data asli tenant, sehingga tidak boleh tampil sebagai klaim di website publik.
 * Hanya nilai yang sama persis dengan teks contoh yang dihapus; isian asli tenant tidak disentuh.
 */
return new class extends Migration
{
    /**
     * @var array<string, array<string, string>>
     */
    private const PLACEHOLDERS = [
        'stats' => [
            'jamaah_count' => '5.000+',
            'satisfaction_rate' => '99.8%',
            'on_time_rate' => '100%',
            'experience_years' => '10+ Thn',
        ],
        'legalitas' => [
            'nomor_ppiu' => 'Izin PPIU No. 912/2021',
            'akreditasi' => 'Akreditasi A Kemenag',
        ],
    ];

    public function up(): void
    {
        DB::table('tenants')->whereNotNull('landing_config')->orderBy('id')->each(function (object $tenant): void {
            $config = json_decode($tenant->landing_config, true);

            if (! is_array($config)) {
                return;
            }

            $changed = false;
            foreach (self::PLACEHOLDERS as $section => $fields) {
                foreach ($fields as $key => $placeholder) {
                    if (($config[$section][$key] ?? null) === $placeholder) {
                        $config[$section][$key] = '';
                        $changed = true;
                    }
                }
            }

            if ($changed) {
                DB::table('tenants')->where('id', $tenant->id)->update(['landing_config' => json_encode($config)]);
            }
        });
    }

    public function down(): void
    {
        // Nilai contoh sengaja tidak dikembalikan.
    }
};
