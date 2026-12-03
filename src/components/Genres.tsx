'use client';

import { useEffect, useState } from 'react';
import { CircleDot, Disc, Radio, Waves, Zap } from 'lucide-react';
import { createClient } from '@/src/lib/supabase/client';

interface Genre {
  id: string;
  title: string;
  icon: typeof Disc;
}

const iconMap: Record<string, typeof Disc> = {
  Zap,
  Disc,
  Radio,
  CircleDot,
  Waves,
};

const defaultGenres: Genre[] = [
  { id: 'commercial-edm', title: 'Commercial EDM', icon: Zap },
  { id: 'hip-hop', title: 'Hip-Hop', icon: Disc },
  { id: 'r-and-b', title: 'R&B', icon: Radio },
  { id: 'amapiano', title: 'Amapiano', icon: CircleDot },
  { id: 'afrobeats', title: 'Afrobeats', icon: Waves },
  { id: 'afro-house', title: 'Afro House', icon: Disc },
  { id: 'miami-bass', title: 'Miami Bass', icon: Zap },
  { id: 'jersey-club', title: 'Jersey Club', icon: CircleDot },
  { id: 'gqom', title: 'Gqom', icon: Waves },
  { id: 'indo-bounce', title: 'Indo Bounce', icon: Disc },
  { id: 'breakbeat', title: 'Breakbeat', icon: Radio },
  { id: 'bassline-bounce', title: 'Bassline Bounce', icon: Zap },
];

export default function Genres() {
  const [genreList, setGenreList] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('genres')
          .select('*')
          .order('sort_order', { ascending: true });

        if (data && data.length > 0) {
          setGenreList(
            data.map((d) => ({
              id: d.id,
              title: d.title,
              icon: iconMap[d.icon] || Disc,
            }))
          );
        } else {
          setGenreList(defaultGenres);
        }
      } catch {
        setGenreList(defaultGenres);
      } finally {
        setLoading(false);
      }
    };

    fetchGenres();
  }, []);

  return (
    <section
      id="genres"
      className="border-b border-[var(--hairline)] py-14 sm:py-20 scroll-mt-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="flex flex-col gap-2 border-b border-[var(--hairline)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-tone)]">
              Sonic Identity
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
              Sound Signature &amp; Genres
            </h2>
          </div>
          <p className="max-w-md text-xs sm:text-sm text-[var(--muted)] sm:text-right">
            Open-format versatility engineered for club rooms, lounges, and high-energy crowd transitions.
          </p>
        </div>

        {/* Sleek Pill Matrix */}
        <div className="mt-6 sm:mt-8">
          {loading ? (
            <div className="flex flex-wrap gap-2 sm:gap-2.5">
              {Array.from({ length: 10 }).map((_, idx) => (
                <div
                  key={`genre-skel-${idx}`}
                  className="h-10 w-32 rounded-full border border-[var(--hairline)] bg-[var(--surface)] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 sm:gap-2.5">
              {genreList.map((genre) => {
                const Icon = genre.icon;
                return (
                  <div
                    key={genre.id}
                    className="group inline-flex items-center gap-2 rounded-full border border-[var(--hairline-strong)] bg-[var(--surface)] px-3.5 py-2 sm:px-4 sm:py-2.5 transition-colors duration-200 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
                  >
                    <Icon className="h-3.5 w-3.5 text-[var(--accent-tone)] opacity-85 transition-opacity group-hover:opacity-100" />
                    <span className="text-xs sm:text-sm font-semibold text-[var(--foreground)]">
                      {genre.title}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
