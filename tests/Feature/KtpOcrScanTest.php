<?php

namespace Tests\Feature;

use App\Models\Tenant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class KtpOcrScanTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Tenant::create(['nama_travel' => 'Setia Travel', 'domain_atau_subdomain' => 'setia']);
        config(['services.doc_ocr.url' => 'http://ocr.test', 'services.doc_ocr.key' => 'secret']);
    }

    public function test_ktp_photo_is_mapped_to_registration_fields(): void
    {
        Http::fake(['ocr.test/documents/analyze' => Http::response([
            'fields' => [
                'identity_number' => ['value' => '3171014501650001', 'confidence' => 0.98],
                'full_name' => ['value' => 'SITI AMINAH', 'confidence' => 0.95],
                'place_of_birth' => ['value' => 'JAKARTA', 'confidence' => 0.9],
                'date_of_birth' => ['value' => '1965-01-05', 'confidence' => 0.9],
                'gender' => ['value' => 'female', 'confidence' => 0.9],
                'marital_status' => ['value' => 'widowed', 'confidence' => 0.9],
            ],
            'problems' => ['nik_birth_mismatch'],
        ])]);

        $this->postJson(route('public.register.scan-ktp'), ['file' => UploadedFile::fake()->image('ktp.jpg')])
            ->assertOk()
            ->assertJsonPath('fields.nik', '3171014501650001')
            ->assertJsonPath('fields.nama_lengkap', 'SITI AMINAH')
            ->assertJsonPath('fields.tanggal_lahir', '1965-01-05')
            ->assertJsonPath('fields.jenis_kelamin', 'P')
            ->assertJsonPath('fields.status_pernikahan', 'Cerai Mati')
            ->assertJsonCount(1, 'warnings');

        Http::assertSent(fn ($request) => $request->hasHeader('X-SERVICE-KEY', 'secret') && str_contains($request->body(), 'name="type"'));
    }

    public function test_service_down_returns_friendly_message_and_pdf_is_rejected(): void
    {
        Http::fake(['ocr.test/*' => Http::response([], 500)]);

        $this->postJson(route('public.register.scan-ktp'), ['file' => UploadedFile::fake()->image('ktp.jpg')])
            ->assertStatus(503)
            ->assertJsonPath('message', 'KTP belum bisa dibaca otomatis. Silakan isi data secara manual.');

        $this->postJson(route('public.register.scan-ktp'), ['file' => UploadedFile::fake()->create('ktp.pdf', 100, 'application/pdf')])
            ->assertStatus(422);
    }
}
