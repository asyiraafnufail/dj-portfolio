import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import StageArchive from '@/src/components/StageArchive';
import ThemeToggle from '@/src/components/ThemeToggle';

export const metadata: Metadata = {
  title: 'Stage Archive & Photos | CANKZ',
  description: 'Live performance photos, booth moments, and stage presence of DJ CANKZ.',
};

export default function GalleryPage() {
  return (
    <main className="flex min-h-screen flex-col bg-[var(--background)] text-[var(--foreground)] transition-colors duration-200">
      {/* Subpage Editorial Navigation */}
      <nav aria-label="Breadcrumb" className="pt-6 sm:pt-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link
                href="/#stage-archive"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--hairline-strong)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--foreground)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent-tone)]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[var(--accent-tone)]" />
                Back to Home
              </Link>
              <div className="hidden sm:flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
                <Link href="/" className="hover:text-[var(--foreground)] transition-colors">
                  CANKZ
                </Link>
                <span>/</span>
                <span className="text-[var(--accent-tone)]">Stage Archive</span>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Full Gallery Catalogue */}
      <div className="flex-1">
        <StageArchive isPage={true} />
      </div>

      {/* Minimal Editorial Footer */}
      <footer className="py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-[var(--muted)] sm:flex-row sm:px-6 lg:px-8">
          <span className="font-display font-bold tracking-[0.16em] text-[var(--foreground)]">
            CANKZ
          </span>
          <p className="font-mono text-[11px]">© 2026 CANKZ. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
