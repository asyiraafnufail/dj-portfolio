'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Disc3, Download, ExternalLink, Search, X } from 'lucide-react';
import { createClient } from '@/src/lib/supabase/client';
import { sanitizeExternalUrl } from '@/src/lib/url.mjs';

interface EditedSong {
  id: string;
  title: string;
  originalArtist: string;
  genre: string;
  quality: string;
  link: string;
}

const editedSongs: EditedSong[] = [
  {
    id: '1',
    title: 'Astaga Bercanda',
    originalArtist: 'Mingse, Akbar Chalay',
    genre: 'Bounce',
    quality: 'WAV',
    link: 'https://drive.google.com/file/d/1CewJEqndnuiyut7k0_y-QvuDDGFQDFg2/view?usp=sharing',
  },
  {
    id: '2',
    title: 'This Is What You Came For (Outro Edit)',
    originalArtist: 'Calvin Harris feat. Rihanna',
    genre: 'Dance-Pop',
    quality: 'MP3 (320Kbps)',
    link: 'https://drive.google.com/file/d/1j5lxmkLbsM43tFEh10YuNm0x3rv0H8Eu/view?usp=drive_link',
  },
  {
    id: '3',
    title: 'Not Like Us',
    originalArtist: 'Kendrick Lamar',
    genre: 'UK Garage (UKG)',
    quality: 'WAV',
    link: 'https://soundcloud.com',
  },
  {
    id: '4',
    title: 'Doja',
    originalArtist: 'Central Cee',
    genre: 'Indo Bounce',
    quality: 'MP3 (320Kbps)',
    link: 'https://soundcloud.com',
  },
  {
    id: '5',
    title: 'Snooze',
    originalArtist: 'SZA',
    genre: 'Bassline Bounce',
    quality: 'WAV',
    link: 'https://soundcloud.com',
  },
  {
    id: '6',
    title: 'FE!N',
    originalArtist: 'Travis Scott ft. Playboi Carti',
    genre: 'Jersey Club',
    quality: 'MP3 (320Kbps)',
    link: 'https://soundcloud.com',
  },
];

interface EditedSongsProps {
  isPage?: boolean;
}

