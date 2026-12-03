'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Camera, Maximize2, X } from 'lucide-react';
import { createClient } from '@/src/lib/supabase/client';
import { sanitizeImageUrl } from '@/src/lib/url.mjs';

export interface StagePhoto {
  id: string;
  imageUrl: string;
}

interface StageArchiveProps {
  isPage?: boolean;
  initialPhotos?: StagePhoto[];
}

function StagePhotoCard({
  photo,
  featured = false,
  onSelect,
}: {
  photo: StagePhoto;
  featured?: boolean;
  onSelect: () => void;
}) {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label="View photo in full size"
      className={`group relative w-full overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] transition-colors duration-200 hover:border-[var(--accent-border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-border)] cursor-pointer ${
        featured ? 'aspect-[4/5] md:aspect-auto md:h-full md:min-h-[420px]' : 'aspect-[3/4]'
      }`}
    >
      {!imageLoaded && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[var(--surface-muted)] animate-pulse">
          <Camera className="h-5 w-5 text-[var(--muted)] opacity-50" />
        </div>
      )}

      <Image
        src={photo.imageUrl}
        alt="DJ CANKZ Stage Performance"
        fill
        unoptimized
        sizes={
          featured
            ? '(max-width: 768px) 100vw, 50vw'
            : '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px'
        }
        onLoad={() => setImageLoaded(true)}
        className={`object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
          imageLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div className="absolute inset-0 bg-black/0 transition-colors duration-200 group-hover:bg-black/20 z-10" />
      <div className="absolute bottom-3 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-[#0A0A0A]/75 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <Maximize2 className="h-3.5 w-3.5 text-[#D6C39E]" />
      </div>
    </button>
  );
}

export default function StageArchive({ isPage = false, initialPhotos = [] }: StageArchiveProps) {
  const [photos, setPhotos] = useState<StagePhoto[]>(initialPhotos);
  const [loading, setLoading] = useState(initialPhotos.length === 0);
  const [selectedPhoto, setSelectedPhoto] = useState<StagePhoto | null>(null);

  useEffect(() => {
    if (initialPhotos.length > 0) {
      return;
    }

    const fetchPhotos = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('stage_photos')
          .select('*')
          .order('sort_order', { ascending: true });

        if (data && data.length > 0) {
          setPhotos(
            data
              .map((d) => {
                const safeUrl = sanitizeImageUrl(d.image_url || d.imageUrl);
                return safeUrl ? { id: d.id, imageUrl: safeUrl } : null;
              })
              .filter((p): p is StagePhoto => p !== null)
          );
        }
      } catch {
        // Fallback gracefully
      } finally {
        setLoading(false);
      }
    };

    fetchPhotos();
  }, [initialPhotos]);

  useEffect(() => {
    if (selectedPhoto) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedPhoto]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPhoto(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const useBento = !isPage && photos.length >= 5;
  const displayedPhotos = isPage ? photos : useBento ? photos.slice(0, 5) : photos.slice(0, 4);

  return (
    <section
      id="stage-archive"
      className={`border-b border-[var(--hairline)] ${
        isPage ? 'pt-6 pb-16 sm:pt-8 sm:pb-24' : 'py-14 sm:py-20'
      } scroll-mt-16`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col gap-3 border-b border-[var(--hairline)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-tone)]">
              {isPage ? 'Full Visual Catalogue' : 'Live Moments'}
            </span>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
              Stage Archive
            </h1>
          </div>
          <p className="max-w-md text-xs sm:text-sm text-[var(--muted)] sm:text-right">
            Raw booth energy, crowd connection, and stage presence captured across recent sets.
          </p>
        </div>

        {/* Gallery Content */}
        <div className="mt-6 sm:mt-8">
          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
              {Array.from({ length: isPage ? 8 : 4 }).map((_, idx) => (
                <div
                  key={`stage-skel-${idx}`}
                  className="aspect-[3/4] w-full rounded-2xl border border-[var(--hairline)] bg-[var(--surface-muted)] animate-pulse"
                />
              ))}
            </div>
          ) : displayedPhotos.length > 0 ? (
            useBento ? (
              /* Asymmetric 1 + 4 Editorial Bento (Zero head-cropping portrait ratios) */
              <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-12">
                <div className="md:col-span-6">
                  <StagePhotoCard
                    photo={displayedPhotos[0]}
                    featured={true}
                    onSelect={() => setSelectedPhoto(displayedPhotos[0])}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 sm:gap-4 md:col-span-6">
                  {displayedPhotos.slice(1, 5).map((photo) => (
                    <StagePhotoCard
                      key={photo.id}
                      photo={photo}
                      onSelect={() => setSelectedPhoto(photo)}
                    />
                  ))}
                </div>
              </div>
            ) : (
              /* Clean Responsive Portrait Grid (2 cols mobile, 3-4 cols tablet/desktop) */
              <div
                className={`grid grid-cols-2 gap-3 sm:gap-4 ${
                  isPage ? 'md:grid-cols-3 lg:grid-cols-4' : 'md:grid-cols-4'
                }`}
              >
                {displayedPhotos.map((photo) => (
                  <StagePhotoCard
                    key={photo.id}
                    photo={photo}
                    onSelect={() => setSelectedPhoto(photo)}
                  />
                ))}
              </div>
            )
          ) : (
            <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-10 text-center">
              <Camera className="mx-auto mb-2.5 h-6 w-6 text-[var(--muted)]" />
              <p className="text-xs sm:text-sm text-[var(--muted)]">
                Stage photos have not been uploaded yet.
              </p>
            </div>
          )}
        </div>

        {/* View All CTA on Homepage */}
        {!isPage && (
          <div className="mt-7 sm:mt-8 flex justify-center sm:justify-end">
            <Link
              href="/gallery"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[var(--cta-bg)] px-5 py-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[var(--cta-fg)] transition-colors hover:bg-[var(--cta-hover)]"
            >
              View All Stage Photos
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {selectedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setSelectedPhoto(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedPhoto(null)}
            aria-label="Close photo preview"
            className="absolute right-4 top-4 sm:right-6 sm:top-6 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#141413] text-white transition hover:border-[#D6C39E] hover:text-[#D6C39E] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            className="relative h-[82vh] w-full max-w-3xl overflow-hidden rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={selectedPhoto.imageUrl}
              alt="DJ CANKZ Stage Performance Full View"
              fill
              unoptimized
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
