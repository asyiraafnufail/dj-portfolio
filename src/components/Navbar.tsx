'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import logoDj from '../../aset/logodj.png';
import ThemeToggle from './ThemeToggle';

const navLinks = [
  { name: 'Sound', href: '#genres' },
  { name: 'Venues', href: '#experience' },
  { name: 'Archive', href: '#stage-archive' },
  { name: 'Mixtapes', href: '#mixtapes' },
  { name: 'Edits', href: '#edited-songs' },
  { name: 'Press Kit', href: '#assets-file' },
  { name: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const isPast = window.scrollY > 16;
      setScrolled((prev) => (prev !== isPast ? isPast : prev));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Restore anchor scroll when returning from /songs or /gallery
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const hash = window.location.hash;
      const target = document.querySelector(hash);
      if (target) {
        setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
    }
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setIsOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
      window.history.pushState(null, '', href);
    } else {
      router.push('/' + href);
    }
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 sm:top-4 z-50 px-3 sm:px-6">
      <div
        className={`pointer-events-auto mx-auto max-w-6xl rounded-full border px-3.5 py-2 sm:px-5 sm:py-2.5 transition-all duration-200 ${
          scrolled || isOpen
            ? 'border-[var(--hairline-strong)] bg-[#FAF9F5]/92 shadow-sm backdrop-blur-md dark:bg-[#111110]/92'
            : 'border-[var(--hairline)] bg-[#FAF9F5]/80 backdrop-blur-md dark:bg-[#0A0A0A]/80'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <a
            href="#hero-about"
            onClick={(e) => handleNavClick(e, '#hero-about')}
            className="flex shrink-0 items-center gap-2.5"
          >
            <div className="relative flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--accent-border)] bg-[#0A0A0A]">
              <Image
                src={logoDj}
                alt="Logo CANKZ"
                fill
                sizes="36px"
                className="object-cover"
                priority
              />
            </div>
            <span className="font-display text-base sm:text-lg font-bold tracking-[0.16em] text-[var(--foreground)]">
              CANKZ
            </span>
          </a>

          <nav className="hidden items-center gap-6 lg:flex">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
              >
                {link.name}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <ThemeToggle />
            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, '#contact')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cta-bg)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--cta-fg)] transition-colors hover:bg-[var(--cta-hover)]"
            >
              Book Event
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface)] text-[var(--foreground)] transition-colors hover:border-[var(--accent-border)] cursor-pointer"
              aria-label="Toggle navigation"
            >
              {isOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="pointer-events-auto mx-auto mt-2 max-w-6xl rounded-2xl border border-[var(--hairline-strong)] bg-[var(--surface)] p-4 shadow-xl lg:hidden">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="flex items-center rounded-xl border border-transparent px-3 py-2.5 text-sm font-medium text-[var(--foreground)] transition-colors hover:border-[var(--hairline)] hover:bg-[var(--surface-muted)]"
              >
                <span>{link.name}</span>
              </a>
            ))}
          </div>
          <div className="mt-3 border-t border-[var(--hairline)] pt-3">
            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, '#contact')}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--cta-bg)] py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--cta-fg)] transition-colors hover:bg-[var(--cta-hover)]"
            >
              Book Event
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