export default function EditedSongs({ isPage = false }: EditedSongsProps) {
  const [songList, setSongList] = useState<EditedSong[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSong, setSelectedSong] = useState<EditedSong | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchSongs = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('edited_songs')
          .select('*')
          .order('sort_order', { ascending: true });

        if (data && data.length > 0) {
          setSongList(
            data.map((d) => ({
              id: d.id,
              title: d.title,
              originalArtist: d.original_artist,
              genre: d.genre,
              quality: d.quality,
              link: sanitizeExternalUrl(d.link) || '#',
            }))
          );
        } else {
          setSongList(editedSongs);
        }
      } catch {
        setSongList(editedSongs);
      } finally {
        setLoading(false);
      }
    };

    fetchSongs();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedSong(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const displayedSongs = isPage
    ? songList.filter((song) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          song.title.toLowerCase().includes(q) ||
          song.originalArtist.toLowerCase().includes(q) ||
          song.genre.toLowerCase().includes(q)
        );
      })
    : songList.slice(0, 6);

  return (
    <section
      id="edited-songs"
      className={`border-b border-[var(--hairline)] ${
        isPage ? 'pt-6 pb-16 sm:pt-8 sm:pb-24' : 'py-14 sm:py-20'
      } scroll-mt-16`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col gap-2 border-b border-[var(--hairline)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-tone)]">
              {isPage ? 'Complete Track Catalogue' : 'Bootlegs & Flips'}
            </span>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
              My Edited Songs
            </h1>
          </div>
          <p className="max-w-md text-xs sm:text-sm text-[var(--muted)] sm:text-right">
            Club-ready custom edits, bootlegs, and genre flips crafted for DJ sets.
          </p>
        </div>

        {/* Real-time Search Bar on /songs */}
        {isPage && (
          <div className="mt-6">
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search track title, artist, or genre..."
                className="w-full rounded-xl border border-[var(--hairline-strong)] bg-[var(--surface)] py-2.5 pl-10 pr-9 text-xs sm:text-sm text-[var(--foreground)] placeholder-[var(--muted)] outline-none transition-colors focus:border-[var(--accent-border)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Tracklist Crate Container */}
        <div className="mt-6 sm:mt-8">
          {loading ? (
            <div className="overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] divide-y divide-[var(--hairline)]">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={`song-skel-${idx}`}
                  className="flex items-center justify-between px-4 py-4 sm:px-6 animate-pulse"
                >
                  <div className="space-y-2">
                    <div className="h-4 w-48 rounded bg-[var(--surface-muted)]" />
                    <div className="h-3 w-32 rounded bg-[var(--surface-muted)]" />
                  </div>
                  <div className="h-8 w-24 rounded-lg bg-[var(--surface-muted)]" />
                </div>
              ))}
            </div>
          ) : displayedSongs.length > 0 ? (
            <div className="overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[var(--surface)]">
              {/* Desktop Column Header */}
              <div className="hidden md:grid md:grid-cols-12 items-center border-b border-[var(--hairline)] bg-[var(--surface-muted)]/60 px-6 py-2.5 font-mono text-[11px] uppercase tracking-widest text-[var(--muted)]">
                <div className="col-span-6"># &nbsp;&nbsp;Track &amp; Artist</div>
                <div className="col-span-3">Genre</div>
                <div className="col-span-1">Format</div>
                <div className="col-span-2 text-right">Action</div>
              </div>

              <div className="divide-y divide-[var(--hairline)]">
                {displayedSongs.map((song, idx) => {
                  const num = String(idx + 1).padStart(2, '0');
                  const shortQuality = song.quality.toUpperCase().includes('WAV') ? 'WAV' : '320K';
                  return (
                    <div
                      key={song.id}
                      onClick={() => setSelectedSong(song)}
                      className="group flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4 transition-colors duration-150 hover:bg-[var(--surface-muted)] md:grid md:grid-cols-12 cursor-pointer"
                    >
                      {/* Title & Artist */}
                      <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 md:col-span-6">
                        <span className="mt-0.5 sm:mt-0 font-mono text-xs text-[var(--accent-tone)] shrink-0">
                          {num}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--foreground)] transition-colors group-hover:text-[var(--accent-tone)] break-words md:truncate">
                            {song.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-[var(--muted)] truncate">
                            {song.originalArtist}
                          </p>
                          {/* Mobile compact metadata row */}
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 md:hidden">
                            <span className="rounded-md border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-tone)]">
                              {song.genre}
                            </span>
                            <span className="font-mono text-[10px] uppercase text-[var(--muted)]">
                              · {shortQuality}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Desktop Genre */}
                      <div className="hidden md:flex md:col-span-3 items-center pr-2">
                        <span className="rounded-full border border-[var(--hairline-strong)] bg-[var(--background)] px-2.5 py-1 text-xs font-medium text-[var(--foreground)] truncate">
                          {song.genre}
                        </span>
                      </div>

                      {/* Desktop Quality */}
                      <div className="hidden md:flex md:col-span-1 items-center">
                        <span className="font-mono text-xs font-medium text-[var(--accent-tone)]">
                          {shortQuality}
                        </span>
                      </div>

                      {/* Download Trigger */}
                      <div className="shrink-0 md:col-span-2 md:flex md:justify-end">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSong(song);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--hairline-strong)] bg-[var(--background)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors group-hover:border-[var(--accent-border)] group-hover:text-[var(--accent-tone)] cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5 text-[var(--accent-tone)]" />
                          <span className="hidden sm:inline">Download</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-10 text-center">
              <p className="text-xs sm:text-sm text-[var(--muted)]">
                No tracks found matching &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-3 text-xs font-semibold text-[var(--accent-tone)] underline underline-offset-4 cursor-pointer"
              >
                Clear search
              </button>
            </div>
          )}
        </div>

        {/* View All Button on Homepage */}
        {!isPage && (
          <div className="mt-7 sm:mt-8 flex justify-center sm:justify-end">
            <Link
              href="/songs"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[var(--cta-bg)] px-5 py-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[var(--cta-fg)] transition-colors hover:bg-[var(--cta-hover)]"
            >
              View All Edited Songs
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>

      {/* Track Detail Download Modal */}
      {selectedSong && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedSong(null)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-[var(--accent-border)] bg-[var(--surface)] p-5 sm:p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedSong(null)}
              aria-label="Close dialog"
              className="absolute right-4 top-4 rounded-lg border border-[var(--hairline)] bg-[var(--background)] p-1.5 text-[var(--muted)] transition hover:border-[var(--accent-border)] hover:text-[var(--foreground)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--hairline)] bg-[var(--background)] text-[var(--accent-tone)]">
                <Disc3 className="h-4 w-4" />
              </div>
              <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-tone)]">
                {selectedSong.genre}
              </span>
            </div>

            <div className="mt-4 space-y-1.5">
              <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--foreground)] break-words">
                {selectedSong.title}
              </h3>
              <p className="text-sm text-[var(--muted)] break-words">
                {selectedSong.originalArtist}
              </p>
              <div className="pt-2">
                <span className="inline-block rounded-md border border-[var(--hairline)] bg-[var(--background)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--accent-tone)]">
                  Quality: {selectedSong.quality}
                </span>
              </div>
            </div>

            <div className="mt-6">
              {sanitizeExternalUrl(selectedSong.link) ? (
                <a
                  href={sanitizeExternalUrl(selectedSong.link) || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--cta-bg)] px-4 py-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[var(--cta-fg)] transition-colors hover:bg-[var(--cta-hover)]"
                >
                  <Download className="h-4 w-4" />
                  Download Track
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span className="flex w-full items-center justify-center rounded-xl border border-[var(--hairline)] bg-[var(--surface-muted)] px-4 py-3 text-xs font-semibold text-[var(--muted)]">
                  Download link unavailable
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
