'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Activity,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Disc3,
  ExternalLink,
  Flame,
  FolderArchive,
  LogOut,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
  Youtube,
} from 'lucide-react';
import { createClient } from '@/src/lib/supabase/client';
import { sanitizeExternalUrl, sanitizeImageUrl, sanitizeYouTubeEmbedUrl } from '@/src/lib/url.mjs';
import ThemeToggle from '@/src/components/ThemeToggle';

type Tab = 'songs' | 'mixtapes' | 'venues' | 'genres' | 'gallery' | 'settings';

const QUALITY_OPTIONS = [
  { label: 'WAV', value: 'WAV' },
  { label: 'MP3 (320Kbps)', value: 'MP3 (320Kbps)' },
];

const VENUE_ICON_OPTIONS = [
  { label: 'Bar / Wine', value: 'Wine' },
  { label: 'Lounge / Martini', value: 'Martini' },
  { label: 'Coffee Shop', value: 'Coffee' },
  { label: 'Billiard / Club', value: 'CircleDot' },
  { label: 'Gym / Sport', value: 'Dumbbell' },
];

const GENRE_ICON_OPTIONS = [
  { label: 'Zap (Energy / Electronic)', value: 'Zap' },
  { label: 'Disc (House / Techno)', value: 'Disc' },
  { label: 'Waves (Afro / Bounce)', value: 'Waves' },
  { label: 'Radio (R&B / Breakbeat)', value: 'Radio' },
  { label: 'CircleDot (Amapiano / Club)', value: 'CircleDot' },
];

