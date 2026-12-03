'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import { createClient } from '@/src/lib/supabase/client';

const socials = [
  { name: 'Instagram', href: 'https://instagram.com/rafacankz', label: '@rafacankz' },
  {
    name: 'SoundCloud',
    href: 'https://soundcloud.com/cankz-685282173?utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing',
    label: 'CANKZ',
  },
  { name: 'TikTok', href: 'https://tiktok.com/@rafanuf', label: '@rafanuf' },
  {
    name: 'YouTube',
    href: 'https://youtube.com/@rafacankz?si=iylGlp16BNvfYxqo',
    label: '@rafacankz',
  },
];

export default function Contact() {
  const [settings, setSettings] = useState({
    whatsapp_number: '628174957733',
    whatsapp_message: 'Hi CANKZ, I want to book an event.',
    booking_email: 'contactcankz@gmail.com',
    location: 'Sleman, Yogyakarta',
  });

  const [form, setForm] = useState({
    name: '',
    eventDate: '',
    venue: '',
    notes: '',
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('site_settings')
          .select('whatsapp_number, whatsapp_message, booking_email, location')
          .limit(1)
          .maybeSingle();

        if (data) {
          setSettings((prev) => ({
            whatsapp_number: data.whatsapp_number || prev.whatsapp_number,
            whatsapp_message: data.whatsapp_message || prev.whatsapp_message,
            booking_email: data.booking_email || prev.booking_email,
            location: data.location || prev.location,
          }));
        }
      } catch {
        // Fallback to defaults
      }
    };

    fetchSettings();
  }, []);

  const cleanWaNumber = settings.whatsapp_number.replace(/\D/g, '');

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = form.name.trim()
      ? `Hi DJ CANKZ, I'm ${form.name.trim()}. Inquiring about performance booking for:\n` +
        `- Event Date: ${form.eventDate || '-'}\n` +
        `- Venue / Location: ${form.venue || '-'}\n` +
        (form.notes ? `- Notes: ${form.notes}\n` : '') +
        `Please share your availability and technical rider. Thank you!`
      : settings.whatsapp_message;

    const url = `https://wa.me/${cleanWaNumber}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const defaultWaUrl = `https://wa.me/${cleanWaNumber}?text=${encodeURIComponent(settings.whatsapp_message)}`;
  const displayWaNumber = settings.whatsapp_number.startsWith('+')
    ? settings.whatsapp_number
    : `+${settings.whatsapp_number}`;

  return (
    <section id="contact" className="pt-14 pb-12 sm:pt-20 sm:pb-16 scroll-mt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col gap-2 border-b border-[var(--hairline)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-tone)]">
              Booking Desk
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
              Get In Touch &amp; Bookings
            </h2>
          </div>
          <p className="max-w-md text-xs sm:text-sm text-[var(--muted)] sm:text-right">
            Available for clubs, private parties, rooftop sessions, corporate events &amp; weddings — response within 24 hours.
          </p>
        </div>

        {/* 2-Column Side-by-Side Booking Desk on Desktop */}
        <div className="mt-6 sm:mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-8">
          {/* Left: Structured WhatsApp Inquiry Form */}
          <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-7 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-4">
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--foreground)]">
                  Quick Booking Inquiry
                </h3>
                <p className="mt-0.5 text-xs text-[var(--muted)]">
                  Generates a structured booking brief directly in WhatsApp.
                </p>
              </div>
              <MessageCircle className="h-5 w-5 shrink-0 text-[var(--accent-tone)]" />
            </div>

            <form onSubmit={handleBookingSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                    Organizer / Event Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Peggasus Club / Sarah"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-[var(--hairline-strong)] bg-[var(--background)] px-3.5 py-2.5 text-xs sm:text-sm text-[var(--foreground)] placeholder-[var(--muted)]/60 outline-none transition-colors focus:border-[var(--accent-border)]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                    Planned Event Date
                  </label>
                  <input
                    type="date"
                    value={form.eventDate}
                    onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                    className="w-full rounded-xl border border-[var(--hairline-strong)] bg-[var(--background)] px-3.5 py-2.5 text-xs sm:text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--accent-border)]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                  Venue / Event Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. Yogyakarta / Rooftop Session / Private Club"
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  className="w-full rounded-xl border border-[var(--hairline-strong)] bg-[var(--background)] px-3.5 py-2.5 text-xs sm:text-sm text-[var(--foreground)] placeholder-[var(--muted)]/60 outline-none transition-colors focus:border-[var(--accent-border)]"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                  Set Duration &amp; Genre Notes
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. 2-hour set, Commercial EDM, Afro House & UKG..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full resize-none rounded-xl border border-[var(--hairline-strong)] bg-[var(--background)] px-3.5 py-2.5 text-xs sm:text-sm text-[var(--foreground)] placeholder-[var(--muted)]/60 outline-none transition-colors focus:border-[var(--accent-border)]"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
                <span className="text-[11px] text-[var(--muted)]">
                  Opens directly in WhatsApp with pre-filled details.
                </span>
                <button
                  type="submit"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[var(--cta-bg)] px-5 py-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[var(--cta-fg)] transition-colors hover:bg-[var(--cta-hover)] cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send via WhatsApp
                </button>
              </div>
            </form>
          </div>

          {/* Right: Direct Desk & Social Index */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            {/* Direct Channels */}
            <div className="overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] divide-y divide-[var(--hairline)]">
              <a
                href={defaultWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-3 p-4 sm:p-5 transition-colors hover:bg-[var(--surface-muted)]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--hairline)] bg-[var(--background)] text-[var(--accent-tone)]">
                    <MessageCircle className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block font-mono text-[10px] uppercase tracking-widest text-[var(--muted)]">
                      Direct WhatsApp
                    </span>
                    <span className="block text-sm font-semibold text-[var(--foreground)] truncate">
                      {displayWaNumber}
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--muted)] transition-colors group-hover:text-[var(--accent-tone)]" />
              </a>

              <a
                href={`mailto:${settings.booking_email}`}
                className="group flex items-center justify-between gap-3 p-4 sm:p-5 transition-colors hover:bg-[var(--surface-muted)]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--hairline)] bg-[var(--background)] text-[var(--accent-tone)]">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block font-mono text-[10px] uppercase tracking-widest text-[var(--muted)]">
                      Booking Email
                    </span>
                    <span className="block text-sm font-semibold text-[var(--foreground)] truncate">
                      {settings.booking_email}
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--muted)] transition-colors group-hover:text-[var(--accent-tone)]" />
              </a>

              <div className="flex items-center gap-3.5 p-4 sm:p-5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--hairline)] bg-[var(--background)] text-[var(--accent-tone)]">
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-[var(--muted)]">
                    Home Base
                  </span>
                  <span className="block text-sm font-semibold text-[var(--foreground)]">
                    {settings.location}
                  </span>
                </div>
              </div>
            </div>

            {/* Social Directory */}
            <div className="overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[var(--surface)]">
              <div className="border-b border-[var(--hairline)] px-4 py-3 sm:px-5">
                <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--muted)]">
                  Official Channels
                </span>
              </div>
              <div className="grid grid-cols-2 divide-x divide-y divide-[var(--hairline)]">
                {socials.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col justify-between gap-1 p-3.5 sm:p-4 transition-colors hover:bg-[var(--surface-muted)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-semibold text-[var(--foreground)]">
                        {social.name}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[var(--muted)] transition-colors group-hover:text-[var(--accent-tone)]" />
                    </div>
                    <span className="font-mono text-xs text-[var(--muted)] truncate">
                      {social.label}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Minimal Editorial Footer */}
        <footer className="mt-14 sm:mt-20 flex flex-col items-center justify-between gap-3 border-t border-[var(--hairline)] pt-6 text-xs text-[var(--muted)] sm:flex-row">
          <div className="flex items-center gap-2.5">
            <span className="font-display font-bold tracking-[0.16em] text-[var(--foreground)]">
              CANKZ
            </span>
            <span>·</span>
            <span className="font-mono text-[11px] uppercase tracking-wider">
              Sleman, Yogyakarta
            </span>
          </div>
          <p className="font-mono text-[11px]">© 2026 CANKZ. All rights reserved.</p>
        </footer>
      </div>
    </section>
  );
}
