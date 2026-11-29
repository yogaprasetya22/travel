<?php

namespace Tests\Feature;

use App\Http\Controllers\NewsController;
use App\Models\Berita;
use App\Models\BeritaKomentar;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class NewsInteractionTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $tenant;

    private Berita $berita;

    protected function setUp(): void
    {
        parent::setUp();

        $this->tenant = Tenant::create(['nama_travel' => 'Setia Travel', 'domain_atau_subdomain' => 'setia']);
        $this->berita = Berita::factory()->create(['tenant_id' => $this->tenant->id, 'slug' => 'manasik-akbar']);
    }

    public function test_one_device_gives_one_like_and_second_tap_removes_it(): void
    {
        $device = str_repeat('a', 40);

        $this->withCookie(NewsController::DEVICE_COOKIE, $device)->post(route('public.news.like', 'manasik-akbar'))->assertRedirect();
        $this->assertSame(1, $this->berita->likes()->count());

        $this->withCookie(NewsController::DEVICE_COOKIE, str_repeat('b', 40))->post(route('public.news.like', 'manasik-akbar'));
        $this->assertSame(2, $this->berita->likes()->count());

        $this->withCookie(NewsController::DEVICE_COOKIE, $device)->post(route('public.news.like', 'manasik-akbar'));
        $this->assertSame(1, $this->berita->likes()->count());
        $this->assertFalse($this->berita->likes()->where('device_id', $device)->exists());
    }

    public function test_like_without_cookie_issues_a_device_cookie(): void
    {
        $this->post(route('public.news.like', 'manasik-akbar'))->assertCookie(NewsController::DEVICE_COOKIE);
        $this->assertSame(1, $this->berita->likes()->count());
    }

    public function test_visitor_comments_and_sees_admin_reply_but_not_hidden_comments(): void
    {
        $this->post(route('public.news.comment', 'manasik-akbar'), ['nama' => 'Ibu Siti', 'isi' => 'Kapan manasik berikutnya?'])
            ->assertSessionHasNoErrors();
        $comment = BeritaKomentar::firstOrFail();

        $owner = User::create(['tenant_id' => $this->tenant->id, 'name' => 'Owner', 'email' => 'owner@setia.test', 'password' => bcrypt('password'), 'role' => 'owner_travel']);
        $this->actingAs($owner)->put(route('settings.news.comment.reply', $comment), ['balasan' => 'Insya Allah Ahad depan.'])->assertSessionHasNoErrors();

        BeritaKomentar::create(['berita_id' => $this->berita->id, 'nama' => 'Spam', 'isi' => 'promo', 'is_hidden' => true]);

        $this->get(route('public.news.show', 'manasik-akbar'))->assertInertia(fn ($page) => $page
            ->component('Public/Site/BeritaDetail')
            ->has('komentar', 1)
            ->where('komentar.0.balasan', 'Insya Allah Ahad depan.')
            ->missing('komentar.0.device_id')
        );
    }

    public function test_bot_honeypot_and_closed_comments_are_rejected(): void
    {
        $this->post(route('public.news.comment', 'manasik-akbar'), ['nama' => 'Bot', 'isi' => 'spam', 'website' => 'http://spam'])
            ->assertSessionHasErrors('website');

        $this->berita->update(['komentar_aktif' => false]);
        $this->post(route('public.news.comment', 'manasik-akbar'), ['nama' => 'A', 'isi' => 'halo'])->assertForbidden();
        $this->assertSame(0, BeritaKomentar::count());
    }

    public function test_draft_news_is_not_public_and_other_tenant_cannot_manage_it(): void
    {
        $draft = Berita::factory()->draft()->create(['tenant_id' => $this->tenant->id, 'slug' => 'draf']);
        $this->get(route('public.news.show', 'draf'))->assertNotFound();

        $other = Tenant::create(['nama_travel' => 'Lain', 'domain_atau_subdomain' => 'lain']);
        $otherOwner = User::create(['tenant_id' => $other->id, 'name' => 'X', 'email' => 'x@lain.test', 'password' => bcrypt('password'), 'role' => 'owner_travel']);
        $this->actingAs($otherOwner)->delete(route('settings.news.destroy', $draft))->assertNotFound();

    }

    public function test_agent_cannot_manage_news(): void
    {
        $agent = User::create(['tenant_id' => $this->tenant->id, 'name' => 'Agen', 'email' => 'agen@setia.test', 'password' => bcrypt('password'), 'role' => 'agen']);
        $this->actingAs($agent)->get(route('settings.news.index'))->assertForbidden();
    }

    public function test_owner_publishes_news_with_unique_slug(): void
    {
        $owner = User::create(['tenant_id' => $this->tenant->id, 'name' => 'Owner', 'email' => 'owner@setia.test', 'password' => bcrypt('password'), 'role' => 'owner_travel']);

        $this->actingAs($owner)->post(route('settings.news.store'), ['judul' => 'Manasik Akbar', 'isi' => 'Isi'])->assertSessionHasNoErrors();
        $this->actingAs($owner)->post(route('settings.news.store'), ['judul' => 'Manasik Akbar', 'isi' => 'Isi'])->assertSessionHasNoErrors();

        $this->assertSame(['manasik-akbar-2', 'manasik-akbar-3'], Berita::where('judul', 'Manasik Akbar')->orderBy('id')->pluck('slug')->all());
    }

    public function test_rich_content_keeps_formatting_but_strips_scripts(): void
    {
        $owner = User::create(['tenant_id' => $this->tenant->id, 'name' => 'Owner', 'email' => 'owner@setia.test', 'password' => bcrypt('password'), 'role' => 'owner_travel']);
        $html = '<h2>Jadwal</h2><p><strong>Ahad</strong> <a href="https://setia.test">info</a></p><script>alert(1)</script><img src="/storage/a.jpg" onerror="alert(1)"><a href="javascript:alert(1)">x</a>';

        $this->actingAs($owner)->post(route('settings.news.store'), ['judul' => 'Rich', 'isi' => $html])->assertSessionHasNoErrors();

        $isi = Berita::where('judul', 'Rich')->value('isi');
        $this->assertStringContainsString('<h2>Jadwal</h2>', $isi);
        $this->assertStringContainsString('<strong>Ahad</strong>', $isi);
        $this->assertStringContainsString('src="/storage/a.jpg"', $isi);
        $this->assertStringNotContainsString('script', $isi);
        $this->assertStringNotContainsString('onerror', $isi);
        $this->assertStringNotContainsString('javascript:', $isi);
    }

    public function test_owner_uploads_inline_image_for_editor(): void
    {
        Storage::fake('public');
        $owner = User::create(['tenant_id' => $this->tenant->id, 'name' => 'Owner', 'email' => 'owner@setia.test', 'password' => bcrypt('password'), 'role' => 'owner_travel']);

        $this->actingAs($owner)
            ->postJson(route('settings.news.image'), ['image' => UploadedFile::fake()->image('foto.jpg')])
            ->assertOk()
            ->assertJsonPath('url', fn (string $url) => str_contains($url, "tenants/{$this->tenant->id}/landing/news/content/"));
    }
}