function CustomSelect({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (val: string) => void;
  options: { label: string; value: string }[];
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find((o) => o.value === value);

  return (
    <div ref={ref} className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-left text-xs sm:text-sm text-stone-900 outline-none transition focus:border-amber-500 cursor-pointer dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:focus:border-amber-400/50"
      >
        <span className="truncate">{selectedOption ? selectedOption.label : placeholder || value}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-stone-400 transition-transform duration-200 dark:text-slate-400 ${
            open ? 'rotate-180 text-amber-600 dark:text-amber-300' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-56 overflow-y-auto rounded-xl border border-stone-200 bg-white p-1 shadow-2xl backdrop-blur-md dark:border-amber-400/25 dark:bg-slate-900">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-xs sm:text-sm transition text-left ${
                opt.value === value
                  ? 'bg-amber-500/15 font-semibold text-amber-700 dark:bg-amber-400/15 dark:text-amber-200'
                  : 'text-stone-700 hover:bg-stone-100 hover:text-stone-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
              }`}
            >
              <span>{opt.label}</span>
              {opt.value === value && <Check className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface Venue {
  id: string;
  name: string;
  city: string;
  icon: string;
  tone: string;
  sort_order: number;
}

interface Genre {
  id: string;
  title: string;
  icon: string;
  tone: string;
  sort_order: number;
}

interface Mixtape {
  id: string;
  title: string;
  embed_url: string;
  youtube_url: string;
  border: string;
  sort_order: number;
}

interface EditedSong {
  id: string;
  title: string;
  original_artist: string;
  genre: string;
  quality: string;
  link: string;
  border: string;
  sort_order: number;
}

interface SiteSettings {
  id: string;
  google_drive_url: string;
  whatsapp_number: string;
  whatsapp_message: string;
  booking_email: string;
  location: string;
  hero_image_url?: string;
}

interface StagePhotoItem {
  id: string;
  image_url: string;
  sort_order: number;
  created_at?: string;
}

function generateUploadFileName(ext: string, prefix?: string) {
  const head = prefix ? `${prefix}-` : '';
  return `${head}${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;
}

export default function AdminPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [activeTab, setActiveTab] = useState<Tab>('songs');
  const [notice, setNotice] = useState<string | null>(null);

  // Data states
  const [songs, setSongs] = useState<EditedSong[]>([]);
  const [mixtapes, setMixtapes] = useState<Mixtape[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [photos, setPhotos] = useState<StagePhotoItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({
    id: 'general',
    google_drive_url: '',
    whatsapp_number: '',
    whatsapp_message: '',
    booking_email: '',
    location: '',
    hero_image_url: '',
  });

  // Gallery form state
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Hero About Photo state
  const heroFileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingHero, setUploadingHero] = useState(false);

  // New item form states
  const [newSong, setNewSong] = useState({
    title: '',
    original_artist: '',
    genre: 'Commercial EDM',
    quality: 'WAV',
    link: '',
  });

  const [newMixtape, setNewMixtape] = useState({
    title: '',
    embed_url: '',
    youtube_url: '',
  });

  const [newVenue, setNewVenue] = useState({
    name: '',
    city: 'Yogyakarta',
    icon: 'Coffee',
  });

  const [newGenre, setNewGenre] = useState({
    title: '',
    icon: 'Disc',
  });

  // Edit states
  const [editingSong, setEditingSong] = useState<EditedSong | null>(null);
  const [editingMixtape, setEditingMixtape] = useState<Mixtape | null>(null);
  const [editingVenue, setEditingVenue] = useState<Venue | null>(null);
  const [editingGenre, setEditingGenre] = useState<Genre | null>(null);

  const moveItem = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    if (activeTab === 'songs') {
      if (targetIndex < 0 || targetIndex >= songs.length) return;
      const next = [...songs];
      const [item] = next.splice(index, 1);
      next.splice(targetIndex, 0, item);
      const updated = next.map((s, i) => ({ ...s, sort_order: i + 1 }));
      setSongs(updated);
      await Promise.all(
        updated.map((s) => supabase.from('edited_songs').update({ sort_order: s.sort_order }).eq('id', s.id))
      );
      showNotice('Order updated!');
    } else if (activeTab === 'mixtapes') {
      if (targetIndex < 0 || targetIndex >= mixtapes.length) return;
      const next = [...mixtapes];
      const [item] = next.splice(index, 1);
      next.splice(targetIndex, 0, item);
      const updated = next.map((m, i) => ({ ...m, sort_order: i + 1 }));
      setMixtapes(updated);
      await Promise.all(
        updated.map((m) => supabase.from('mixtapes').update({ sort_order: m.sort_order }).eq('id', m.id))
      );
      showNotice('Order updated!');
    } else if (activeTab === 'venues') {
      if (targetIndex < 0 || targetIndex >= venues.length) return;
      const next = [...venues];
      const [item] = next.splice(index, 1);
      next.splice(targetIndex, 0, item);
      const updated = next.map((v, i) => ({ ...v, sort_order: i + 1 }));
      setVenues(updated);
      await Promise.all(
        updated.map((v) => supabase.from('venues').update({ sort_order: v.sort_order }).eq('id', v.id))
      );
      showNotice('Order updated!');
    } else if (activeTab === 'genres') {
      if (targetIndex < 0 || targetIndex >= genres.length) return;
      const next = [...genres];
      const [item] = next.splice(index, 1);
      next.splice(targetIndex, 0, item);
      const updated = next.map((g, i) => ({ ...g, sort_order: i + 1 }));
      setGenres(updated);
      await Promise.all(
        updated.map((g) => supabase.from('genres').update({ sort_order: g.sort_order }).eq('id', g.id))
      );
      showNotice('Order updated!');
    } else if (activeTab === 'gallery') {
      if (targetIndex < 0 || targetIndex >= photos.length) return;
      const next = [...photos];
      const [item] = next.splice(index, 1);
      next.splice(targetIndex, 0, item);
      const updated = next.map((p, i) => ({ ...p, sort_order: i + 1 }));
      setPhotos(updated);
      await Promise.all(
        updated.map((p) => supabase.from('stage_photos').update({ sort_order: p.sort_order }).eq('id', p.id))
      );
      showNotice('Order updated!');
    }
  };

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const fetchData = useCallback(async () => {
    const [sRes, mRes, vRes, gRes, setRes, pRes] = await Promise.all([
      supabase.from('edited_songs').select('*').order('sort_order', { ascending: true }),
      supabase.from('mixtapes').select('*').order('sort_order', { ascending: true }),
      supabase.from('venues').select('*').order('sort_order', { ascending: true }),
      supabase.from('genres').select('*').order('sort_order', { ascending: true }),
      supabase.from('site_settings').select('*').limit(1).maybeSingle(),
      supabase.from('stage_photos').select('*').order('sort_order', { ascending: true }),
    ]);

    if (sRes.data) setSongs(sRes.data);
    if (mRes.data) setMixtapes(mRes.data);
    if (vRes.data) setVenues(vRes.data);
    if (gRes.data) setGenres(gRes.data);
    if (setRes.data) setSettings(setRes.data);
    if (pRes.data) setPhotos(pRes.data);
  }, [supabase]);

  useEffect(() => {
    queueMicrotask(() => {
      void fetchData();
    });
  }, [fetchData]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  // --- Edited Song Handlers ---
  const handleAddSong = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSong.title || !newSong.link) return;

    const safeLink = sanitizeExternalUrl(newSong.link);
    if (!safeLink) {
      alert('Download link must be a valid https:// URL.');
      return;
    }

    const { error } = await supabase.from('edited_songs').insert({
      title: newSong.title,
      original_artist: newSong.original_artist || 'Original',
      genre: newSong.genre,
      quality: newSong.quality,
      link: safeLink,
      border: 'border-amber-400/25',
      sort_order: songs.length + 1,
    });

    if (error) {
      alert(error.message);
    } else {
      setNewSong({ title: '', original_artist: '', genre: 'Commercial EDM', quality: 'WAV', link: '' });
      showNotice('Song added successfully!');
      fetchData();
    }
  };

  const handleDeleteSong = async (id: string) => {
    if (!confirm('Are you sure you want to delete this track?')) return;
    const { error } = await supabase.from('edited_songs').delete().eq('id', id);
    if (error) alert(error.message);
    else {
      showNotice('Song deleted.');
      setSongs(songs.filter((s) => s.id !== id));
    }
  };

  const handleUpdateSong = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSong) return;

    const safeLink = sanitizeExternalUrl(editingSong.link);
    if (!safeLink) {
      alert('Download link must be a valid https:// URL.');
      return;
    }

    const { error } = await supabase
      .from('edited_songs')
      .update({
        title: editingSong.title,
        original_artist: editingSong.original_artist,
        genre: editingSong.genre,
        quality: editingSong.quality,
        link: safeLink,
      })
      .eq('id', editingSong.id);

    if (error) alert(error.message);
    else {
      showNotice('Song updated successfully!');
      setEditingSong(null);
      fetchData();
    }
  };

  // --- Mixtape Handlers ---
  const handleAddMixtape = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMixtape.title || !newMixtape.embed_url) return;

    const safeEmbedUrl = sanitizeYouTubeEmbedUrl(newMixtape.embed_url);
    if (!safeEmbedUrl) {
      alert('Embed URL must be a valid YouTube embed URL (https://www.youtube.com/embed/...).');
      return;
    }

    const safeYoutubeUrl = newMixtape.youtube_url.trim()
      ? sanitizeExternalUrl(newMixtape.youtube_url)
      : safeEmbedUrl;
    if (!safeYoutubeUrl) {
      alert('YouTube URL must be a valid https:// URL.');
      return;
    }

    const { error } = await supabase.from('mixtapes').insert({
      title: newMixtape.title,
      embed_url: safeEmbedUrl,
      youtube_url: safeYoutubeUrl,
      border: 'border-amber-400/25',
      sort_order: mixtapes.length + 1,
    });

    if (error) alert(error.message);
    else {
      setNewMixtape({ title: '', embed_url: '', youtube_url: '' });
      showNotice('Mixtape added!');
      fetchData();
    }
  };

  const handleDeleteMixtape = async (id: string) => {
    if (!confirm('Delete this mixtape?')) return;
    const { error } = await supabase.from('mixtapes').delete().eq('id', id);
    if (error) alert(error.message);
    else {
      showNotice('Mixtape deleted.');
      setMixtapes(mixtapes.filter((m) => m.id !== id));
    }
  };

  const handleUpdateMixtape = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMixtape) return;

    const safeEmbedUrl = sanitizeYouTubeEmbedUrl(editingMixtape.embed_url);
    if (!safeEmbedUrl) {
      alert('Embed URL must be a valid YouTube embed URL (https://www.youtube.com/embed/...).');
      return;
    }

    const safeYoutubeUrl = editingMixtape.youtube_url.trim()
      ? sanitizeExternalUrl(editingMixtape.youtube_url)
      : safeEmbedUrl;
    if (!safeYoutubeUrl) {
      alert('YouTube URL must be a valid https:// URL.');
      return;
    }

    const { error } = await supabase
      .from('mixtapes')
      .update({
        title: editingMixtape.title,
        embed_url: safeEmbedUrl,
        youtube_url: safeYoutubeUrl,
      })
      .eq('id', editingMixtape.id);

    if (error) alert(error.message);
    else {
      showNotice('Mixtape updated successfully!');
      setEditingMixtape(null);
      fetchData();
    }
  };

  // --- Venue Handlers ---
  const handleAddVenue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVenue.name) return;

    const { error } = await supabase.from('venues').insert({
      name: newVenue.name,
      city: newVenue.city,
      icon: newVenue.icon,
      tone: 'border-slate-400/25',
      sort_order: venues.length + 1,
    });

    if (error) alert(error.message);
    else {
      setNewVenue({ name: '', city: 'Yogyakarta', icon: 'Coffee' });
      showNotice('Venue added!');
      fetchData();
    }
  };

  const handleDeleteVenue = async (id: string) => {
    if (!confirm('Delete this venue?')) return;
    const { error } = await supabase.from('venues').delete().eq('id', id);
    if (error) alert(error.message);
    else {
      showNotice('Venue deleted.');
      setVenues(venues.filter((v) => v.id !== id));
    }
  };

  const handleUpdateVenue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVenue) return;
    const { error } = await supabase
      .from('venues')
      .update({
        name: editingVenue.name,
        city: editingVenue.city,
        icon: editingVenue.icon,
      })
      .eq('id', editingVenue.id);

    if (error) alert(error.message);
    else {
      showNotice('Venue updated successfully!');
      setEditingVenue(null);
      fetchData();
    }
  };

  // --- Genre Handlers ---
  const handleAddGenre = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGenre.title) return;

    const { error } = await supabase.from('genres').insert({
      title: newGenre.title,
      icon: newGenre.icon,
      tone: 'border-amber-400/25',
      sort_order: genres.length + 1,
    });

    if (error) alert(error.message);
    else {
      setNewGenre({ title: '', icon: 'Disc' });
      showNotice('Genre added!');
      fetchData();
    }
  };

  const handleDeleteGenre = async (id: string) => {
    if (!confirm('Delete this genre?')) return;
    const { error } = await supabase.from('genres').delete().eq('id', id);
    if (error) alert(error.message);
    else {
      showNotice('Genre deleted.');
      setGenres(genres.filter((g) => g.id !== id));
    }
  };

  const handleUpdateGenre = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGenre) return;
    const { error } = await supabase
      .from('genres')
      .update({
        title: editingGenre.title,
        icon: editingGenre.icon,
      })
      .eq('id', editingGenre.id);

    if (error) alert(error.message);
    else {
      showNotice('Genre updated successfully!');
      setEditingGenre(null);
      fetchData();
    }
  };

  // --- Gallery Photo Handlers ---
  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhotoUrl.trim()) return;

    const safePhotoUrl = sanitizeImageUrl(newPhotoUrl);
    if (!safePhotoUrl) {
      alert('Photo URL must be a valid https:// URL.');
      return;
    }

    const maxOrder = photos.reduce((max, p) => Math.max(max, p.sort_order || 0), 0);
    const { error } = await supabase.from('stage_photos').insert({
      image_url: safePhotoUrl,
      sort_order: maxOrder + 1,
    });

    if (error) {
      alert(error.message);
    } else {
      setNewPhotoUrl('');
      showNotice('Photo added to gallery!');
      fetchData();
    }
  };

  const extractStorageFileName = (url: string, bucket = 'stage-photos'): string | null => {
    try {
      const marker = `/${bucket}/`;
      const idx = url.indexOf(marker);
      if (idx !== -1) {
        const pathWithQuery = url.substring(idx + marker.length);
        return decodeURIComponent(pathWithQuery.split('?')[0]);
      }
      if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('/')) {
        return decodeURIComponent(url.split('?')[0]);
      }
    } catch {
      // ignore
    }
    return null;
  };

  const handleDeletePhoto = async (photo: StagePhotoItem) => {
    if (!confirm('Delete this photo?')) return;

    // 1. Hapus file fisik dari Supabase Storage jika tersimpan di bucket
    const storagePath = extractStorageFileName(photo.image_url, 'stage-photos');
    if (storagePath) {
      const { data: removedData, error: storageError } = await supabase.storage
        .from('stage-photos')
        .remove([storagePath]);
      if (storageError) {
        console.error('Storage delete error:', storageError.message);
        alert(`Storage Warning: File gagal dihapus dari bucket (${storageError.message}). Cek Storage RLS Policy.`);
      } else if (!removedData || removedData.length === 0) {
        console.warn('Storage file not found or skipped by policy:', storagePath);
      }
    }

    // 2. Hapus row di database
    const { error } = await supabase.from('stage_photos').delete().eq('id', photo.id);
    if (error) alert(error.message);
    else {
      showNotice('Photo deleted from database & storage.');
      setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
    }
  };

  const isHeicFile = (file: File) => {
    return (
      file.name.match(/\.(heic|heif)$/i) !== null ||
      file.type === 'image/heic' ||
      file.type === 'image/heif'
    );
  };

  const convertHeicToBlob = async (file: File): Promise<Blob> => {
    // 1. Native createImageBitmap (Safari Mac & iOS)
    if (typeof window !== 'undefined' && 'createImageBitmap' in window) {
      try {
        const bitmap = await createImageBitmap(file);
        const canvas = document.createElement('canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(bitmap, 0, 0);
          const jpegBlob = await new Promise<Blob | null>((res) =>
            canvas.toBlob(res, 'image/jpeg', 0.85)
          );
          if (jpegBlob && jpegBlob.size > 0) return jpegBlob;
        }
      } catch {
        // Native HEIC decode unsupported, switch silently to heic2any
      }
    }

    // 2. Fallback via heic2any CDN (Chrome / Firefox / Edge)
    if (typeof window !== 'undefined') {
      const win = window as unknown as {
        heic2any?: (options: { blob: Blob; toType: string; quality: number }) => Promise<Blob | Blob[]>;
      };

      if (!win.heic2any) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js';
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('Gagal memuat library konversi HEIC'));
          document.head.appendChild(script);
        });
      }

      if (win.heic2any) {
        const converted = await win.heic2any({
          blob: file,
          toType: 'image/jpeg',
          quality: 0.85,
        });
        return Array.isArray(converted) ? converted[0] : converted;
      }
    }

    throw new Error('Format HEIC tidak dapat didecode browser.');
  };

  const compressImageForWeb = async (
    file: File
  ): Promise<{ blob: Blob; ext: string; contentType: string }> => {
    let sourceBlob: Blob = file;

    if (isHeicFile(file)) {
      showNotice('Mengonversi foto HEIC...');
      sourceBlob = await convertHeicToBlob(file);
    }

    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined') {
        return resolve({ blob: sourceBlob, ext: 'webp', contentType: 'image/webp' });
      }

      const img = document.createElement('img');
      const objectUrl = URL.createObjectURL(sourceBlob);

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        // Max 1200px cukup untuk Retina display 3x pada kartu portofolio max 420px
        const MAX_DIM = 1200;
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (width > MAX_DIM || height > MAX_DIM) {
          if (width > height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return resolve({ blob: sourceBlob, ext: 'jpg', contentType: 'image/jpeg' });
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        // Coba kompresi WebP; jika browser fallback ke PNG lossless raksasa (Safari), switch ke JPEG 0.78
        canvas.toBlob(
          (webpBlob) => {
            if (
              webpBlob &&
              webpBlob.type === 'image/webp' &&
              webpBlob.size < 700 * 1024
            ) {
              resolve({ blob: webpBlob, ext: 'webp', contentType: 'image/webp' });
            } else {
              canvas.toBlob(
                (jpgBlob) => {
                  if (jpgBlob && jpgBlob.size > 0) {
                    resolve({ blob: jpgBlob, ext: 'jpg', contentType: 'image/jpeg' });
                  } else {
                    resolve({ blob: sourceBlob, ext: 'jpg', contentType: 'image/jpeg' });
                  }
                },
                'image/jpeg',
                0.78
              );
            }
          },
          'image/webp',
          0.78
        );
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Gagal memproses gambar. Format tidak didukung browser.'));
      };

      img.src = objectUrl;
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      alert('File terlalu besar. Maksimal ukuran foto mentah adalah 20MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    setUploading(true);

    try {
      const { blob, ext, contentType } = await compressImageForWeb(file);
      const fileName = generateUploadFileName(ext);

      const { error: uploadError } = await supabase.storage
        .from('stage-photos')
        .upload(fileName, blob, { contentType, upsert: true });

      if (uploadError) {
        alert('Upload error: ' + uploadError.message + '\n\nTip: Pastikan bucket "stage-photos" sudah dibuat di Supabase Storage & diset Public.');
        setUploading(false);
        return;
      }

      const { data: publicUrlData } = supabase.storage.from('stage-photos').getPublicUrl(fileName);
      if (publicUrlData?.publicUrl) {
        setNewPhotoUrl(publicUrlData.publicUrl);
        const origKb = (file.size / 1024).toFixed(0);
        const compKb = (blob.size / 1024).toFixed(0);
        showNotice(`Foto terkompres (${origKb}KB → ${compKb}KB) & terupload!`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload gagal';
      alert('Error saat kompresi/upload: ' + msg);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      alert('File terlalu besar. Maksimal ukuran foto mentah adalah 20MB.');
      if (heroFileInputRef.current) heroFileInputRef.current.value = '';
      return;
    }
    setUploadingHero(true);

    try {
      const { blob, ext, contentType } = await compressImageForWeb(file);
      const fileName = generateUploadFileName(ext, 'hero');

      const { error: uploadError } = await supabase.storage
        .from('stage-photos')
        .upload(fileName, blob, { contentType, upsert: true });

      if (uploadError) {
        alert('Upload error: ' + uploadError.message + '\n\nTip: Pastikan bucket "stage-photos" diset Public.');
        setUploadingHero(false);
        return;
      }

      const { data: publicUrlData } = supabase.storage.from('stage-photos').getPublicUrl(fileName);
      if (publicUrlData?.publicUrl) {
        const url = publicUrlData.publicUrl;

        // Bersihkan foto hero lama di bucket agar tidak menumpuk
        if (settings.hero_image_url) {
          const oldPath = extractStorageFileName(settings.hero_image_url, 'stage-photos');
          if (oldPath && oldPath !== fileName) {
            await supabase.storage.from('stage-photos').remove([oldPath]);
          }
        }

        setSettings((prev) => ({ ...prev, hero_image_url: url }));

        // Ambil semua baris site_settings yang ada
        const { data: allSettings } = await supabase
          .from('site_settings')
          .select('id');

        let dbError: { message: string } | null = null;
        if (allSettings && allSettings.length > 0) {
          // Update SEMUA baris site_settings yang ada agar tidak ada row nyasar
          const results = await Promise.all(
            allSettings.map((s) =>
              supabase
                .from('site_settings')
                .update({
                  hero_image_url: url,
                })
                .eq('id', s.id)
            )
          );
          const failed = results.find((r) => r.error);
          if (failed) dbError = failed.error;
        } else {
          const { error } = await supabase
            .from('site_settings')
            .insert({
              hero_image_url: url,
            });
          dbError = error;
        }

        if (dbError) {
          console.error('Error saving hero_image_url:', dbError);
          alert('Gagal simpan URL ke database: ' + dbError.message);
        } else {
          try {
            localStorage.setItem('cankz_hero_image', url);
          } catch {
            // Storage unavailable
          }
          const origKb = (file.size / 1024).toFixed(0);
          const compKb = (blob.size / 1024).toFixed(0);
          showNotice(`Foto About tersimpan ke database (${origKb}KB → ${compKb}KB)!`);
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload gagal';
      alert('Error saat kompresi/upload foto About: ' + msg);
    } finally {
      setUploadingHero(false);
      if (heroFileInputRef.current) heroFileInputRef.current.value = '';
    }
  };

  const handleHeroReset = async () => {
    if (!confirm('Kembalikan foto Hero ke foto default bawaan?')) return;

    // Bersihkan file hero lama dari Supabase Storage jika ada
    if (settings.hero_image_url) {
      const storagePath = extractStorageFileName(settings.hero_image_url, 'stage-photos');
      if (storagePath) {
        await supabase.storage.from('stage-photos').remove([storagePath]);
      }
    }

    setSettings((prev) => ({ ...prev, hero_image_url: '' }));

    const { data: allSettings } = await supabase
      .from('site_settings')
      .select('id');

    if (allSettings && allSettings.length > 0) {
      await Promise.all(
        allSettings.map((s) =>
          supabase
            .from('site_settings')
            .update({
              hero_image_url: '',
            })
            .eq('id', s.id)
        )
      );
    }

    try {
      localStorage.removeItem('cankz_hero_image');
    } catch {
      // Storage unavailable
    }
    showNotice('Foto Hero dikembalikan ke default!');
  };

  // --- Settings Handler ---
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedDriveUrl = settings.google_drive_url.trim();
    const safeDriveUrl = trimmedDriveUrl ? sanitizeExternalUrl(trimmedDriveUrl) : '';
    if (trimmedDriveUrl && !safeDriveUrl) {
      alert('Google Drive URL must be a valid https:// URL.');
      return;
    }

    const { data: allSettings } = await supabase
      .from('site_settings')
      .select('id');

    const payload = {
      google_drive_url: safeDriveUrl || '',
      whatsapp_number: settings.whatsapp_number,
      whatsapp_message: settings.whatsapp_message,
      booking_email: settings.booking_email,
      location: settings.location,
      hero_image_url: settings.hero_image_url || '',
    };

    let saveError: { message: string } | null = null;
    if (allSettings && allSettings.length > 0) {
      const results = await Promise.all(
        allSettings.map((s) =>
          supabase
            .from('site_settings')
            .update(payload)
            .eq('id', s.id)
        )
      );
      const failed = results.find((r) => r.error);
      if (failed) saveError = failed.error;
    } else {
      const { error } = await supabase
        .from('site_settings')
        .insert(payload);
      saveError = error;
    }

    if (saveError) {
      alert('Gagal simpan settings: ' + saveError.message);
    } else {
      showNotice('Settings saved successfully!');
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 transition-colors duration-200 dark:bg-slate-950 dark:text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-stone-200/90 bg-stone-50/85 backdrop-blur-md dark:border-white/10 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-bold uppercase tracking-widest text-amber-700 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-200">
              CANKZ CMS
            </span>
            <span className="hidden text-xs text-stone-500 sm:inline dark:text-slate-400">Portfolio Admin</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 shadow-sm transition hover:border-amber-500 hover:text-amber-600 dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-300 dark:shadow-none dark:hover:border-amber-400/35 dark:hover:text-white"
            >
              Live Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-500/20 dark:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Notice Toast */}
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-white px-4 py-3 text-xs font-bold text-amber-700 shadow-xl dark:border-amber-400/40 dark:bg-slate-900 dark:text-amber-200">
          <Check className="h-4 w-4 text-amber-600 dark:text-amber-300" />
          {notice}
        </div>
      )}

      {/* Main Container */}
      <main className="mx-auto max-w-6xl px-4 pb-8 sm:px-6 sm:pb-12">
        {/* Navigation Tabs */}
        <div className="no-scrollbar mb-6 sm:mb-8 flex items-center gap-2 overflow-x-auto border-b border-stone-200 py-3.5 sm:py-4 dark:border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab('songs')}
            className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-bold whitespace-nowrap transition ${
              activeTab === 'songs'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'text-stone-600 hover:bg-stone-200/60 hover:text-stone-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white'
            }`}
          >
            <Disc3 className="h-4 w-4 shrink-0" />
            Edited Songs ({songs.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('mixtapes')}
            className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-bold whitespace-nowrap transition ${
              activeTab === 'mixtapes'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'text-stone-600 hover:bg-stone-200/60 hover:text-stone-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white'
            }`}
          >
            <Youtube className="h-4 w-4 shrink-0" />
            Mixtapes ({mixtapes.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('venues')}
            className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-bold whitespace-nowrap transition ${
              activeTab === 'venues'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'text-stone-600 hover:bg-stone-200/60 hover:text-stone-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white'
            }`}
          >
            <Flame className="h-4 w-4 shrink-0" />
            Venues ({venues.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('genres')}
            className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-bold whitespace-nowrap transition ${
              activeTab === 'genres'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'text-stone-600 hover:bg-stone-200/60 hover:text-stone-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white'
            }`}
          >
            <Activity className="h-4 w-4 shrink-0" />
            Genres ({genres.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('gallery')}
            className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-bold whitespace-nowrap transition ${
              activeTab === 'gallery'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'text-stone-600 hover:bg-stone-200/60 hover:text-stone-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white'
            }`}
          >
            <Camera className="h-4 w-4 shrink-0" />
            Gallery ({photos.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-bold whitespace-nowrap transition ${
              activeTab === 'settings'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'text-stone-600 hover:bg-stone-200/60 hover:text-stone-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white'
            }`}
          >
            <FolderArchive className="h-4 w-4 shrink-0" />
            Site Settings
          </button>
        </div>

        {/* Tab 1: EDITED SONGS */}
        {activeTab === 'songs' && (
          <div className="space-y-6 sm:space-y-8">
            {/* Add New Song Card */}
            <div className="glass-panel rounded-2xl border border-stone-200/90 bg-white/90 p-5 sm:p-6 shadow-sm dark:border-amber-400/25 dark:bg-slate-900/60 dark:shadow-xl">
              <h2 className="mb-4 text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2 dark:text-white">
                <Plus className="h-4 w-4 text-amber-600 dark:text-amber-300" /> Add New Edited Track
              </h2>
              <form onSubmit={handleAddSong} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Track Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Astaga Bercanda"
                    value={newSong.title}
                    onChange={(e) => setNewSong({ ...newSong, title: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Original Artist</label>
                  <input
                    type="text"
                    placeholder="e.g. Mingse, Akbar Chalay"
                    value={newSong.original_artist}
                    onChange={(e) => setNewSong({ ...newSong, original_artist: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Genre</label>
                  <input
                    type="text"
                    placeholder="e.g. Bounce / Afro House"
                    value={newSong.genre}
                    onChange={(e) => setNewSong({ ...newSong, genre: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Quality</label>
                  <CustomSelect
                    value={newSong.quality}
                    onChange={(val) => setNewSong({ ...newSong, quality: val })}
                    options={QUALITY_OPTIONS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Download / Google Drive Link</label>
                  <input
                    type="url"
                    required
                    placeholder="https://drive.google.com/..."
                    value={newSong.link}
                    onChange={(e) => setNewSong({ ...newSong, link: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3 mt-1 pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-5 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-300 shadow-md transition"
                  >
                    <Plus className="h-4 w-4" /> Save Track
                  </button>
                </div>
              </form>
            </div>

            {/* List Songs */}
            <div className="space-y-3.5 sm:space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1.5 border-b border-stone-200 dark:border-white/10">
                <h3 className="text-xs font-bold uppercase tracking-widest text-stone-500 dark:text-slate-400">Current Tracks ({songs.length})</h3>
                <span className="text-[11px] text-amber-700 dark:text-amber-200/80">
                  Use ▲▼ arrows to reorder
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {songs.map((song, index) => (
                  <div
                    key={song.id}
                    className="glass-panel flex items-center justify-between gap-3 rounded-2xl border border-stone-200/90 bg-white/90 p-3.5 shadow-sm transition duration-150 hover:border-amber-500 hover:shadow-md dark:border-white/10 dark:bg-slate-900/40 dark:shadow-none dark:hover:border-white/20"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex flex-col -space-y-0.5 shrink-0">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => moveItem(index, 'up')}
                          className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-amber-600 disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-stone-300 transition dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-amber-300 dark:disabled:hover:text-slate-500"
                          title="Move up"
                          aria-label="Move up"
                        >
                          <ChevronUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === songs.length - 1}
                          onClick={() => moveItem(index, 'down')}
                          className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-amber-600 disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-stone-300 transition dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-amber-300 dark:disabled:hover:text-slate-500"
                          title="Move down"
                          aria-label="Move down"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-bold text-stone-900 dark:text-white">{song.title}</span>
                          <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200 shrink-0">
                            {song.genre}
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 dark:text-slate-400 truncate">{song.original_artist}</p>
                        <p className="text-[11px] text-amber-700 dark:text-amber-200/80">Quality: {song.quality}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingSong(song)}
                        className="rounded-lg p-2 text-stone-400 hover:bg-amber-500/10 hover:text-amber-600 transition dark:text-slate-400 dark:hover:bg-amber-400/10 dark:hover:text-amber-300"
                        aria-label="Edit song"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSong(song.id)}
                        className="rounded-lg p-2 text-stone-400 hover:bg-red-500/10 hover:text-red-600 transition dark:text-slate-400 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                        aria-label="Delete song"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: MIXTAPES */}
        {activeTab === 'mixtapes' && (
          <div className="space-y-6 sm:space-y-8">
            {/* Add New Mixtape */}
            <div className="glass-panel rounded-2xl border border-stone-200/90 bg-white/90 p-5 sm:p-6 shadow-sm dark:border-amber-400/25 dark:bg-slate-900/60 dark:shadow-xl">
              <h2 className="mb-4 text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2 dark:text-white">
                <Plus className="h-4 w-4 text-amber-600 dark:text-amber-300" /> Add YouTube Mixtape
              </h2>
              <form onSubmit={handleAddMixtape} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Set Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CANKZ - 2016 VIBES"
                    value={newMixtape.title}
                    onChange={(e) => setNewMixtape({ ...newMixtape, title: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Embed URL (https://www.youtube.com/embed/...)</label>
                  <input
                    type="url"
                    required
                    placeholder="https://www.youtube.com/embed/VIDEO_ID"
                    value={newMixtape.embed_url}
                    onChange={(e) => setNewMixtape({ ...newMixtape, embed_url: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Watch Link (https://youtu.be/...)</label>
                  <input
                    type="url"
                    placeholder="https://youtu.be/VIDEO_ID"
                    value={newMixtape.youtube_url}
                    onChange={(e) => setNewMixtape({ ...newMixtape, youtube_url: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>
                <div className="sm:col-span-2 mt-1 pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-5 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-300 shadow-md transition"
                  >
                    <Plus className="h-4 w-4" /> Save Mixtape
                  </button>
                </div>
              </form>
            </div>

            {/* List Mixtapes */}
            <div className="space-y-3.5 sm:space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1.5 border-b border-stone-200 dark:border-white/10">
                <h3 className="text-xs font-bold uppercase tracking-widest text-stone-500 dark:text-slate-400">Current Sets ({mixtapes.length})</h3>
                <span className="text-[11px] text-amber-700 dark:text-amber-200/80">
                  Use ▲▼ arrows to reorder
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {mixtapes.map((mix, index) => (
                  <div
                    key={mix.id}
                    className="glass-panel flex items-center justify-between gap-3 rounded-2xl border border-stone-200/90 bg-white/90 p-3.5 shadow-sm transition duration-150 hover:border-amber-500 hover:shadow-md dark:border-white/10 dark:bg-slate-900/40 dark:shadow-none dark:hover:border-white/20"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex flex-col -space-y-0.5 shrink-0">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => moveItem(index, 'up')}
                          className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-amber-600 disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-stone-300 transition dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-amber-300 dark:disabled:hover:text-slate-500"
                          title="Move up"
                          aria-label="Move up"
                        >
                          <ChevronUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === mixtapes.length - 1}
                          onClick={() => moveItem(index, 'down')}
                          className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-amber-600 disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-stone-300 transition dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-amber-300 dark:disabled:hover:text-slate-500"
                          title="Move down"
                          aria-label="Move down"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-stone-900 dark:text-white truncate">{mix.title}</p>
                        <p className="text-xs text-stone-500 dark:text-slate-400 truncate">{mix.embed_url}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingMixtape(mix)}
                        className="rounded-lg p-2 text-stone-400 hover:bg-amber-500/10 hover:text-amber-600 transition dark:text-slate-400 dark:hover:bg-amber-400/10 dark:hover:text-amber-300"
                        aria-label="Edit mixtape"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMixtape(mix.id)}
                        className="rounded-lg p-2 text-stone-400 hover:bg-red-500/10 hover:text-red-600 transition dark:text-slate-400 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                        aria-label="Delete mixtape"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: VENUES */}
        {activeTab === 'venues' && (
          <div className="space-y-6 sm:space-y-8">
            <div className="glass-panel rounded-2xl border border-stone-200/90 bg-white/90 p-5 sm:p-6 shadow-sm dark:border-amber-400/25 dark:bg-slate-900/60 dark:shadow-xl">
              <h2 className="mb-4 text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2 dark:text-white">
                <Plus className="h-4 w-4 text-amber-600 dark:text-amber-300" /> Add Venue / Gig
              </h2>
              <form onSubmit={handleAddVenue} className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Venue / Club Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Club Dragonfly"
                    value={newVenue.name}
                    onChange={(e) => setNewVenue({ ...newVenue, name: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">City / Region</label>
                  <input
                    type="text"
                    placeholder="e.g. Sleman / Yogyakarta"
                    value={newVenue.city}
                    onChange={(e) => setNewVenue({ ...newVenue, city: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Icon Type</label>
                  <CustomSelect
                    value={newVenue.icon}
                    onChange={(val) => setNewVenue({ ...newVenue, icon: val })}
                    options={VENUE_ICON_OPTIONS}
                  />
                </div>
                <div className="sm:col-span-3 mt-1 pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-5 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-300 shadow-md transition"
                  >
                    <Plus className="h-4 w-4" /> Save Venue
                  </button>
                </div>
              </form>
            </div>

            <div className="space-y-3.5 sm:space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1.5 border-b border-stone-200 dark:border-white/10">
                <h3 className="text-xs font-bold uppercase tracking-widest text-stone-500 dark:text-slate-400">Current Venues ({venues.length})</h3>
                <span className="text-[11px] text-amber-700 dark:text-amber-200/80">
                  Use ▲▼ arrows to reorder
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {venues.map((venue, index) => (
                  <div
                    key={venue.id}
                    className="glass-panel flex items-center justify-between gap-3 rounded-2xl border border-stone-200/90 bg-white/90 p-3.5 shadow-sm transition duration-150 hover:border-amber-500 hover:shadow-md dark:border-white/10 dark:bg-slate-900/40 dark:shadow-none dark:hover:border-white/20"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex flex-col -space-y-0.5 shrink-0">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => moveItem(index, 'up')}
                          className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-amber-600 disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-stone-300 transition dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-amber-300 dark:disabled:hover:text-slate-500"
                          title="Move up"
                          aria-label="Move up"
                        >
                          <ChevronUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === venues.length - 1}
                          onClick={() => moveItem(index, 'down')}
                          className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-amber-600 disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-stone-300 transition dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-amber-300 dark:disabled:hover:text-slate-500"
                          title="Move down"
                          aria-label="Move down"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-stone-900 dark:text-white truncate">{venue.name}</p>
                        <p className="text-xs text-stone-500 dark:text-slate-400 truncate">{venue.city} • Icon: {venue.icon}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingVenue(venue)}
                        className="rounded-lg p-2 text-stone-400 hover:bg-amber-500/10 hover:text-amber-600 transition dark:text-slate-400 dark:hover:bg-amber-400/10 dark:hover:text-amber-300"
                        aria-label="Edit venue"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteVenue(venue.id)}
                        className="rounded-lg p-2 text-stone-400 hover:bg-red-500/10 hover:text-red-600 transition dark:text-slate-400 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                        aria-label="Delete venue"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: GENRES */}
        {activeTab === 'genres' && (
          <div className="space-y-6 sm:space-y-8">
            <div className="glass-panel rounded-2xl border border-stone-200/90 bg-white/90 p-5 sm:p-6 shadow-sm dark:border-amber-400/25 dark:bg-slate-900/60 dark:shadow-xl">
              <h2 className="mb-4 text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2 dark:text-white">
                <Plus className="h-4 w-4 text-amber-600 dark:text-amber-300" /> Add New Genre
              </h2>
              <form onSubmit={handleAddGenre} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Genre Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Deep House"
                    value={newGenre.title}
                    onChange={(e) => setNewGenre({ ...newGenre, title: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Icon</label>
                  <CustomSelect
                    value={newGenre.icon}
                    onChange={(val) => setNewGenre({ ...newGenre, icon: val })}
                    options={GENRE_ICON_OPTIONS}
                  />
                </div>
                <div className="sm:col-span-2 mt-1 pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-5 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-300 shadow-md transition"
                  >
                    <Plus className="h-4 w-4" /> Save Genre
                  </button>
                </div>
              </form>
            </div>

            <div className="space-y-3.5 sm:space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1.5 border-b border-stone-200 dark:border-white/10">
                <h3 className="text-xs font-bold uppercase tracking-widest text-stone-500 dark:text-slate-400">Current Genres ({genres.length})</h3>
                <span className="text-[11px] text-amber-700 dark:text-amber-200/80">
                  Use ▲▼ arrows to reorder
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {genres.map((genre, index) => (
                  <div
                    key={genre.id}
                    className="glass-panel flex items-center justify-between gap-3 rounded-2xl border border-stone-200/90 bg-white/90 p-3.5 shadow-sm transition duration-150 hover:border-amber-500 hover:shadow-md dark:border-white/10 dark:bg-slate-900/40 dark:shadow-none dark:hover:border-white/20"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex flex-col -space-y-0.5 shrink-0">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => moveItem(index, 'up')}
                          className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-amber-600 disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-stone-300 transition dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-amber-300 dark:disabled:hover:text-slate-500"
                          title="Move up"
                          aria-label="Move up"
                        >
                          <ChevronUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === genres.length - 1}
                          onClick={() => moveItem(index, 'down')}
                          className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-amber-600 disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-stone-300 transition dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-amber-300 dark:disabled:hover:text-slate-500"
                          title="Move down"
                          aria-label="Move down"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-stone-900 dark:text-white truncate">{genre.title}</p>
                        <p className="text-xs text-stone-500 dark:text-slate-400 truncate">Icon: {genre.icon}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingGenre(genre)}
                        className="rounded-lg p-2 text-stone-400 hover:bg-amber-500/10 hover:text-amber-600 transition dark:text-slate-400 dark:hover:bg-amber-400/10 dark:hover:text-amber-300"
                        aria-label="Edit genre"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGenre(genre.id)}
                        className="rounded-lg p-2 text-stone-400 hover:bg-red-500/10 hover:text-red-600 transition dark:text-slate-400 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                        aria-label="Delete genre"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab: GALLERY / STAGE PHOTOS */}
        {activeTab === 'gallery' && (
          <div className="space-y-6 sm:space-y-8">
            <div className="glass-panel rounded-2xl border border-stone-200/90 bg-white/90 p-5 sm:p-6 shadow-sm dark:border-amber-400/25 dark:bg-slate-900/60 dark:shadow-xl">
              <h2 className="mb-4 text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2 dark:text-white">
                <Plus className="h-4 w-4 text-amber-600 dark:text-amber-300" /> Add Stage Photo
              </h2>
              <form onSubmit={handleAddPhoto} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">
                    Image Source (Upload from device or paste image URL)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="url"
                      required
                      placeholder="https://... (URL foto atau upload file di samping)"
                      value={newPhotoUrl}
                      onChange={(e) => setNewPhotoUrl(e.target.value)}
                      className="flex-1 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                    />
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs sm:text-sm font-semibold text-amber-700 transition hover:bg-amber-500/20 disabled:opacity-50 dark:border-amber-400/30 dark:bg-slate-950/80 dark:text-amber-200 dark:hover:bg-slate-900"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {uploading ? 'Uploading...' : 'Upload File'}
                    </button>
                  </div>
                  <p className="mt-1.5 text-[11px] text-stone-500 dark:text-slate-400">
                    Foto rasio apapun akan otomatis disesuaikan ke rasio 3:4 (tengah).
                  </p>
                </div>

                {newPhotoUrl && (
                  <div className="flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 p-2.5 dark:border-white/10 dark:bg-slate-950/50">
                    <div className="relative aspect-[3/4] h-20 overflow-hidden rounded-lg bg-stone-100 border border-stone-200 dark:bg-slate-900 dark:border-white/10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={newPhotoUrl}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-stone-900 dark:text-white">Preview Rasio 3:4</p>
                      <p className="text-[11px] text-stone-500 truncate max-w-xs sm:max-w-md dark:text-slate-400">{newPhotoUrl}</p>
                    </div>
                  </div>
                )}

                <div className="mt-1 pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={uploading || !newPhotoUrl.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-5 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-300 disabled:opacity-50 shadow-md transition"
                  >
                    <Plus className="h-4 w-4" /> Save Photo
                  </button>
                </div>
              </form>
            </div>

            <div className="space-y-3.5 sm:space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1.5 border-b border-stone-200 dark:border-white/10">
                <h3 className="text-xs font-bold uppercase tracking-widest text-stone-500 dark:text-slate-400">
                  Current Stage Photos ({photos.length})
                </h3>
                <span className="text-[11px] text-amber-700 dark:text-amber-200/80">
                  Use ▲▼ arrows to reorder
                </span>
              </div>

              {photos.length === 0 ? (
                <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-xs sm:text-sm text-stone-500 dark:border-white/10 dark:bg-slate-900/40 dark:text-slate-400">
                  No photos in gallery yet. Add your first photo above!
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {photos.map((photo, index) => (
                    <div
                      key={photo.id}
                      className="glass-panel flex items-center justify-between gap-3 rounded-2xl border border-stone-200/90 bg-white/90 p-3.5 shadow-sm transition duration-150 hover:border-amber-500 hover:shadow-md dark:border-white/10 dark:bg-slate-900/40 dark:shadow-none dark:hover:border-white/20"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {/* 1-Click Pure Arrow Reordering */}
                        <div className="flex flex-col -space-y-0.5 shrink-0">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => moveItem(index, 'up')}
                            className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-amber-600 disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-stone-300 transition dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-amber-300 dark:disabled:hover:text-slate-500"
                            title="Move up"
                            aria-label="Move up"
                          >
                            <ChevronUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={index === photos.length - 1}
                            onClick={() => moveItem(index, 'down')}
                            className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-amber-600 disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-stone-300 transition dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-amber-300 dark:disabled:hover:text-slate-500"
                            title="Move down"
                            aria-label="Move down"
                          >
                            <ChevronDown className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Thumbnail 3:4 */}
                        <div className="relative aspect-[3/4] h-16 w-12 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100 dark:border-white/10 dark:bg-slate-950">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo.image_url}
                            alt="Stage Photo"
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-stone-900 dark:text-white">Order: #{photo.sort_order || index + 1}</p>
                          <a
                            href={photo.image_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-amber-700 hover:text-amber-800 truncate max-w-[180px] sm:max-w-xs dark:text-amber-200/80 dark:hover:text-amber-200"
                          >
                            <span className="truncate">{photo.image_url}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleDeletePhoto(photo)}
                          className="rounded-lg p-2 text-stone-400 hover:bg-red-500/10 hover:text-red-600 transition dark:text-slate-400 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                          aria-label="Delete photo"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 5: SITE SETTINGS */}
        {activeTab === 'settings' && (
          <div className="glass-panel max-w-2xl rounded-2xl border border-stone-200/90 bg-white/90 p-5 sm:p-6 shadow-sm dark:border-amber-400/25 dark:bg-slate-900/60 dark:shadow-xl">
            <h2 className="mb-4 text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2 dark:text-white">
              <FolderArchive className="h-4 w-4 text-amber-600 dark:text-amber-300" /> Hero Photo, Contact &amp; Asset Settings
            </h2>
            <form onSubmit={handleSaveSettings} className="space-y-4">
              {/* Hero / About DJ Profile Photo */}
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 space-y-3 dark:border-white/10 dark:bg-slate-950/60">
                <label className="block text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-200">
                  Hero / About DJ Profile Photo
                </label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="relative aspect-[4/5] h-28 w-auto shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100 shadow-sm dark:border-white/10 dark:bg-slate-950 dark:shadow-md">
                    {settings.hero_image_url ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={settings.hero_image_url}
                          alt="Hero preview"
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="125" viewBox="0 0 100 125" fill="%231e293b"><rect width="100" height="125"/><text x="50" y="65" fill="%2394a3b8" font-size="10" text-anchor="middle">Broken Image</text></svg>';
                          }}
                        />
                      </>
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 p-2 text-center bg-stone-100 text-stone-400 dark:bg-slate-900 dark:text-slate-500">
                        <Camera className="h-5 w-5" />
                        <span className="text-[10px]">No Photo</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 space-y-2 w-full">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="file"
                        ref={heroFileInputRef}
                        onChange={handleHeroUpload}
                        accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/*"
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={uploadingHero}
                        onClick={() => heroFileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-500/20 disabled:opacity-50 dark:border-amber-400/30 dark:bg-slate-900 dark:text-amber-200 dark:hover:bg-slate-800"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        {uploadingHero ? 'Compressing & Uploading...' : 'Upload Foto Baru'}
                      </button>
                      {settings.hero_image_url && (
                        <button
                          type="button"
                          onClick={handleHeroReset}
                          className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-500 hover:text-red-600 transition dark:border-white/10 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-red-400"
                        >
                          <X className="h-3.5 w-3.5" /> Reset ke Default
                        </button>
                      )}
                    </div>
                    <input
                      type="url"
                      placeholder="Atau paste URL gambar langsung..."
                      value={settings.hero_image_url || ''}
                      onChange={(e) => setSettings({ ...settings, hero_image_url: e.target.value })}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                    />
                    <p className="text-[11px] text-stone-500 dark:text-slate-400">
                      Otomatis dikonversi ke WebP &amp; dikompres (~150KB) sebelum upload. Jika dikosongkan, web menggunakan foto bawaan di folder aset.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">
                  Google Drive Folder URL (Promotional Assets &amp; Flyers)
                </label>
                <input
                  type="url"
                  value={settings.google_drive_url}
                  onChange={(e) => setSettings({ ...settings, google_drive_url: e.target.value })}
                  placeholder="https://drive.google.com/..."
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">
                  WhatsApp Booking Number
                </label>
                <input
                  type="text"
                  value={settings.whatsapp_number}
                  onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                  placeholder="+628174957733"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">
                  WhatsApp Default Message
                </label>
                <input
                  type="text"
                  value={settings.whatsapp_message}
                  onChange={(e) => setSettings({ ...settings, whatsapp_message: e.target.value })}
                  placeholder="Hi CANKZ, I want to book an event."
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">
                  Booking Email Address
                </label>
                <input
                  type="email"
                  value={settings.booking_email}
                  onChange={(e) => setSettings({ ...settings, booking_email: e.target.value })}
                  placeholder="contactcankz@gmail.com"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">
                  Artist Location
                </label>
                <input
                  type="text"
                  value={settings.location}
                  onChange={(e) => setSettings({ ...settings, location: e.target.value })}
                  placeholder="Sleman, Yogyakarta"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                />
              </div>

              <div className="mt-1 pt-2 border-t border-stone-200 dark:border-white/5 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-300 shadow-md transition"
                >
                  <Save className="h-4 w-4" /> Save Settings
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Modal: Edit Song */}
        {editingSong && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-sm dark:bg-slate-950/80"
            onClick={() => setEditingSong(null)}
          >
            <div
              className="glass-panel relative w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-2xl dark:border-amber-400/30 dark:bg-slate-900/95"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2 dark:text-white">
                  <Pencil className="h-4 w-4 text-amber-600 dark:text-amber-300" /> Edit Track
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingSong(null)}
                  className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900 transition dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleUpdateSong} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Song Title</label>
                  <input
                    type="text"
                    required
                    value={editingSong.title}
                    onChange={(e) => setEditingSong({ ...editingSong, title: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Original Artist</label>
                  <input
                    type="text"
                    required
                    value={editingSong.original_artist}
                    onChange={(e) => setEditingSong({ ...editingSong, original_artist: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Genre</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Bounce / Afro House"
                      value={editingSong.genre}
                      onChange={(e) => setEditingSong({ ...editingSong, genre: e.target.value })}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Quality</label>
                    <CustomSelect
                      value={editingSong.quality}
                      onChange={(val) => setEditingSong({ ...editingSong, quality: val })}
                      options={QUALITY_OPTIONS}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Download / Drive Link</label>
                  <input
                    type="url"
                    required
                    value={editingSong.link}
                    onChange={(e) => setEditingSong({ ...editingSong, link: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>

                <div className="pt-3 mt-1 border-t border-stone-200 dark:border-white/5 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingSong(null)}
                    className="rounded-xl border border-stone-200 bg-stone-100 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-200 transition dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-300 dark:hover:bg-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-300 shadow-md transition"
                  >
                    Update Track
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Edit Mixtape */}
        {editingMixtape && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-sm dark:bg-slate-950/80"
            onClick={() => setEditingMixtape(null)}
          >
            <div
              className="glass-panel relative w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-2xl dark:border-amber-400/30 dark:bg-slate-900/95"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2 dark:text-white">
                  <Pencil className="h-4 w-4 text-amber-600 dark:text-amber-300" /> Edit YouTube Mixtape
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingMixtape(null)}
                  className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900 transition dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleUpdateMixtape} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Set Title</label>
                  <input
                    type="text"
                    required
                    value={editingMixtape.title}
                    onChange={(e) => setEditingMixtape({ ...editingMixtape, title: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Embed URL</label>
                  <input
                    type="url"
                    required
                    value={editingMixtape.embed_url}
                    onChange={(e) => setEditingMixtape({ ...editingMixtape, embed_url: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Watch Link</label>
                  <input
                    type="url"
                    value={editingMixtape.youtube_url}
                    onChange={(e) => setEditingMixtape({ ...editingMixtape, youtube_url: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>

                <div className="pt-3 mt-1 border-t border-stone-200 dark:border-white/5 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingMixtape(null)}
                    className="rounded-xl border border-stone-200 bg-stone-100 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-200 transition dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-300 dark:hover:bg-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-300 shadow-md transition"
                  >
                    Update Mixtape
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Edit Venue */}
        {editingVenue && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-sm dark:bg-slate-950/80"
            onClick={() => setEditingVenue(null)}
          >
            <div
              className="glass-panel relative w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-2xl dark:border-amber-400/30 dark:bg-slate-900/95"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2 dark:text-white">
                  <Pencil className="h-4 w-4 text-amber-600 dark:text-amber-300" /> Edit Venue
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingVenue(null)}
                  className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900 transition dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleUpdateVenue} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Venue / Club Name</label>
                  <input
                    type="text"
                    required
                    value={editingVenue.name}
                    onChange={(e) => setEditingVenue({ ...editingVenue, name: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">City / Region</label>
                  <input
                    type="text"
                    value={editingVenue.city}
                    onChange={(e) => setEditingVenue({ ...editingVenue, city: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Icon Type</label>
                  <CustomSelect
                    value={editingVenue.icon}
                    onChange={(val) => setEditingVenue({ ...editingVenue, icon: val })}
                    options={VENUE_ICON_OPTIONS}
                  />
                </div>

                <div className="pt-3 mt-1 border-t border-stone-200 dark:border-white/5 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingVenue(null)}
                    className="rounded-xl border border-stone-200 bg-stone-100 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-200 transition dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-300 dark:hover:bg-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-300 shadow-md transition"
                  >
                    Update Venue
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Edit Genre */}
        {editingGenre && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-sm dark:bg-slate-950/80"
            onClick={() => setEditingGenre(null)}
          >
            <div
              className="glass-panel relative w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-2xl dark:border-amber-400/30 dark:bg-slate-900/95"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2 dark:text-white">
                  <Pencil className="h-4 w-4 text-amber-600 dark:text-amber-300" /> Edit Genre
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingGenre(null)}
                  className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900 transition dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleUpdateGenre} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Genre Name</label>
                  <input
                    type="text"
                    required
                    value={editingGenre.title}
                    onChange={(e) => setEditingGenre({ ...editingGenre, title: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 dark:border-white/10 dark:bg-slate-950/80 dark:text-white dark:placeholder-slate-500 dark:focus:border-amber-400/50 dark:focus:ring-0"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5 dark:text-slate-300">Icon</label>
                  <CustomSelect
                    value={editingGenre.icon}
                    onChange={(val) => setEditingGenre({ ...editingGenre, icon: val })}
                    options={GENRE_ICON_OPTIONS}
                  />
                </div>

                <div className="pt-3 mt-1 border-t border-stone-200 dark:border-white/5 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingGenre(null)}
                    className="rounded-xl border border-stone-200 bg-stone-100 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-200 transition dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-300 dark:hover:bg-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-300 shadow-md transition"
                  >
                    Update Genre
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
