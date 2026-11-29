<?php

namespace Database\Factories;

use App\Models\Berita;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Berita>
 */
class BeritaFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = fake()->sentence(5);

        return [
            'tenant_id' => fn () => Tenant::create(['nama_travel' => fake()->company(), 'domain_atau_subdomain' => fake()->unique()->slug(2)])->id,
            'judul' => $title,
            'slug' => Str::slug($title).'-'.fake()->unique()->numberBetween(1, 99999),
            'ringkasan' => fake()->sentence(15),
            'isi' => fake()->paragraphs(3, true),
            'tanggal' => now()->toDateString(),
            'is_published' => true,
            'komentar_aktif' => true,
        ];
    }

    public function draft(): static
    {
        return $this->state(['is_published' => false]);
    }
}
