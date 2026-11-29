import React, { useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { PageProps } from '@/Types';
import PageLayout from '@/Components/Layouts/PageLayout';
import UpdateProfileInformationForm from '@/Pages/Profile/Partials/UpdateProfileInformationForm';
import UpdatePasswordForm from '@/Pages/Profile/Partials/UpdatePasswordForm';
import DeleteUserForm from '@/Pages/Profile/Partials/DeleteUserForm';
import {
    Palette,
    LayoutGrid,
    Check,
    ChevronRight,
    Shield,
    Moon,
    Sun,
    Monitor,
    Sparkles,
} from 'lucide-react';

import { useTheme } from '@/Components/ThemeProvider';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/Components/ui/tabs';

interface SettingsMenu {
    title: string;
    url: string;
    children?: SettingsMenu[];
}

interface AppSettingsProps extends PageProps {
    mustVerifyEmail: boolean;
    status?: string;
    tenant?: {
        nama_travel: string;
        domain_atau_subdomain: string;
    } | null;
}

export default function AppSettings({
    mustVerifyEmail,
    status,
    tenant,
}: AppSettingsProps) {
    const { menus } = usePage<PageProps & { menus?: SettingsMenu[] }>().props;
    const { theme, setTheme, themes } = useTheme();
    
    // Tab State: 'appearance' | 'notifications' | 'security' | 'regional'
    const [activeTab, setActiveTab] = useState<string>('appearance');
    const [themeFilter, setThemeFilter] = useState<'all' | 'light' | 'dark'>('all');

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const tab = urlParams.get('tab');
        if (tab && ['appearance', 'security', 'others'].includes(tab)) {
            setActiveTab(tab);
        }
    }, []);

    const handleTabChange = (val: string | number | null) => {
        if (!val || typeof val !== 'string') return;
        setActiveTab(val);
        if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            url.searchParams.set('tab', val);
            window.history.replaceState(null, '', url.toString());
        }
    };

    const handleThemeChange = (newTheme: string) => {
        setTheme(newTheme);
    };

    const themeList = Object.values(themes || {});
    const filteredThemes = themeList.filter((item) => {
        if (themeFilter === 'light') return item.type === 'light';
        if (themeFilter === 'dark') return item.type === 'dark';
        return true;
    });

    const settingLinks = (menus ?? [])
        .filter((m) => m.url === '#')
        .flatMap((group) => (group.children ?? []).map((child) => ({ ...child, group: group.title })))
        .filter((m) => m.url.startsWith('/settings/') && m.url !== '/settings/app');

    return (
        <PageLayout
            title="Pengaturan Aplikasi"
            breadcrumbParent="Settings Travel"
            breadcrumbPage="Pengaturan Aplikasi"
            contentClass="p-6 md:p-8 flex flex-col gap-6 w-full max-w-none"
        >
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card/60 backdrop-blur-md p-5 rounded-2xl border border-border/80 shadow-xs">
                <div>
                    <div className="flex items-center gap-2.5">
                        <div className="h-8 w-1.5 rounded-full bg-primary" />
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">Akun & Tampilan</h1>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 ml-4">
                        Atur tampilan aplikasi, profil, dan keamanan akun Anda.
                    </p>
                </div>
            </div>

            {/* Settings Layout Grid */}
            {/* Shadcn Tabs System */}
            <Tabs
                value={activeTab}
                onValueChange={handleTabChange}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full"
            >
                {/* Navigation Tabs Sidebar (Horizontal Segmented Pills on Mobile, Vertical List on Desktop) */}
                <div className="lg:col-span-3 w-full">
                    <TabsList
                        className="flex flex-row lg:flex-col items-stretch justify-start w-full p-1.5 lg:p-2 bg-card/60 backdrop-blur-md rounded-2xl border border-border/80 shadow-xs gap-1.5 overflow-x-auto no-scrollbar h-auto group-data-horizontal/tabs:h-auto bg-transparent"
                    >
                        <TabsTrigger
                            value="appearance"
                            className="flex items-center justify-start gap-2.5 px-3.5 py-2.5 lg:py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all text-left w-auto lg:w-full shrink-0 cursor-pointer data-active:bg-primary data-active:text-primary-foreground data-active:shadow-xs text-foreground/80 hover:bg-muted/80 hover:text-foreground border-0 shadow-none after:hidden"
                        >
                            <Palette className="w-4 h-4 shrink-0" />
                            <span className="whitespace-nowrap">Tampilan &amp; Tema</span>
                        </TabsTrigger>

                        <TabsTrigger
                            value="security"
                            className="flex items-center justify-start gap-2.5 px-3.5 py-2.5 lg:py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all text-left w-auto lg:w-full shrink-0 cursor-pointer data-active:bg-primary data-active:text-primary-foreground data-active:shadow-xs text-foreground/80 hover:bg-muted/80 hover:text-foreground border-0 shadow-none after:hidden"
                        >
                            <Shield className="w-4 h-4 shrink-0" />
                            <span className="whitespace-nowrap">Profil &amp; Keamanan</span>
                        </TabsTrigger>

                        {settingLinks.length > 0 && (
                            <TabsTrigger value="others" className="flex items-center justify-start gap-2.5 px-3.5 py-2.5 lg:py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all text-left w-auto lg:w-full shrink-0 cursor-pointer data-active:bg-primary data-active:text-primary-foreground data-active:shadow-xs text-foreground/80 hover:bg-muted/80 hover:text-foreground border-0 shadow-none after:hidden">
                                <LayoutGrid className="w-4 h-4 shrink-0" />
                                <span className="whitespace-nowrap">Pengaturan Lainnya</span>
                            </TabsTrigger>
                        )}
                    </TabsList>
                </div>

                {/* Tab Content Panels */}
                <div className="lg:col-span-9 flex flex-col gap-6 w-full min-w-0">
                    {/* 1. Appearance Tab */}
                    <TabsContent value="appearance" className="flex flex-col gap-6 m-0 outline-none">
                        {/* Quick Presets / System Default */}
                        <div className="bg-card/70 border border-border/80 rounded-2xl p-6 shadow-xs flex flex-col gap-5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                                        <Sparkles className="w-5 h-5 text-primary" />
                                        Mode & Gaya Tampilan
                                    </h3>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Pilih mode dasar atau jelajahi koleksi tema warna di bawah untuk mengubah nuansa aplikasi secara instan.
                                    </p>
                                </div>

                                {/* Filter categories */}
                                <div className="flex items-center gap-1.5 p-1 bg-muted/60 rounded-xl border border-border/60 self-start sm:self-auto">
                                    <button
                                        type="button"
                                        onClick={() => setThemeFilter('all')}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                            themeFilter === 'all'
                                                ? 'bg-card text-foreground shadow-xs'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        Semua ({themeList.length})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setThemeFilter('light')}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                            themeFilter === 'light'
                                                ? 'bg-card text-foreground shadow-xs'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        Light ({themeList.filter((t) => t.type === 'light').length})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setThemeFilter('dark')}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                            themeFilter === 'dark'
                                                ? 'bg-card text-foreground shadow-xs'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        Dark ({themeList.filter((t) => t.type === 'dark').length})
                                    </button>
                                </div>
                            </div>

                            {/* System default button */}
                            <div className="flex items-center justify-between p-3.5 rounded-xl border border-border/70 bg-background/50">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-sky-500/10 text-sky-500 border border-sky-500/20">
                                        <Monitor className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <div className="text-sm font-semibold text-foreground">Ikuti Sistem Operasi (OS Default)</div>
                                        <div className="text-xs text-muted-foreground">Menyesuaikan mode Light / Dark otomatis sesuai pengaturan perangkat Anda.</div>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleThemeChange('system')}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                        theme === 'system'
                                            ? 'bg-primary text-primary-foreground shadow-xs'
                                            : 'border border-border bg-card hover:bg-muted text-foreground'
                                    }`}
                                >
                                    {theme === 'system' ? 'Aktif' : 'Terapkan'}
                                </button>
                            </div>

                            {/* Visual Theme Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 pt-2">
                                {filteredThemes.map((t) => {
                                    const isSelected = theme === t.name;
                                    const bgStyle = t.variables['--background'] 
                                        ? `hsl(${t.variables['--background']})` 
                                        : (t.type === 'dark' ? '#0f172a' : '#ffffff');
                                    const fgStyle = t.variables['--foreground'] 
                                        ? `hsl(${t.variables['--foreground']})` 
                                        : (t.type === 'dark' ? '#ffffff' : '#0f172a');

                                    return (
                                        <button
                                            key={t.name}
                                            type="button"
                                            onClick={() => handleThemeChange(t.name)}
                                            className={`group relative flex flex-col justify-between p-3 rounded-2xl border-2 text-left transition-all cursor-pointer overflow-hidden ${
                                                isSelected
                                                    ? 'border-primary ring-2 ring-primary/30 shadow-md scale-[1.02]'
                                                    : 'border-border/70 hover:border-foreground/30 hover:shadow-xs'
                                            }`}
                                            style={{
                                                backgroundColor: bgStyle,
                                                color: fgStyle,
                                            }}
                                        >
                                            {/* Header in card */}
                                            <div className="flex items-center justify-between gap-1 mb-3">
                                                <div className="flex items-center gap-1.5 min-w-0">
                                                    <span className="font-bold text-xs capitalize truncate" style={{ color: fgStyle }}>
                                                        {t.name}
                                                    </span>
                                                    <span 
                                                        className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium ${
                                                            t.type === 'dark' ? 'bg-white/10 text-white/80' : 'bg-black/10 text-black/80'
                                                        }`}
                                                    >
                                                        {t.type}
                                                    </span>
                                                </div>
                                                {isSelected && (
                                                    <div className="w-4 h-4 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                                                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* 4 Swatch Pills with 'A' */}
                                            <div className="flex items-center gap-1">
                                                {t.preview.map((color, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="flex-1 h-6 rounded-md flex items-center justify-center text-[10px] font-black shadow-xs"
                                                        style={{
                                                            backgroundColor: color,
                                                            color: '#ffffff',
                                                            textShadow: '0 1px 2px rgba(0,0,0,0.6)',
                                                        }}
                                                    >
                                                        A
                                                    </div>
                                                ))}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </TabsContent>

                    {/* 3. Security & Profile Tab */}
                    <TabsContent value="security" className="flex flex-col gap-6 m-0 outline-none">
                        <div className="bg-card/70 border border-border/80 rounded-2xl p-6 shadow-xs">
                            <UpdateProfileInformationForm
                                mustVerifyEmail={mustVerifyEmail}
                                status={status}
                            />
                        </div>

                        <div className="bg-card/70 border border-border/80 rounded-2xl p-6 shadow-xs">
                            <UpdatePasswordForm />
                        </div>

                        <div className="bg-card/70 border border-border/80 rounded-2xl p-6 shadow-xs">
                            <DeleteUserForm />
                        </div>
                    </TabsContent>

                    <TabsContent value="others" className="flex flex-col gap-6 m-0 outline-none">
                        <div className="bg-card/70 border border-border/80 rounded-2xl p-6 shadow-xs flex flex-col gap-4">
                            <div>
                                <h3 className="text-lg font-bold text-foreground">Pengaturan Lainnya</h3>
                                <p className="text-sm text-muted-foreground mt-1">Semua halaman pengaturan travel yang bisa Anda akses.</p>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {settingLinks.map((item) => (
                                    <Link key={item.url} href={item.url} className="group flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-background p-4 transition-colors hover:border-primary hover:bg-primary/5">
                                        <div className="min-w-0">
                                            <p className="text-xs text-muted-foreground">{item.group}</p>
                                            <p className="truncate font-semibold text-foreground">{item.title}</p>
                                        </div>
                                        <ChevronRight className="w-4 h-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </TabsContent>
                </div>
            </Tabs>
        </PageLayout>
    );
}
