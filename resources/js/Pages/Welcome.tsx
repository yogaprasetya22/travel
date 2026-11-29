import type { NewsItem } from '@/lib/landing-config';
import React from 'react';
import { PageProps } from '@/Types';
import SiteLayout, { SiteTenant, useSiteConfig } from '@/Components/Landing/SiteLayout';
import HeroCarousel, { HeroSlide } from '@/Components/Landing/HeroCarousel';
import { LandingPackage } from '@/Components/Landing/PackageDetail';
import {
    AboutSection,
    AppCtaSection,
    FaqSection,
    LegalSection,
    NewsSection,
    IntroHero,
    SeniorCareSection,
    GallerySection,
    FamilySection,
    SocialSection,
    PackagesSection,
    PartnersStrip,
    StatsBand,
    StepsSection,
    TeamSection,
    TestimonialsSection,
    TrustBar,
    WhyUsSection,
} from '@/Components/Landing/Sections';

const DEFAULT_SLIDES: HeroSlide[] = [
    { gambar: '/images/landing/default-1.svg', gambarMobile: '/images/landing/default-1-mobile.svg', judul: 'Disini mudahnya ke Baitullah', link: '/paket', fit: 'cover' },
    { gambar: '/images/landing/default-2.svg', gambarMobile: '/images/landing/default-2-mobile.svg', judul: 'Daftar Umrah semakin mudah dengan Aplikasi', link: '/daftar', fit: 'cover' },
    { gambar: '/images/landing/default-3.svg', gambarMobile: '/images/landing/default-3-mobile.svg', judul: 'Umrah Plus Turki dan Mesir', link: '/paket', fit: 'cover' },
];

interface Props extends PageProps {
    tenant?: SiteTenant | null;
    packages: LandingPackage[];
    news?: NewsItem[];
    canLogin?: boolean;
}

export default function Welcome({ tenant, packages = [], news = [], canLogin = true }: Props) {
    const site = useSiteConfig(tenant);
    const { cfg, show } = site;

    // Gambar carousel: dari CMS; bila kosong, brosur paket yang masih tersedia, lalu gambar background.
    let slides: HeroSlide[] = cfg.hero_slides
        .filter((s) => s.gambar)
        .map((s) => ({ gambar: s.gambar as string, gambarMobile: s.gambar_mobile || undefined, judul: s.judul, link: s.link, fit: 'cover' as const }));
    if (slides.length === 0) {
        slides = packages
            .filter((p) => !p.is_sold && p.brosur_url)
            .slice(0, 5)
            .map((p) => ({ gambar: p.brosur_url as string, judul: p.nama_paket, link: route('public.page', { page: 'paket' }), fit: 'contain' as const }));
    }
    if (slides.length === 0 && cfg.branding.background_image) {
        slides = [{ gambar: cfg.branding.background_image, judul: cfg.branding.tagline, fit: 'cover' }];
    }
    // Banner bawaan agar carousel selalu tampil sampai owner mengunggah gambar sendiri.
    if (slides.length === 0) {
        slides = DEFAULT_SLIDES;
    }

    return (
        <SiteLayout tenant={tenant} active="home" title="Beranda" canLogin={canLogin}>
            {show('hero') && <HeroCarousel slides={slides} />}
            <IntroHero site={site} />
            <TrustBar site={site} />
            {show('stats') && <StatsBand site={site} />}
            {show('about') && <AboutSection site={site} compact />}
            {show('katalog') && <PackagesSection site={site} packages={packages} limit={3} />}
            {show('steps') && <StepsSection />}
            <SeniorCareSection site={site} />
            {show('why_us') && <WhyUsSection site={site} compact />}
            <GallerySection site={site} />
            <TestimonialsSection site={site} />
            <FamilySection />
            {show('app_cta') && <AppCtaSection site={site} />}
            {show('legalitas') && <LegalSection site={site} compact />}
            {show('team') && cfg.team.length > 0 && <TeamSection site={site} compact />}
            <FaqSection site={site} />
            {show('news') && <NewsSection site={site} items={news} compact />}
            <SocialSection site={site} />
            <PartnersStrip site={site} />
        </SiteLayout>
    );
}
