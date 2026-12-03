'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Disc3, Download, ExternalLink, Music2, Search, X } from 'lucide-react';
import { createClient } from '@/src/lib/supabase/client';
import { sanitizeExternalUrl } from '@/src/lib/url.mjs';

interface EditedSong {
  id: string;
  title: string;
  originalArtist: string;
  genre: string;
  quality: string;
  link: string;
  border: string;
}

const editedSongs: EditedSong[] = [
  {
    id: '1',
    title: 'Astaga Bercanda',
    originalArtist: 'Mingse, Akbar Chalay',
    genre: 'Bounce',
    quality: 'WAV',
    link: 'https://drive.google.com/file/d/1CewJEqndnuiyut7k0_y-QvuDDGFQDFg2/view?usp=sharing',
    border: 'border-amber-400/25',
  },
  {
    id: '2',
    title: 'This Is What You Came For (Outro Edit)',
    originalArtist: 'Calvin Harris feat. Rihanna',
    genre: 'Dance-Pop',
    quality: 'MP3 (320Kbps)',
    link: 'https://drive.google.com/file/d/1j5lxmkLbsM43tFEh10YuNm0x3rv0H8Eu/view?usp=drive_link',
    border: 'border-stone-400/25',
  },
  {
    id: '3',
    title: 'Not Like Us',
    originalArtist: 'Kendrick Lamar',
    genre: 'UK Garage (UKG)',
    quality: 'WAV',
    link: 'https://soundcloud.com',
    border: 'border-slate-400/25',
  },
  {
    id: '4',
    title: 'Doja',
    originalArtist: 'Central Cee',
    genre: 'Indo Bounce',
    quality: 'MP3 (320Kbps)',
    link: 'https://soundcloud.com',
    border: 'border-amber-400/25',
  },
  {
    id: '5',
    title: 'Snooze',
    originalArtist: 'SZA',
    genre: 'Bassline Bounce',
    quality: 'WAV',
    link: 'https://soundcloud.com',
    border: 'border-stone-400/25',
  },
  {
    id: '6',
    title: 'FE!N',
    originalArtist: 'Travis Scott ft. Playboi Carti',
    genre: 'Jersey Club',
    quality: 'MP3 (320Kbps)',
    link: 'https://soundcloud.com',
    border: 'border-slate-400/25',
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
              border: d.border || 'border-amber-400/25',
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

  const displayedSongs = isPage
    ? songList.filter((song) => {
        const q = searchQuery.toLowerCase().trim();
        if (!q) return true;
        return (
          song.title.toLowerCase().includes(q) ||
          song.originalArtist.toLowerCase().includes(q) ||
          song.genre.toLowerCase().includes(q)
        );
      })
    : songList.slice(0, 6);

  useEffect(() => {
    if (selectedSong) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedSong]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedSong(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <section
      id="edited-songs"
      className={`relative overflow-hidden bg-stone-50 pb-16 sm:pb-24 scroll-mt-14 sm:scroll-mt-16 dark:bg-slate-950 ${
        isPage ? 'pt-4 sm:pt-6' : 'pt-10 sm:pt-14'
      }`}
    >
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-6 sm:mb-8 max-w-3xl text-center">
          {!isPage && (
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-700 dark:border-amber-400/25 dark:bg-slate-900/80 dark:text-amber-200">
              <Music2 className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" /> Bootlegs &amp; Edits
            </div>
          )}
          <h2 className="text-2xl font-extrabold tracking-tight text-stone-900 sm:text-4xl lg:text-5xl dark:text-white">
            My Edited Songs
          </h2>
          <p className="mt-3 sm:mt-4 text-sm text-stone-600 sm:text-lg dark:text-slate-400">
            Custom edits, club bootlegs, and genre flips crafted by CANKZ for your creative mixing.
          </p>
        </div>

        {/* Search Bar - only shown on dedicated page */}
        {isPage && (
          <div className="mx-auto mb-6 sm:mb-8 max-w-md">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-amber-600 dark:text-amber-200/70" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, artist, or genre..."
                aria-label="Search edited songs"
                className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-10 pr-9 text-xs sm:text-sm text-stone-900 placeholder-stone-400 shadow-sm outline-none transition focus:border-amber-500 focus:bg-white focus:ring-1 focus:ring-amber-500/40 dark:border-amber-400/25 dark:bg-slate-900/60 dark:text-white dark:placeholder-slate-400 dark:focus:border-amber-400/60 dark:focus:bg-slate-900/90 dark:focus:ring-amber-400/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 rounded-md p-1 text-stone-400 transition hover:text-stone-900 dark:text-slate-400 dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {loading ? (
          <div className="mx-auto max-w-4xl grid grid-cols-2 gap-3 sm:gap-5">
            {Array.from({ length: isPage ? 8 : 6 }).map((_, idx) => (
              <div
                key={`song-skel-${idx}`}
                className="glass-panel flex flex-col justify-between rounded-2xl border border-stone-200 bg-white/70 p-3 sm:p-4 animate-pulse dark:border-white/5 dark:bg-slate-900/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-xl border border-stone-200 bg-stone-100 dark:border-white/5 dark:bg-white/5" />
                    <div className="h-4 w-16 sm:w-20 rounded-full bg-stone-200 dark:bg-white/5" />
                  </div>
                  <div className="mt-2.5 sm:mt-3 space-y-1.5">
                    <div className="h-3.5 sm:h-4 w-3/4 rounded-md bg-stone-200 dark:bg-white/10" />
                    <div className="h-3 w-1/2 rounded-md bg-stone-100 dark:bg-white/5" />
                    <div className="h-2.5 w-1/3 rounded-md bg-amber-500/10 dark:bg-amber-400/10" />
                  </div>
                </div>
                <div className="mt-3 sm:mt-4 flex items-center justify-center border-t border-stone-100 pt-2.5 sm:pt-3 dark:border-white/5">
                  <div className="h-3 w-16 rounded-md bg-stone-200 dark:bg-white/5" />
                </div>
              </div>
            ))}
          </div>
        ) : displayedSongs.length > 0 ? (
          <div className="mx-auto max-w-4xl grid grid-cols-2 gap-3 sm:gap-5">
            {displayedSongs.map((song) => (
              <div
                key={song.id}
                className="glass-panel group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white/90 p-3 sm:p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-amber-500 hover:shadow-md dark:border-white/5 dark:bg-slate-900/40 dark:shadow-none dark:hover:border-amber-400/35 dark:hover:shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-xl border border-stone-200 bg-stone-100 text-amber-600 transition group-hover:text-amber-700 dark:border-white/10 dark:bg-slate-950/80 dark:text-amber-200 dark:group-hover:text-amber-100">
                      <Disc3 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </div>
                    <span className="truncate rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
                      {song.genre}
                    </span>
                  </div>

                  <div className="mt-2.5 sm:mt-3">
                    <h3 className="line-clamp-1 text-xs sm:text-sm font-bold text-stone-900 transition group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-100">
                      {song.title}
                    </h3>
                    <p className="line-clamp-1 mt-0.5 text-[11px] sm:text-xs text-stone-500 dark:text-slate-400">
                      {song.originalArtist}
                    </p>
                    <p className="mt-1 text-[10px] sm:text-[11px] font-semibold text-amber-700 dark:font-medium dark:text-amber-200/90">
                      Quality: {song.quality}
                    </p>
                  </div>
                </div>

                <div className="mt-3 sm:mt-4 flex items-center justify-center border-t border-stone-100 pt-2.5 sm:pt-3 text-[11px] sm:text-xs text-stone-500 dark:border-white/5 dark:text-slate-400">
                  <button
                    type="button"
                    onClick={() => setSelectedSong(song)}
                    className="inline-flex items-center gap-1 font-semibold text-stone-900 transition hover:text-amber-600 dark:text-white dark:hover:text-amber-200"
                  >
                    <Download className="h-3 w-3 text-amber-600 dark:text-amber-300" />
                    Download
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mx-auto max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-slate-900/40">
            <p className="text-xs sm:text-sm text-stone-500 dark:text-slate-400">
              No tracks found matching &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-3 text-xs font-semibold text-amber-600 underline underline-offset-4 hover:text-amber-700 dark:text-amber-200 dark:hover:text-white"
            >
              Clear search
            </button>
          </div>
        )}

        {/* View All Button - only shown on homepage preview */}
        {!isPage && (
          <div className="mt-8 sm:mt-10 flex justify-center">
            <Link
              href="/songs"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-950 shadow-lg transition hover:bg-amber-300 hover:shadow-amber-400/20"
            >
              <Music2 className="h-4 w-4" />
              View All Edited Songs
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>

      {/* Modal Track Details */}
      {selectedSong && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-sm dark:bg-slate-950/80"
          onClick={() => setSelectedSong(null)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-amber-500/30 bg-white p-5 sm:p-6 shadow-2xl dark:border-amber-400/30 dark:bg-slate-900/95"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedSong(null)}
              aria-label="Close dialog"
              className="absolute right-4 top-4 rounded-lg border border-stone-200 bg-stone-100 p-1.5 text-stone-500 transition hover:border-amber-500 hover:text-stone-900 dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-400 dark:hover:border-amber-400/30 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header info */}
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-stone-100 text-amber-600 dark:border-white/10 dark:bg-slate-950/80 dark:text-amber-200">
                <Disc3 className="h-5 w-5" />
              </div>
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
                {selectedSong.genre}
              </span>
            </div>

            {/* Song details */}
            <div className="mt-4 space-y-1.5">
              <h3 className="text-lg sm:text-xl font-extrabold text-stone-900 break-words dark:text-white">
                {selectedSong.title}
              </h3>
              <p className="text-sm font-medium text-stone-600 break-words dark:text-slate-300">
                {selectedSong.originalArtist}
              </p>
              <div className="pt-2">
                <span className="inline-block rounded-md border border-stone-200 bg-stone-100 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:border-white/10 dark:bg-slate-950/70 dark:font-medium dark:text-amber-200/90">
                  Quality: {selectedSong.quality}
                </span>
              </div>
            </div>

            {/* CTA Download button */}
            <div className="mt-6">
              {sanitizeExternalUrl(selectedSong.link) ? (
                <a
                  href={sanitizeExternalUrl(selectedSong.link) || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-950 shadow-md transition hover:bg-amber-300 hover:shadow-amber-400/20"
                >
                  <Download className="h-4 w-4" />
                  Download Track
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span className="flex w-full items-center justify-center rounded-xl border border-stone-200 bg-stone-100 px-4 py-3 text-xs font-semibold text-stone-500 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-400">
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
