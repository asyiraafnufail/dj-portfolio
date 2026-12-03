'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, Play, Youtube } from 'lucide-react';
import { createClient } from '@/src/lib/supabase/client';
import { sanitizeExternalUrl, sanitizeYouTubeEmbedUrl } from '@/src/lib/url.mjs';

interface Mixtape {
  id: string;
  title: string;
  embedUrl: string;
  youtubeUrl: string;
}

const mixtapes: Mixtape[] = [
  {
    id: '1',
    title: 'CANKZ - 2016 VIBES',
    embedUrl: 'https://www.youtube.com/embed/CWrGE1BF-do',
    youtubeUrl: 'https://youtu.be/CWrGE1BF-do?si=ZHoiYlz3_DCcWfo_',
  },
  {
    id: '2',
    title: 'CANKZ - INDOBOUNCE Mixtape',
    embedUrl: 'https://www.youtube.com/embed/UshDWwMbQPo',
    youtubeUrl: 'https://youtu.be/UshDWwMbQPo?si=9NI75xO6G9rsIpKc',
  },
];

function extractYouTubeId(embedUrl: string): string | null {
  try {
    const parsed = new URL(embedUrl);
    const parts = parsed.pathname.split('/').filter(Boolean);
    const embedIdx = parts.indexOf('embed');
    if (embedIdx !== -1 && parts[embedIdx + 1]) {
      return parts[embedIdx + 1];
    }
  } catch {
    // ignore
  }
  return null;
}

function buildAutoplayEmbedUrl(embedUrl: string): string {
  try {
    const parsed = new URL(embedUrl);
    parsed.searchParams.set('autoplay', '1');
    parsed.searchParams.set('rel', '0');
    return parsed.toString();
  } catch {
    return embedUrl;
  }
}

function MixtapeCard({ mixtape }: { mixtape: Mixtape }) {
  const [playing, setPlaying] = useState(false);
  const videoId = extractYouTubeId(mixtape.embedUrl);
  const [thumbSrc, setThumbSrc] = useState<string | null>(
    videoId ? `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg` : null
  );

  return (
    <div className="editorial-card flex flex-col justify-between rounded-2xl p-4 sm:p-5 space-y-3.5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-base sm:text-lg font-bold text-[var(--foreground)] line-clamp-2">
          {mixtape.title}
        </h3>
      </div>

      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[var(--hairline)] bg-[#0A0A0A]">
        {playing || !thumbSrc ? (
          <iframe
            width="100%"
            height="100%"
            src={playing ? buildAutoplayEmbedUrl(mixtape.embedUrl) : mixtape.embedUrl}
            title={mixtape.title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play ${mixtape.title}`}
            className="group relative h-full w-full overflow-hidden text-left focus:outline-none cursor-pointer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={thumbSrc}
              alt={mixtape.title}
              loading="lazy"
              decoding="async"
              onError={() => {
                if (videoId && thumbSrc.includes('maxresdefault')) {
                  setThumbSrc(`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`);
                } else {
                  setThumbSrc(null);
                }
              }}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10 transition-colors duration-200 group-hover:bg-black/40" />

            {/* Champagne Brass Play Trigger */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border border-[#D6C39E]/60 bg-[#0A0A0A]/80 text-[#D6C39E] shadow-xl transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#D6C39E] group-hover:text-[#0A0A0A]">
                <Play className="h-5 w-5 sm:h-6 sm:w-6 translate-x-0.5 fill-current" />
              </div>
            </div>

            <div className="absolute bottom-3 left-3 z-10 rounded-md border border-white/15 bg-[#0A0A0A]/75 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#D6C39E]">
              Click to Stream Set
            </div>
          </button>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-[var(--hairline)] pt-3 text-xs">
        <span className="font-mono uppercase tracking-wider text-[var(--muted)]">
          YouTube Session
        </span>
        <a
          href={mixtape.youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-[var(--foreground)] transition-colors hover:text-[var(--accent-tone)]"
        >
          Watch on YouTube
          <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent-tone)]" />
        </a>
      </div>
    </div>
  );
}

export default function YouTubePlayer() {
  const [mixtapeList, setMixtapeList] = useState<Mixtape[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMixtapes = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('mixtapes')
          .select('*')
          .order('sort_order', { ascending: true });

        if (data && data.length > 0) {
          const validMixtapes = data
            .map((d) => {
              const safeEmbed = sanitizeYouTubeEmbedUrl(d.embed_url);
              const safeYoutube = sanitizeExternalUrl(d.youtube_url) || safeEmbed;
              if (!safeEmbed || !safeYoutube) return null;
              return {
                id: d.id,
                title: d.title,
                embedUrl: safeEmbed,
                youtubeUrl: safeYoutube,
              };
            })
            .filter((item): item is Mixtape => item !== null);
          setMixtapeList(validMixtapes.length > 0 ? validMixtapes : mixtapes);
        } else {
          setMixtapeList(mixtapes);
        }
      } catch {
        setMixtapeList(mixtapes);
      } finally {
        setLoading(false);
      }
    };

    fetchMixtapes();
  }, []);

  return (
    <section
      id="mixtapes"
      className="border-b border-[var(--hairline)] py-14 sm:py-20 scroll-mt-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col gap-2 border-b border-[var(--hairline)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-tone)]">
              Recorded Sets
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
              Mixtapes &amp; Live Sessions
            </h2>
          </div>
          <p className="max-w-md text-xs sm:text-sm text-[var(--muted)] sm:text-right">
            Full-length recorded sets and live booth sessions streaming on YouTube.
          </p>
        </div>

        {/* 2-Column Video Showcase on Tablet/Desktop */}
        <div className="mt-6 sm:mt-8 grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
          {loading
            ? Array.from({ length: 2 }).map((_, idx) => (
                <div
                  key={`mixtape-skel-${idx}`}
                  className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-4 sm:p-5 animate-pulse space-y-3.5"
                >
                  <div className="h-5 w-2/3 rounded bg-[var(--surface-muted)]" />
                  <div className="aspect-video w-full rounded-xl bg-[var(--surface-muted)] flex items-center justify-center">
                    <Youtube className="h-8 w-8 text-[var(--muted)] opacity-30" />
                  </div>
                  <div className="h-4 w-32 rounded bg-[var(--surface-muted)]" />
                </div>
              ))
            : mixtapeList.map((mixtape) => (
                <MixtapeCard key={mixtape.id} mixtape={mixtape} />
              ))}
        </div>
      </div>
    </section>
  );
}
