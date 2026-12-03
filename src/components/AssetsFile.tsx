'use client';

import { useEffect, useState } from 'react';
import { ExternalLink, FileText, FolderArchive, Image as ImageIcon, Sparkles } from 'lucide-react';
import { createClient } from '@/src/lib/supabase/client';
import { sanitizeExternalUrl } from '@/src/lib/url.mjs';

const assetSpecs = [
  {
    title: 'Electronic Press Kit (EPK)',
    desc: 'Full artist biography, sound profile, gig history, and technical / hospitality rider.',
    icon: FileText,
    format: 'PDF',
  },
  {
    title: 'High-Res Press Photos',
    desc: 'Official studio portraits and stage shots ready for event flyers and club lineups.',
    icon: ImageIcon,
    format: 'JPG / PNG',
  },
  {
    title: 'Official Artist Logos',
    desc: 'Transparent CANKZ wordmarks & visual assets for LED walls and promotional posters.',
    icon: Sparkles,
    format: 'PNG / MP4',
  },
];

export default function AssetsFile() {
  const [driveUrl, setDriveUrl] = useState(
    'https://drive.google.com/drive/folders/1xBZMS4b2Qhd0a0qb-IdmIKTD8HG1-fbz?usp=drive_link'
  );

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from('site_settings')
      .select('google_drive_url')
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        const safeDriveUrl = sanitizeExternalUrl(data?.google_drive_url);
        if (safeDriveUrl) {
          setDriveUrl(safeDriveUrl);
        }
      });
  }, []);

  return (
    <section
      id="assets-file"
      className="border-b border-[var(--hairline)] py-14 sm:py-20 scroll-mt-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col gap-2 border-b border-[var(--hairline)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-tone)]">
              Press Kit &amp; Media
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
              Promoter Assets File
            </h2>
          </div>
          <p className="max-w-md text-xs sm:text-sm text-[var(--muted)] sm:text-right">
            Official media package for event organizers, art directors, and club promoters.
          </p>
        </div>

        {/* Asymmetric 2-Column Spec Sheet + Drive Vault */}
        <div className="mt-6 sm:mt-8 grid grid-cols-1 gap-4 md:grid-cols-12">
          {/* Spec Sheet List */}
          <div className="overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] divide-y divide-[var(--hairline)] md:col-span-7">
            {assetSpecs.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start justify-between gap-4 p-4 sm:p-5"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--hairline)] bg-[var(--background)] text-[var(--accent-tone)]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--foreground)]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[var(--muted)]">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] sm:text-xs font-medium text-[var(--accent-tone)]">
                    {item.format}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Official Cloud Vault Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--accent-border)] bg-[var(--surface)] p-5 sm:p-7 md:col-span-5">
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-tone)]">
                <FolderArchive className="h-5 w-5" />
              </div>
              <span className="mt-4 block font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent-tone)]">
                Cloud Media Folder
              </span>
              <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[var(--foreground)]">
                Download Promotional Package
              </h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[var(--muted)]">
                Direct access to the verified Google Drive folder containing press photos, transparent logos, and technical rider documents.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-[var(--hairline)]">
              <a
                href={driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--cta-bg)] px-5 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[var(--cta-fg)] transition-colors hover:bg-[var(--cta-hover)]"
              >
                <FolderArchive className="h-4 w-4" />
                Open Google Drive
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
