'use client';

import { useEffect, useState } from 'react';
import { CircleDot, Coffee, Dumbbell, MapPin, Martini, Wine } from 'lucide-react';
import { createClient } from '@/src/lib/supabase/client';

interface Venue {
  id: string;
  name: string;
  city: string;
  icon: typeof Coffee;
}

const iconMap: Record<string, typeof Coffee> = {
  Wine,
  Martini,
  Coffee,
  CircleDot,
  Dumbbell,
};

const defaultVenues: Venue[] = [
  { id: '1', name: 'Peggasus', city: 'Yogyakarta', icon: Wine },
  { id: '2', name: '23 White House', city: 'Yogyakarta', icon: Martini },
  { id: '3', name: 'Five Seven', city: 'Yogyakarta', icon: Coffee },
  { id: '4', name: 'The Gardens', city: 'Yogyakarta', icon: CircleDot },
  { id: '5', name: 'Maison Favor', city: 'Yogyakarta', icon: Coffee },
  { id: '6', name: 'Tons Good', city: 'Yogyakarta', icon: Coffee },
  { id: '7', name: 'Gaskara', city: 'Yogyakarta', icon: Coffee },
  { id: '8', name: '31 Bloc', city: 'Yogyakarta', icon: Coffee },
  { id: '9', name: 'Cobar', city: 'Yogyakarta', icon: Coffee },
  { id: '10', name: 'Flexzone GYM', city: 'Klaten', icon: Dumbbell },
];

export default function Experience() {
  const [venueList, setVenueList] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVenues = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('venues')
          .select('*')
          .order('sort_order', { ascending: true });

        if (data && data.length > 0) {
          setVenueList(
            data.map((d) => ({
              id: d.id,
              name: d.name,
              city: d.city,
              icon: iconMap[d.icon] || Coffee,
            }))
          );
        } else {
          setVenueList(defaultVenues);
        }
      } catch {
        setVenueList(defaultVenues);
      } finally {
        setLoading(false);
      }
    };

    fetchVenues();
  }, []);

  return (
    <section
      id="experience"
      className="border-b border-[var(--hairline)] py-14 sm:py-20 scroll-mt-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="flex flex-col gap-2 border-b border-[var(--hairline)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-tone)]">
              Selected Venues
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
              Gig Roster &amp; Residencies
            </h2>
          </div>
          <p className="max-w-md text-xs sm:text-sm text-[var(--muted)] sm:text-right">
            Clubs, lounges, coffee shop sessions, and private stages across Yogyakarta &amp; Central Java.
          </p>
        </div>

        {/* 2-Column Editorial Venue Directory */}
        <div className="mt-6 sm:mt-8 overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[var(--surface)]">
          {loading ? (
            <div className="grid grid-cols-1 divide-y divide-[var(--hairline)] md:grid-cols-2 md:divide-y-0">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={`venue-skel-${idx}`}
                  className="flex items-center justify-between border-b border-[var(--hairline)] px-4 py-4 sm:px-6 animate-pulse"
                >
                  <div className="h-4 w-36 rounded bg-[var(--surface-muted)]" />
                  <div className="h-3.5 w-20 rounded bg-[var(--surface-muted)]" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2">
              {venueList.map((venue) => {
                const Icon = venue.icon;
                return (
                  <div
                    key={venue.id}
                    className="group flex items-center justify-between gap-3 border-b border-[var(--hairline)] px-4 py-3.5 sm:px-6 sm:py-4 transition-colors duration-150 last:border-b-0 md:odd:border-r md:odd:border-[var(--hairline)] md:[&:nth-last-child(2):nth-child(odd)]:border-b-0 hover:bg-[var(--surface-muted)]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--background)] text-[var(--accent-tone)] transition-colors group-hover:border-[var(--accent-border)]">
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--foreground)] truncate">
                        {venue.name}
                      </h3>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] sm:text-xs uppercase tracking-wider text-[var(--muted)]">
                      <MapPin className="h-3 w-3 text-[var(--accent-tone)]" />
                      {venue.city}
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
