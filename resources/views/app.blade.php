<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">

        <title inertia>{{ config('app.name', 'Laravel') }}</title>

        @php
            // Meta pratinjau link (WhatsApp/Facebook tidak menjalankan JavaScript) untuk halaman publik tenant.
            $publicTenant = $page['props']['tenant'] ?? null;
            $isPublicPage = str_starts_with($page['component'], 'Public/') || $page['component'] === 'Welcome' || $page['component'] === 'Agent/Profile';
            if ($isPublicPage && is_array($publicTenant)) {
                $landing = $publicTenant['landing_config'] ?? [];
                $ogTitle = $publicTenant['nama_travel'].' — '.($landing['branding']['tagline'] ?? 'DISINI MUDAHNYA KE BAITULLAH');
                $ogDescription = \Illuminate\Support\Str::limit(strip_tags($landing['hero']['subtitle'] ?? $landing['about']['visi'] ?? 'Penyelenggara perjalanan ibadah umrah dan haji.'), 160);
                $ogImage = collect($landing['hero_slides'] ?? [])->pluck('gambar')->first(fn ($img) => $img && ! str_ends_with($img, '.svg'))
                    ?? ($landing['branding']['background_image'] ?? null)
                    ?? ($publicTenant['logo'] ?? null);
            }
        @endphp
        @if (! empty($ogTitle))
            <meta name="description" content="{{ $ogDescription }}">
            <meta property="og:type" content="website">
            <meta property="og:site_name" content="{{ $publicTenant['nama_travel'] }}">
            <meta property="og:title" content="{{ $ogTitle }}">
            <meta property="og:description" content="{{ $ogDescription }}">
            <meta property="og:url" content="{{ url()->current() }}">
            <meta property="og:locale" content="id_ID">
            @if ($ogImage)
                <meta property="og:image" content="{{ url($ogImage) }}">
                <meta name="twitter:card" content="summary_large_image">
            @endif
            <link rel="canonical" href="{{ url()->current() }}">
            <meta name="theme-color" content="#145c43">
        @endif

        @php
            $themeData = json_decode(file_get_contents(resource_path('js/lib/theme-colors.json')), true)['themes'] ?? [];
        @endphp

        <!-- Anti-Flicker Instant Theme Script (Zero-Latency Theme & CSS Vars Injection) -->
        <script>
            (function() {
                try {
                    var themes = @json($themeData);
                    // Halaman publik selalu memakai tema tenant (Islami); dashboard memakai pilihan pengguna.
                    var isPublic = @json($isPublicPage ?? false);
                    var pref = isPublic ? 'islami' : (localStorage.getItem('theme_preference_v2') || 'islami');
                    if (pref === 'system') {
                        pref = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'luxury' : 'islami';
                    } else if (pref === 'dark') {
                        pref = 'luxury';
                    } else if (pref === 'light') {
                        pref = 'islami';
                    }
                    var activeTheme = themes[pref] || themes['islami'];
                    if (activeTheme) {
                        var root = document.documentElement;
                        if (activeTheme.type === 'dark') {
                            root.classList.add('dark');
                            root.classList.remove('light');
                        } else {
                            root.classList.remove('dark');
                            root.classList.add('light');
                        }
                        if (activeTheme.variables) {
                            for (var key in activeTheme.variables) {
                                root.style.setProperty(key, activeTheme.variables[key]);
                            }
                        }
                    }
                } catch (e) {
                    document.documentElement.classList.add('light');
                }
            })();
        </script>

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600,700,800,900&display=swap" rel="stylesheet" />

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/Pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased bg-background text-foreground min-h-screen">
        @inertia
    </body>
</html>
