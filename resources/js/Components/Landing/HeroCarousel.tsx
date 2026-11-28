import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/Components/ui/button';

export interface HeroSlide {
    gambar: string;
    /** Teks alternatif gambar untuk pembaca layar dan SEO. */
    judul?: string;
    /** Tujuan saat slide diklik (opsional). */
    link?: string;
    /** `cover` untuk banner lebar; `contain` untuk poster tegak (mis. brosur) agar tidak terpotong. */
    fit?: 'cover' | 'contain';
}

const INTERVAL_MS = 5000;

/**
 * Carousel banner yang hanya berisi gambar. Berganti otomatis, berhenti saat disorot,
 * bisa digeser dengan jari, panah keyboard, tombol kiri/kanan, atau titik penanda.
 */
export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const [touchX, setTouchX] = useState<number | null>(null);
    const count = slides.length;

    const go = useCallback((index: number) => setActive((index + count) % count), [count]);

    useEffect(() => {
        if (count < 2 || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }
        const timer = window.setInterval(() => setActive((i) => (i + 1) % count), INTERVAL_MS);
        return () => window.clearInterval(timer);
    }, [count, paused]);

    if (count === 0) {
        return null;
    }

    const onTouchEnd = (e: React.TouchEvent) => {
        if (touchX !== null && Math.abs(e.changedTouches[0].clientX - touchX) > 50) {
            go(active + (e.changedTouches[0].clientX < touchX ? 1 : -1));
        }
        setTouchX(null);
    };

    return (
        <section
            className="relative bg-primary overflow-hidden"
            aria-roledescription="carousel"
            aria-label="Banner utama"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') {
                    go(active - 1);
                }
                if (e.key === 'ArrowRight') {
                    go(active + 1);
                }
            }}
            onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
            onTouchEnd={onTouchEnd}
        >
            <div className="relative w-full aspect-[4/3] sm:aspect-[16/7] lg:aspect-[12/5] max-h-[720px]">
                {slides.map((slide, i) => {
                    const isActive = i === active;
                    const image = (
                        <>
                            {slide.fit === 'contain' && (
                                <img src={slide.gambar} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60" />
                            )}
                            <img
                                src={slide.gambar}
                                alt={slide.judul ?? ''}
                                className={`absolute inset-0 w-full h-full ${slide.fit === 'contain' ? 'object-contain' : 'object-cover'}`}
                                loading={i === 0 ? 'eager' : 'lazy'}
                                draggable={false}
                            />
                        </>
                    );
                    return (
                        <div
                            key={i}
                            role="group"
                            aria-roledescription="slide"
                            aria-label={`${i + 1} dari ${count}`}
                            aria-hidden={!isActive}
                            className={`absolute inset-0 transition-opacity duration-700 ${isActive ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}
                        >
                            {slide.link ? (
                                <a href={slide.link} tabIndex={isActive ? 0 : -1} className="absolute inset-0" aria-label={slide.judul || `Slide ${i + 1}`}>
                                    {image}
                                </a>
                            ) : (
                                image
                            )}
                        </div>
                    );
                })}

                {count > 1 && (
                    <>
                        <Button variant="ghost" size="icon-lg" onClick={() => go(active - 1)} aria-label="Slide sebelumnya" className="absolute left-3 top-1/2 z-20 size-11 -translate-y-1/2 rounded-full bg-black/30 text-white hover:bg-black/50 hover:text-white">
                            <ChevronLeft className="size-6" />
                        </Button>
                        <Button variant="ghost" size="icon-lg" onClick={() => go(active + 1)} aria-label="Slide berikutnya" className="absolute right-3 top-1/2 z-20 size-11 -translate-y-1/2 rounded-full bg-black/30 text-white hover:bg-black/50 hover:text-white">
                            <ChevronRight className="size-6" />
                        </Button>
                        <div className="absolute bottom-4 inset-x-0 z-20 flex justify-center gap-2">
                            {slides.map((_, i) => (
                                <Button
                                    key={i}
                                    variant="ghost"
                                    size="icon-xs"
                                    onClick={() => go(i)}
                                    aria-label={`Ke slide ${i + 1}`}
                                    aria-current={i === active}
                                    className={`h-2 min-w-0 rounded-full p-0 shadow transition-all ${i === active ? 'w-8 bg-accent hover:bg-accent' : 'w-2 bg-white/70 hover:bg-white'}`}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}
