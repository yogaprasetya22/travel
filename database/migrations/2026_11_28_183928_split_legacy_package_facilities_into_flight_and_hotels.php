<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Paket lama menyimpan maskapai dan hotel sebagai butir di kolom `fasilitas`, misalnya
 * "Saudia / Lion Premium Direct" atau "Anjum Makkah ⭐5". Migrasi ini memindahkannya ke kolom
 * `penerbangan` dan `akomodasi`, sisanya ke `fasilitas_include`.
 *
 * Hanya paket yang ketiga kolom barunya masih kosong yang diubah; kolom `fasilitas` tidak disentuh.
 */
return new class extends Migration
{
    private const AIRLINE_PATTERN = '/\b(airlines?|airways|saudia|garuda|lion|turkish|qatar|emirates|etihad|oman air|batik|flynas|egyptair)\b/i';

    /**
     * Hotel yang namanya tidak memuat nama kota, beserta kotanya.
     *
     * @var array<string, string>
     */
    private const KNOWN_HOTEL_CITIES = [
        'fairmont clock tower' => 'Makkah',
        'pullman zamzam' => 'Makkah',
        'swissotel makkah' => 'Makkah',
        'hilton suites makkah' => 'Makkah',
    ];

    public function up(): void
    {
        DB::table('paket')
            ->whereNotNull('fasilitas')
            ->whereNull('penerbangan')
            ->whereNull('akomodasi')
            ->whereNull('fasilitas_include')
            ->orderBy('id')
            ->each(function (object $paket): void {
                $items = json_decode($paket->fasilitas, true);

                if (! is_array($items) || $items === []) {
                    return;
                }

                $flight = null;
                $hotels = [];
                $includes = [];

                foreach ($items as $item) {
                    $text = trim((string) $item);

                    if ($flight === null && preg_match(self::AIRLINE_PATTERN, $text)) {
                        $isDirect = (bool) preg_match('/\bdirect\b/i', $text);
                        $flight = [
                            'maskapai' => trim(preg_replace('/\s*\bdirect\b/i', '', $text)),
                            'rute' => '',
                            'jenis' => $isDirect ? 'Penerbangan langsung' : '',
                            'keterangan' => '',
                        ];

                        continue;
                    }

                    $hotel = $this->parseHotel($text);
                    if ($hotel !== null) {
                        $hotels[] = $hotel;

                        continue;
                    }

                    $includes[] = $text;
                }

                DB::table('paket')->where('id', $paket->id)->update([
                    'penerbangan' => $flight ? json_encode($flight) : null,
                    'akomodasi' => $hotels ? json_encode($hotels) : null,
                    'fasilitas_include' => json_encode($includes),
                ]);
            });
    }

    /**
     * Kenali butir hotel dari tanda bintang (⭐N) atau kata "Hotel", lalu tentukan kotanya.
     * Bila kota tidak bisa dipastikan, butir dibiarkan sebagai fasilitas biasa.
     *
     * @return array{kota: string, nama_hotel: string, bintang: int|null, malam: null}|null
     */
    private function parseHotel(string $text): ?array
    {
        $hasStars = (bool) preg_match('/⭐\s*(\d)/u', $text, $stars);

        if (! $hasStars && ! preg_match('/\bhotel\b/i', $text)) {
            return null;
        }

        $name = trim(preg_replace('/⭐\s*\d/u', '', $text));
        $lower = mb_strtolower($name);

        $city = match (true) {
            str_contains($lower, 'makkah') || str_contains($lower, 'mekkah') => 'Makkah',
            str_contains($lower, 'madinah') => 'Madinah',
            str_contains($lower, 'cappadocia') || str_contains($lower, 'istanbul') || str_contains($lower, 'turki') => 'Turki',
            str_contains($lower, 'kairo') || str_contains($lower, 'cairo') || str_contains($lower, 'mesir') => 'Mesir',
            default => collect(self::KNOWN_HOTEL_CITIES)->first(fn ($city, $hotel) => str_contains($lower, $hotel)),
        };

        if ($city === null) {
            return null;
        }

        return ['kota' => $city, 'nama_hotel' => $name, 'bintang' => $hasStars ? (int) $stars[1] : null, 'malam' => null];
    }

    public function down(): void
    {
        // Data asli tetap ada di kolom `fasilitas`; tidak ada yang perlu dikembalikan.
    }
};
