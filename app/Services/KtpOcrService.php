<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

/**
 * Baca isi KTP lewat layanan OCR internal (doc_ocr, jaringan docker). Foto tidak disimpan di sini;
 * hasilnya hanya untuk mengisi form otomatis dan tetap harus diperiksa pengguna.
 */
class KtpOcrService
{
    /** Pesan ramah untuk kode masalah dari layanan OCR. */
    private const PROBLEMS = [
        'unreadable' => 'Foto KTP kurang jelas. Coba foto ulang dengan cahaya cukup, tidak miring, dan tidak buram.',
        'nik_unreadable' => 'NIK tidak terbaca. Mohon ketik NIK secara manual.',
        'nik_length' => 'NIK tidak terbaca lengkap 16 angka. Mohon periksa kembali.',
        'nik_birth_mismatch' => 'Tanggal lahir di NIK berbeda dengan yang tertulis. Mohon periksa kembali.',
        'nik_gender_mismatch' => 'Jenis kelamin di NIK berbeda dengan yang tertulis. Mohon periksa kembali.',
    ];

    private const MARITAL = [
        'single' => 'Belum Menikah',
        'married' => 'Menikah',
        'divorced' => 'Cerai Hidup',
        'widowed' => 'Cerai Mati',
    ];

    public function configured(): bool
    {
        return filled(config('services.doc_ocr.url')) && filled(config('services.doc_ocr.key'));
    }

    /**
     * @return array{fields: array<string, string>, warnings: list<string>}
     */
    public function read(UploadedFile $file): array
    {
        if (! $this->configured()) {
            throw new RuntimeException('Fitur baca KTP otomatis belum aktif. Silakan isi data secara manual.');
        }

        try {
            $response = Http::timeout((int) config('services.doc_ocr.timeout', 60))
                ->withHeaders(['X-SERVICE-KEY' => config('services.doc_ocr.key')])
                ->attach('file', $file->get(), 'ktp.'.strtolower($file->getClientOriginalExtension() ?: 'jpg'))
                ->post(rtrim((string) config('services.doc_ocr.url'), '/').'/documents/analyze', ['type' => 'ktp']);
        } catch (ConnectionException $e) {
            Log::warning('[ktp-ocr] tidak terhubung', ['error' => $e->getMessage()]);
            throw new RuntimeException('Layanan baca KTP sedang sibuk. Silakan isi data secara manual.');
        }

        if (! $response->successful()) {
            Log::warning('[ktp-ocr] gagal', ['status' => $response->status()]);
            throw new RuntimeException('KTP belum bisa dibaca otomatis. Silakan isi data secara manual.');
        }

        $raw = collect($response->json('fields', []))
            ->map(fn ($field) => is_array($field) ? ($field['value'] ?? null) : null)
            ->filter(fn ($value) => is_string($value) && trim($value) !== '');

        $fields = array_filter([
            'nik' => preg_replace('/\D/', '', (string) $raw->get('identity_number', '')) ?: null,
            'nama_lengkap' => $raw->get('full_name'),
            'tempat_lahir' => $raw->get('place_of_birth'),
            'tanggal_lahir' => $raw->get('date_of_birth'),
            'jenis_kelamin' => match ($raw->get('gender')) {
                'male' => 'L',
                'female' => 'P',
                default => null,
            },
            'golongan_darah' => in_array($raw->get('blood_type'), ['A', 'B', 'AB', 'O'], true) ? $raw->get('blood_type') : null,
            'status_pernikahan' => self::MARITAL[$raw->get('marital_status')] ?? null,
        ]);

        $warnings = collect($response->json('problems', []))
            ->map(fn ($code) => self::PROBLEMS[$code] ?? null)
            ->filter()
            ->unique()
            ->values()
            ->all();

        if ($fields === [] && $warnings === []) {
            $warnings[] = self::PROBLEMS['unreadable'];
        }

        return ['fields' => $fields, 'warnings' => $warnings];
    }
}
