'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, Play, User } from 'lucide-react';
import { createClient } from '@/src/lib/supabase/client';
import { sanitizeImageUrl } from '@/src/lib/url.mjs';

export default function HeroAbout() {
  const [heroImage, setHeroImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const cached = sanitizeImageUrl(localStorage.getItem('cankz_hero_image'));
        if (cached) {
          setHeroImage(cached);
          setLoading(false);
        }
      } catch {
        // Storage unavailable
      }
    });

    const fetchHero = async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('site_settings')
          .select('hero_image_url')
          .limit(1)
          .maybeSingle();

        if (error) {
          console.error('[HeroAbout] Supabase fetch error:', error);
          return;
        }
        const safeHeroUrl = sanitizeImageUrl(data?.hero_image_url);
        if (safeHeroUrl) {
          setHeroImage(safeHeroUrl);
          try {
            localStorage.setItem('cankz_hero_image', safeHeroUrl);
          } catch {
            // Storage unavailable
          }
        } else if (data?.hero_image_url === '') {
          setHeroImage(null);
          try {
            localStorage.removeItem('cankz_hero_image');
          } catch {
            // Storage unavailable
          }
        }
      } catch {
        // Network or client error
      } finally {
        setLoading(false);
      }
    };

    fetchHero();
  }, []);

  return (
    <section
      id="hero-about"
      className="relative border-b border-[var(--hairline)] pt-24 pb-14 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24 scroll-mt-0"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-10 lg:gap-14">
          {/* Portrait Frame */}
          <div className="md:col-span-5">
            <div className="mx-auto w-full max-w-[290px] sm:max-w-[340px] md:max-w-none">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[var(--hairline-strong)] bg-[var(--surface)] p-1.5">
                <div className="relative h-full w-full overflow-hidden rounded-[14px] bg-[var(--surface-muted)]">
                  {!imageLoaded && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-[var(--surface-muted)] animate-pulse">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--hairline)] bg-[var(--surface)] text-[var(--accent-tone)]">
                        <User className="h-6 w-6 opacity-60" />
                      </div>
                      <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--muted)]">
                        Loading Portrait
                      </span>
                    </div>
                  )}

                  {heroImage ? (
                    <>
                      <Image
                        key={heroImage}
                        src={heroImage}
                        alt="DJ CANKZ (Rafa) - DJ & Music Producer Yogyakarta"
                        fill
                        priority
                        loading="eager"
                        unoptimized
                        sizes="(max-width: 640px) 300px, (max-width: 1024px) 360px, 460px"
                        onLoad={() => setImageLoaded(true)}
                        onError={() => {
                          setHeroImage(null);
                          setImageLoaded(true);
                        }}
                        className={`object-cover object-center transition-opacity duration-500 ${
                          imageLoaded ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/25 to-transparent z-[5]" />
                    </>
                  ) : !loading ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 p-6 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--hairline)] bg-[var(--surface)] text-[var(--muted)]">
                        <User className="h-6 w-6" />
                      </div>
                      <p className="text-xs text-[var(--muted)]">
                        Profile photo not configured yet in admin panel.
                      </p>
                    </div>
                  ) : null}

                  <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between rounded-lg border border-white/15 bg-[#0A0A0A]/80 px-3 py-2 text-white">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D6C39E]">
                      Based in
                    </span>
                    <span className="font-mono text-[11px] font-medium tracking-wide text-[#F5F5F4]">
                      Sleman, Yogyakarta
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Editorial Bio & CTA */}
          <div className="flex flex-col md:col-span-7 text-center md:text-left">
            <div className="inline-flex items-center justify-center md:justify-start gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent-tone)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-tone)]" />
              <span>Electronic Press Kit // Artist Profile</span>
            </div>

            <h1 className="mt-3 font-display text-5xl font-bold leading-[0.95] tracking-[-0.03em] text-[var(--foreground)] sm:text-6xl lg:text-7xl xl:text-[5rem]">
              CANKZ
            </h1>

            <p className="mt-2 font-mono text-xs sm:text-sm uppercase tracking-[0.14em] text-[var(--muted)]">
              DJ &amp; Music Producer — Sleman, Yogyakarta
            </p>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[var(--muted)] sm:text-base md:mx-0">
              Crafting focused open-format and electronic sets with clean transitions, warm groove, and
              steady dance-floor energy. Ready for club nights, private parties, coffee shop sessions,
              rooftop takeovers, corporate events, and weddings.
            </p>

            {/* Editorial Spec Strip */}
            <div className="mt-6 grid grid-cols-3 divide-x divide-[var(--hairline)] rounded-xl border border-[var(--hairline)] bg-[var(--surface)] text-left">
              <div className="p-2.5 sm:p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-widest text-[var(--muted)]">
                  Base
                </span>
                <span className="mt-0.5 block text-xs sm:text-sm font-semibold text-[var(--foreground)] truncate">
                  Sleman, YK
                </span>
              </div>
              <div className="p-2.5 sm:p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-widest text-[var(--muted)]">
                  Format
                </span>
                <span className="mt-0.5 block text-xs sm:text-sm font-semibold text-[var(--foreground)] truncate">
                  Club &amp; Private
                </span>
              </div>
              <div className="p-2.5 sm:p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-widest text-[var(--muted)]">
                  Bookings
                </span>
                <span className="mt-0.5 block text-xs sm:text-sm font-semibold text-[var(--accent-tone)] truncate">
                  Open 2026
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center sm:justify-center md:justify-start sm:gap-3">
              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--cta-bg)] px-6 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[var(--cta-fg)] transition-colors hover:bg-[var(--cta-hover)]"
              >
                Book Event
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="#mixtapes"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--hairline-strong)] bg-[var(--surface)] px-6 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[var(--foreground)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent-tone)]"
              >
                <Play className="h-4 w-4 text-[var(--accent-tone)]" />
                Listen Mixtapes
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
