import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react';

export interface HeroSlide {
    gambar?: string;
    judul?: string;
    subjudul?: string;
}

interface Props {
    slides: HeroSlide[];
    pattern: string;
    ctaText: string;
    ctaHref: string;
    waUrl: string | null;
    /** Konten di bawah slide (mis. angka pencapaian), tetap diam saat slide berganti. */
    footer?: React.ReactNode;
}

const INTERVAL_MS = 6000;

/** Judul dengan kata terakhir diberi warna gold. */
function Headline({ text }: { text: string }) {
    const words = text.split(' ');
    return (
        <>
            {words.map((word, i) => (
                <span key={i} className={i === words.length - 1 ? 'text-accent' : ''}>
                    {word}
                    {i < words.length - 1 ? ' ' : ''}
                </span>
            ))}
        </>
    );
}

export default function HeroCarousel({ slides, pattern, ctaText, ctaHref, waUrl, footer }: Props) {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const count = slides.length;

    const go = useCallback((index: number) => setActive((index + count) % count), [count]);

    useEffect(() => {
        if (count < 2 || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }
        const timer = window.setInterval(() => setActive((i) => (i + 1) % count), INTERVAL_MS);
        return () => window.clearInterval(timer);
    }, [count, paused]);

    const onKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowLeft') {
            go(active - 1);
        }
        if (e.key === 'ArrowRight') {
            go(active + 1);
        }
    };

    // Geser dengan jari di layar sentuh.
    const [touchX, setTouchX] = useState<number | null>(null);
    const onTouchEnd = (e: React.TouchEvent) => {
        if (touchX === null) {
            return;
        }
        const delta = e.changedTouches[0].clientX - touchX;
        if (Math.abs(delta) > 50) {
            go(active + (delta < 0 ? 1 : -1));
        }
        setTouchX(null);
    };

    return (
        <section
            id="beranda"
            className="relative overflow-hidden bg-primary text-white scroll-mt-16"
            aria-roledescription="carousel"
            aria-label="Banner utama"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            onKeyDown={onKeyDown}
            onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
            onTouchEnd={onTouchEnd}
        >
            <div className="relative min-h-[520px] md:min-h-[600px]">
                {slides.map((slide, i) => (
                    <div
                        key={i}
                        role="group"
                        aria-roledescription="slide"
                        aria-label={`${i + 1} dari ${count}`}
                        aria-hidden={i !== active}
                        className={`absolute inset-0 transition-opacity duration-700 ${i === active ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}
                    >
                        {slide.gambar && (
                            <img
                                src={slide.gambar}
                                alt=""
                                className={`absolute inset-0 w-full h-full object-cover transition-transform duration-[7000ms] ${i === active ? 'scale-105' : 'scale-100'}`}
                                loading={i === 0 ? 'eager' : 'lazy'}
                            />
                        )}
                        <div className="absolute inset-0" style={{ backgroundImage: pattern }} />
                        <div className={`absolute inset-0 ${slide.gambar ? 'bg-gradient-to-b from-primary/50 via-primary/75 to-primary' : 'bg-gradient-to-b from-primary/40 to-primary'}`} />

                        <div className="relative h-full max-w-5xl mx-auto px-6 sm:px-16 flex flex-col items-center justify-center text-center py-20">
                            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-[1.1]">
                                <Headline text={slide.judul ?? ''} />
                            </h1>
                            {slide.subjudul && <p className="mt-6 max-w-2xl text-lg text-white/85">{slide.subjudul}</p>}
                            <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
                                <a href={ctaHref} tabIndex={i === active ? 0 : -1} className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-accent text-accent-foreground font-bold text-base hover:brightness-105">
                                    {ctaText} <ArrowRight className="w-5 h-5" />
                                </a>
                                {waUrl && (
                                    <a href={waUrl} target="_blank" rel="noopener noreferrer" tabIndex={i === active ? 0 : -1} className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl border border-white/40 text-white font-semibold hover:bg-white/10">
                                        <MessageCircle className="w-5 h-5" /> Konsultasi via WhatsApp
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                ))}

                {count > 1 && (
                    <>
                        <button type="button" onClick={() => go(active - 1)} aria-label="Slide sebelumnya" className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/25 hover:bg-black/40 flex items-center justify-center">
                            <ChevronLeft className="w-6 h-6" />
                        </button>
                        <button type="button" onClick={() => go(active + 1)} aria-label="Slide berikutnya" className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/25 hover:bg-black/40 flex items-center justify-center">
                            <ChevronRight className="w-6 h-6" />
                        </button>
                        <div className="absolute bottom-6 inset-x-0 z-20 flex justify-center gap-2">
                            {slides.map((_, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={() => go(i)}
                                    aria-label={`Ke slide ${i + 1}`}
                                    aria-current={i === active}
                                    className={`h-2 rounded-full transition-all ${i === active ? 'w-8 bg-accent' : 'w-2 bg-white/50 hover:bg-white/80'}`}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>

            {footer}
        </section>
    );
}
