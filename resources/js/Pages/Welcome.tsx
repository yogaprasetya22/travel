import React from 'react';
import { PageProps } from '@/Types';
import SiteLayout, { ISLAMIC_PATTERN, SiteTenant, useSiteConfig } from '@/Components/Landing/SiteLayout';
import HeroCarousel, { HeroSlide } from '@/Components/Landing/HeroCarousel';
import { LandingPackage } from '@/Components/Landing/PackageDetail';
import {
    AboutSection,
    AppCtaSection,
    LegalSection,
    NewsSection,
    PackagesSection,
    PartnersStrip,
    StatsBand,
    TeamSection,
    WhyUsSection,
} from '@/Components/Landing/Sections';

interface Props extends PageProps {
    tenant?: SiteTenant | null;
    packages: LandingPackage[];
    canLogin?: boolean;
}

export default function Welcome({ tenant, packages = [], canLogin = true }: Props) {
    const site = useSiteConfig(tenant);
    const { cfg, show } = site;

    // Gambar carousel: dari CMS; bila kosong, brosur paket yang masih tersedia, lalu gambar background.
    let slides: HeroSlide[] = cfg.hero_slides
        .filter((s) => s.gambar)
        .map((s) => ({ gambar: s.gambar as string, judul: s.judul, link: s.link, fit: 'cover' as const }));
    if (slides.length === 0) {
        slides = packages
            .filter((p) => !p.is_sold && p.brosur_url)
            .slice(0, 5)
            .map((p) => ({ gambar: p.brosur_url as string, judul: p.nama_paket, link: route('public.page', { page: 'paket' }), fit: 'contain' as const }));
    }
    if (slides.length === 0 && cfg.branding.background_image) {
        slides = [{ gambar: cfg.branding.background_image, judul: cfg.branding.tagline, fit: 'cover' }];
    }

    return (
        <SiteLayout tenant={tenant} active="home" title="Beranda" canLogin={canLogin}>
            {show('hero') && (slides.length > 0 ? (
                <HeroCarousel slides={slides} />
            ) : (
                <section className="relative bg-primary text-white overflow-hidden">
                    <div className="absolute inset-0" style={{ backgroundImage: ISLAMIC_PATTERN }} />
                    <div className="relative max-w-5xl mx-auto px-6 py-24 md:py-32 text-center">
                        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight">{cfg.branding.tagline}</h1>
                        <p className="mt-6 max-w-2xl mx-auto text-lg text-white/85">{cfg.hero.subtitle}</p>
                    </div>
                </section>
            ))}

            {show('stats') && <StatsBand site={site} />}
            {show('about') && <AboutSection site={site} compact />}
            {show('katalog') && <PackagesSection site={site} packages={packages} limit={3} />}
            {show('why_us') && <WhyUsSection site={site} compact />}
            {show('app_cta') && <AppCtaSection site={site} />}
            {show('legalitas') && <LegalSection site={site} compact />}
            {show('team') && cfg.team.length > 0 && <TeamSection site={site} compact />}
            {show('news') && <NewsSection site={site} compact />}
            <PartnersStrip site={site} />
        </SiteLayout>
    );
}
