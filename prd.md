# DJ Portfolio Website - AI Agent Master Prompt & Layout Guide

## 1. Executive Summary & Objective
Buat website landing page *Single Page Application* (SPA) portofolio DJ CANKZ yang modern, responsif (Desktop & Mobile), interaktif, simple, dan elegant. Website ini harus memakai estetika visual tema gelap yang rapi, kalem, profesional, dan tidak norak, dengan tata letak spesifik sesuai urutan sections di bawah ini.

---

## 2. Tech Stack & Setup Guidelines
- **Framework:** Next.js (App Router, version locked at `16.4.3`)
- **Styling:** Tailwind CSS (Dual Theme: Warm Studio Light Mode & Slate 950 Dark Mode, Elegant Amber Accents, Glassmorphism ringan)
- **Theme Engine:** Native Zero-Dependency Theme Engine (Inline head script, localStorage, `prefers-color-scheme`, zero-FOUC)
- **Icons:** `lucide-react`
- **Animations:** `framer-motion`
- **Media Integrations:** SoundCloud iFrame Embed, YouTube Player Embed, Next.js `<Image />` component.

---

## 3. UI/UX & Responsive Layout Requirements

### **Prinsip Responsivitas:**
- **Mobile First & Responsive:** Layout harus otomatis menyesuaikan dari tampilan layar HP (`< 768px`) hingga Desktop (`>= 1024px`).
- **Warna & Dual-Theme System Terkunci:**
  - **Dark Mode (Default & Native OS Dark):** Background gelap solid (`bg-slate-950`), card glassmorphism (`bg-slate-900/40`), teks terang (`text-white`, `text-slate-300`, `text-slate-400`), aksen utama amber kalem (`bg-amber-400`, `text-amber-200`, `text-amber-300`, `border-amber-400/25`).
  - **Light Mode (Warm Studio):** Background cream/stone solid hangat (`bg-stone-50`), card putih bersih bertepi halus (`bg-white/90`, `border-stone-200/90`, shadow halus), teks arang kontras tinggi (`text-stone-900`, `text-stone-600`), aksen amber studio tegas (`text-amber-600/700`, `border-amber-500/30`, tombol `bg-amber-400 text-slate-950`).
  - Hindari warna neon mencolok seperti cyan terang, magenta, pink, purple glow, gradient ramai, efek bling, emoji, atau visual yang terasa generatif/AI di kedua tema.
- **Zero-Flicker & OS Preference Engine Lock:**
  - Sistem mendeteksi otomatis preferensi OS pengunjung (`prefers-color-scheme: dark`) dan mengingat pilihan manual via `localStorage('cankz_theme')` dengan fallback ke preferensi OS untuk nilai invalid/kosong.
  - Inisialisasi tema dijalankan via script sinkron inline `THEME_INIT_SCRIPT` (single source dari `src/lib/theme.mjs`) di dalam `<head>` (`app/layout.tsx`) sebelum first paint browser, meniadakan Flash of Unstyled Content (FOUC).
  - Sinkronisasi instan antar-komponen menggunakan `useSyncExternalStore` + native custom event `cankz-theme-change`, serta antar-tab browser via native `storage` event, tanpa dependensi eksternal (`next-themes`) demi menjaga web tetap ringan di perangkat low-end.
  - Class glassmorphism (`.glass-panel`, `.glass-panel-hover`) di `app/globals.css` wajib dibungkus dalam `@layer components` agar utility border, background, dan hover Tailwind v4 tetap berlaku.
- **Theme Toggle Button Placement Lock:**
  - Beranda Desktop: tombol toggle (`<ThemeToggle />`) terkunci mutlak di samping kiri tombol CTA "Book Event".
  - Beranda Mobile: tombol toggle diletakkan di bar atas sebelah tombol hamburger menu.
  - Subhalaman Publik (`/songs`, `/gallery`): diletakkan di bar navigasi atas sejajar tombol "Back to Home".
  - Halaman Login (`/login`): diletakkan di pojok kanan atas layar.
  - Control Panel (`/admin`): diletakkan di navbar atas sejajar tombol "Live Site" dan "Sign Out".
- **Design Lock:** Konsep visual wajib simple elegant: bersih, profesional, whitespace cukup, radius lembut, border tipis, glassmorphism ringan, shadow halus. Jangan menambah efek berlebihan, animasi heboh, badge bouncing, ping indicator, atau glow kuat.
- **Universal 2-Column Grid Lock:** Layout card box pada section **Genres**, **Experience**, **Stage Archive**, dan **My Edited Songs** terkunci mutlak pada **2 card horizontal (`grid-cols-2`)** di seluruh perangkat (Mobile portrait, Mobile landscape, Tablet, hingga Desktop/Safari Mac). Dilarang beralih ke 3 kolom (`lg:grid-cols-3`) atau 4 kolom (`lg:grid-cols-4`). Kontainer grid dibatasi `max-w-4xl mx-auto` agar proporsi 2 kartu tetap seimbang, padat, dan elegan di layar lebar.
- **Universal Grid Gap & Alignment Symmetry Lock:** Seluruh container card grid pada 6 section utama (**Genres**, **Experience**, **Stage Archive**, **YouTube Player**, **My Edited Songs**, dan **Assets File**) terkunci seragam pada batas lebar maksimal **`mx-auto max-w-4xl`**, sehingga batas tepi kiri dan kanan kartu sejajar lurus secara vertikal dari atas ke bawah pada layar desktop. Jarak gap (horizontal antar-kolom dan vertikal antar-baris kartu) terkunci seragam dan simetris pada **`gap-3 sm:gap-5`** (12px di mobile, 20px di desktop/tablet). Dilarang memakai gap berbeda seperti `gap-4`.
- **Card Box Radius Lock (`rounded-2xl`):** Seluruh content card box di semua section (Genres, Experience, Stage Archive, YouTube Mixtape Player, Edited Songs, Assets File, dan sub-item Direct Contact) terkunci seragam menggunakan radius `rounded-2xl`. Kotak pembungkus icon di dalam card terkunci `rounded-xl` (satu tingkat di bawah card). Kontainer video iframe di dalam card player terkunci `rounded-xl`.
- **Background Clean Solid Lock:** Seluruh section wajib mempertahankan latar belakang solid murni (`bg-stone-50` di light mode, `bg-slate-950` di dark mode). Dilarang menambahkan elemen dekoratif lingkaran blur / ambient gradient liar (`bg-slate-700/20`, `blur-3xl`, dsb.) yang menyebabkan noda gradasi tipis, warna belang, atau garis patahan terpotong (`overflow-hidden`) saat ukuran kontainer berubah dinamis.
- **Spacing Vertikal Section Header Lock:** Jarak bawah container header (`badge`, `title`, `description`) menuju container card box atau konten di bawahnya terkunci rapi pada `mb-6 sm:mb-8` di semua section (Experience, Genres, Mixtapes, Edited Songs, Assets File, Contact). Dilarang memakai margin renggang berlebih (`mb-10 sm:mb-16`) agar ritme vertikal tetap proporsional dan padat.
- **Brand Lock:** Semua nama panggung, metadata, copy, footer, social label, dan pesan booking wajib memakai nama **CANKZ**. Jangan memakai nama placeholder lain seperti DJ Vortex, Alex, atau nama buatan baru.
- **Lokasi Lock:** Lokasi utama artis wajib **Sleman, Yogyakarta**.
- **Foto Hero Lock:** Foto hero utama diambil dinamis dari Supabase Storage (`site_settings.hero_image_url`) yang dikelola langsung via Admin Panel. Dilarang menggunakan foto bawaan lokal (`1.jpg`) agar kepastian perubahan foto di admin dapat diverifikasi secara visual murni.
- **Hero Skeleton Loading Lock:** Selama proses fetch foto profil dari Supabase, Hero About wajib menampilkan skeleton card rasio 4:5 (`animate-pulse`) dengan icon User redup, bukan foto statis lokal. Jika database kosong, tampilkan state kosong yang rapi.

---

## 4. Sequential Section Breakdown & Layout Specifications

### **SECTION 1: HERO & ABOUT (Side-by-Side di Desktop, Stacked di Mobile)**
*Urutan komponen paling atas.*

- **Desktop Layout (`lg:flex-row` / `lg:grid-cols-2`):**
  - **Sisi Kiri:** 1 Foto Formal DJ dari Supabase Storage dinamis (`site_settings.hero_image_url`) dengan Skeleton Loader rasio 4:5 saat data di-fetch. Aset statis lokal `aset/1.jpg` dihapus permanen dari kode dan repositori. Jika foto belum diatur di admin, tampilkan clean placeholder kosong tanpa merusak layout. Pengambilan data menggunakan client-side query resilien (`.limit(1).maybeSingle()`) dengan `key={heroImage}` untuk memastikan remount instan DOM gambar saat URL baru aktif.
  - **Sisi Kanan:** 
    1. Nama Panggung: **CANKZ** (Typography besar, bold, white text, tanpa gradient ramai).
    2. Lokasi / Subtitle: **Sleman, Yogyakarta** (Subtitle sedang).
    3. Teks *About Me* (Deskripsi biografi singkat, latar belakang musik, dan dedikasi di panggung).
    4. Call to Action (CTA) buttons: "Book Event" & "Listen Mixtapes".
- **Mobile Layout (`flex-col`):**
  - Foto Formal di bagian paling atas (center/full-width).
  - Nama Panggung, Nama Panggilan, dan *About Me* menyusun secara vertikal di bawah foto.

---

### **SECTION 2: GENRES & SOUND SIGNATURE**
*Scroll ke bawah dari Hero/About.*

- **Fitur & Konten:**
  - Header: *"Music Genres"* atau *"Sound Signature"*.
  - Tampilan visual badge / card daftar genre musik yang dimainkan. Genre terkunci: *Commercial EDM, Hip-Hop, R&B, Amapiano, Afrobeats, Afro House, Miami Bass, Jersey Club, Gqom, Indo Bounce, Breakbeat, Bassline Bounce, UK Garage (UKG)*.
  - Koreksi otomatis penulisan genre/subgenre agar mengikuti ejaan umum industri musik (contoh: `komersial edm` → `Commercial EDM`, `hip hop` → `Hip-Hop`, `rnb` → `R&B`, `afrohouse` → `Afro House`, `ukg` → `UK Garage (UKG)`).
- **Tampilan:**
  - Card minimalis ringkas rata tengah (centered layout): icon di kotak tengah dan nama genre di bawahnya rata tengah (`text-center`, `items-center`), tanpa teks deskripsi tambahan.
  - Tampilan Grid: Terkunci mutlak 2 kolom horizontal (`grid-cols-2`, `max-w-4xl mx-auto`) di seluruh perangkat dan ukuran layar (Mobile, Tablet, Desktop).
  - Tinggi card dibuat kompak dan simetris (`p-2.5 sm:p-3.5`, margin icon `mb-1.5 sm:mb-2`, pembungkus icon `p-1.5 sm:p-2`, teks `text-xs sm:text-sm`).
  - Card interaktif dengan hover halus (border amber lembut / shadow ringan), bukan neon glow.
  - Jangan tampilkan BPM atau Crowd Energy. Genre cukup berupa card singkat. Dilarang menggunakan animasi pop-up scroll fade-in, bouncing badge, ping indicator, emoji, atau animasi mencolok. Render statis instan.

---

### **SECTION 3: EXPERIENCE / PERFORMANCE VENUES**
*Scroll ke bawah dari Genres.*

- **Fitur & Konten:**
  - Header: *"Where I've Played"* atau *"Gig Experience"*.
  - Sub-header: Daftar klub, festival, dan venue yang pernah diisi.
- **Tampilan Grid:**
  - Terkunci mutlak 2 kolom horizontal (`grid-cols-2`, `max-w-4xl mx-auto`) di seluruh perangkat dan ukuran layar (Mobile portrait, Mobile landscape, Tablet, hingga Desktop/Safari Mac).
  - Tinggi card dibuat kompak dan simetris (`p-3 sm:p-4`, margin icon `mb-2 sm:mb-2.5`, pembungkus icon `p-1.5 sm:p-2`, ukuran teks `text-sm sm:text-base`) agar proporsional dan tidak memakan ruang vertikal berlebih.
- **Setiap Card Venue Berisi:**
  - Icon kategori venue (Bar/Wine, Lounge/Martini, Coffee Shop, Club/CircleDot, Gym/Dumbbell) di dalam kontainer `rounded-xl`.
  - Lokasi/Kota (`MapPin` Sleman/Yogyakarta/Klaten).
  - Nama Tempat / Venue / Event (dikelola murni via Admin Panel oleh admin).
  - Dilarang keras memakai gambar dummy atau foto dari Unsplash/eksternal. Seluruh data venue murni dari database Supabase yang diinput oleh admin.

---

### **SECTION 4: STAGE ARCHIVE (LIVE MOMENTS)**
*Scroll ke bawah dari Experience.*

- **Fitur & Konten:**
  - Header: *"Stage Archive"*.
  - Sub-header: *"Raw energy, crowd connection, and stage presence captured across recent gigs"*.
  - Badge Header: `Live Moments` dengan icon `Camera`.
  - **Arsitektur Rendering & Performance Lock:**
    - Seluruh foto dummy Unsplash dihapus total dari kode sumber.
    - Menggunakan **Server-Side Rendering (SSR)** di `app/page.tsx` (cuplikan 4 foto) dan `app/gallery/page.tsx` (seluruh arsip foto) lewat prop `initialPhotos`.
    - Dilengkapi **Skeleton Loader** (`animate-pulse`, rasio 3:4) dan clean empty state jika database kosong. Zero flash foto dummy saat transisi koneksi lambat.
  - **Tampilan Beranda (`/`):**
    - Menampilkan cuplikan 4 foto aksi panggung pilihan langsung dari data SSR.
    - Rasio foto potret 3:4 (`aspect-[3/4]`), sudut `rounded-2xl`, border `border-white/10` dengan hover amber tipis `border-amber-400/35`.
    - Murni foto visual bersih tanpa overlay nama tempat, event, atau lokasi agar tampil estetik dan modern.
    - Hover zoom halus (`scale-105`) dengan icon expand (`Maximize2`) di pojok kanan bawah.
    - Tombol aksi utama di bawah grid: *"View All Photos"* mengarahkan ke halaman mandiri `/gallery`. Desain seragam tombol Google Drive di Assets File (`inline-flex shrink-0 items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-950 shadow-lg transition hover:bg-amber-300 hover:shadow-amber-400/20`, dengan icon `Camera` dan `ArrowRight`).
  - **Halaman Mandiri Dedicated (`/gallery`):**
    - Rute mandiri publik bagi pengunjung untuk melihat seluruh arsip foto perform CANKZ.
    - Navbar bilah atas dihapus total (bebas dari logo CANKZ dan garis border). Tombol *"Back to Home"* ditaruh statis di atas container (`max-w-4xl mx-auto`, `pt-6 sm:pt-8`), mendarat presisi di anchor section `/#stage-archive`.
    - Badge header `Live Moments` disembunyikan eksklusif di halaman ini, langsung menampilkan judul *Stage Archive* dengan jarak rapat proporsional (`pt-4 sm:pt-6`) dari tombol Back.
    - Menampilkan seluruh katalog foto dengan grid 2 kolom (`grid-cols-2`, `max-w-4xl mx-auto`, `gap-3 sm:gap-5`, `rounded-2xl`, `aspect-[3/4]`).
  - **Interaksi Lightbox Modal (Beranda & `/gallery`):**
    - Klik pada kartu foto membuka modal lightbox tampilan penuh dengan backdrop blur transparan (`bg-slate-950/90 backdrop-blur-md`).
    - Mendukung penutupan via tombol close (X), klik backdrop luar, atau tombol Escape keyboard.

---

### **SECTION 5: YOUTUBE MIXTAPE PLAYER**
*Scroll ke bawah dari Stage Archive.*

- **Fitur & Konten:**
  - Header: *"Latest Mixtapes & Sets"*.
  - Sub-header: *"Watch live recordings and club sets directly on YouTube"*.
- **Tampilan Integrasi & Optimisasi:**
  - Menyediakan *container* responsif untuk menampung **YouTube Embed Player** (iFrame) dengan rasio aspek 16:9 (`aspect-video`), border radius `rounded-xl`, dan pembungkus card `rounded-2xl`.
  - Terpasang atribut `loading="lazy"` pada iframe guna menghemat alokasi memori dan bandwidth browser mobile/iPhone 8 saat initial page load.
  - Terkunci pada kontainer `mx-auto max-w-4xl` dengan grid `gap-3 sm:gap-5` selaras dengan section lainnya.
  - **Desktop:** Grid 2 player bersisian (`lg:grid-cols-2`).
  - **Mobile:** Player bertumpuk vertikal (`grid-cols-1`).

---

### **SECTION 6: MY EDITED SONGS**
*Scroll ke bawah dari YouTube / Mixtape Player.*

- **Fitur & Konten:**
  - Header: *"My Edited Songs"*.
  - Sub-header: Custom edits, bootlegs, dan flips garapan CANKZ.
  - **Tampilan Beranda (`/`):**
    - Menampilkan cuplikan 6 lagu teratas (`songList.slice(0, 6)`) agar layout beranda tetap rapi, seimbang, dan tidak terlalu panjang.
    - Search bar dihilangkan dari beranda untuk mempertahankan kesan bersih dan minimalis.
    - Di bawah grid kartu terdapat tombol aksi utama: *"View All Edited Songs"* yang mengarahkan ke halaman mandiri `/songs`. Tombol menggunakan desain seragam seperti tombol Google Drive di section Assets File (`inline-flex shrink-0 items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-950 shadow-lg transition hover:bg-amber-300 hover:shadow-amber-400/20`, dengan icon `Music2` dan `ArrowRight`).
  - **Halaman Mandiri Dedicated (`/songs`):**
    - Rute mandiri publik bagi pengunjung untuk melihat dan mencari seluruh katalog lagu editan CANKZ.
    - Navbar bilah atas dihapus total (bebas dari logo CANKZ dan garis border). Tombol *"Back to Home"* ditaruh statis di atas container (`max-w-4xl mx-auto`, `pt-6 sm:pt-8`), mendarat presisi di anchor section `/#edited-songs`.
    - Badge header `Bootlegs & Edits` disembunyikan eksklusif di halaman ini, langsung menampilkan judul *My Edited Songs* dengan jarak rapat proporsional (`pt-4 sm:pt-6`) dari tombol Back.
    - **Fitur Pencarian (Search Bar):** Terletak eksklusif di halaman ini (`bg-slate-900/60`, border amber halus `border-amber-400/25`, icon `Search`), memfilter seluruh katalog lagu secara real-time berdasarkan judul lagu, nama artis, dan genre, lengkap dengan tombol reset silang (`X`) dan tampilan *empty state*.
  - **Tampilan Grid (Beranda & `/songs`):**
    - Terkunci mutlak 2 kolom horizontal (`grid-cols-2`, `max-w-4xl mx-auto`, `gap-3 sm:gap-5`) di seluruh perangkat dan ukuran layar (Mobile portrait, Mobile landscape, Tablet, hingga Desktop/Safari Mac).
  - **Setiap Card Track Berisi:**
    - Judul lagu dan nama artist original (compact, langsung nama artist tanpa prefix 'Orig.').
    - Label kualitas audio (contoh: `Quality: WAV` atau `Quality: MP3 (320Kbps)`).
    - Badge genre sesuai Sound Signature.
    - Tombol aksi: *"Download"* di posisi tengah card, bersih tanpa underline.
    - Interaksi Download Modal Pop-up: Klik *"Download"* membuka modal pop-up backdrop transparan blur (`bg-slate-950/80 backdrop-blur-sm`) menampilkan detail lengkap tanpa terpotong (judul lengkap, artis, genre, quality indicator) serta tombol final *"Download Track"* menuju tautan file unduhan. Mendukung penutupan via tombol close (X), klik backdrop luar, atau tombol Escape keyboard.
    - Desain card *glass-panel* kompak selaras dengan tema gelap elegan & aksen amber, render statis instan tanpa animasi scroll fade-in.

---

### **SECTION 7: ASSETS FILE**
*Scroll ke bawah dari Edited Songs.*

- **Fitur & Konten:**
  - Header: *"Assets File"*.
  - Sub-header: *"High-resolution artist photos and official logos for event flyers, club lineups, and promotional artwork"*.
  - 1 Card box horizontal di bagian atas: *"Electronic Press Kit (EPK)"* (PDF Document: biografi artis, profil sound, rider teknis & hospitality).
  - 2 Card spesifikasi di bawahnya (Grid 2 kolom): High-Res Photos (JPG/PNG) & Official Logos (Transparent PNG).
  - Tombol aksi utama: *"Open Google Drive"* menuju link drive aset flyer/promosi.
  - Tampilan selaras dengan tema gelap elegan, border amber tipis, dan glass-panel.

---

### **SECTION 8: CONTACT & BOOKING**
*Section paling bawah (Footer & Form).*

- **Fitur & Konten:**
  - Header: *"Get In Touch & Booking"*.
  - **Sisi Kiri / Atas:** Form Kontak Interaktif (Nama, Email, Tanggal Event, Jenis Venue, Pesan).
  - **Sisi Kanan / Bawah:** Informasi Kontak Direct & Social Media:
    - Tombol Direct WhatsApp.
    - Email Booking.
    - Link Ikon Sosial Media: Instagram, SoundCloud, Spotify, TikTok, YouTube.

---

### **SECTION 9: HEADLESS CMS & CONTROL PANEL (`/login` & `/admin`)**
*Sistem manajemen konten cloud-based menggunakan Supabase PostgreSQL + Auth.*

- **Fitur & Arsitektur:**
  - **Autentikasi & Proteksi Rute (Defense-in-Depth & Fail-Closed Lock):**
    - Endpoint login di `/login` dengan Next.js Edge Middleware (`middleware.ts` / `src/lib/supabase/middleware.ts`) memproteksi `/admin/*` secara *fail-closed* (jika variabel env Supabase hilang, akses `/admin/*` wajib redirect ke `/login`, bukan diloloskan).
    - Dilengkapi Server Component guard `app/admin/layout.tsx` (dibungkus `<Suspense>` sesuai standar Next.js 16 Cache Components) yang memverifikasi `supabase.auth.getUser()` di sisi server sebelum merender UI admin.
    - User terautentikasi otomatis diarahkan dari `/login` ke `/admin`, dan user tanpa sesi dialihkan ke `/login`.
  - **Control Panel Dashboard (`/admin`):**
    - 6 Tab navigasi: `songs`, `mixtapes`, `venues`, `genres`, `gallery`, `settings`.
    - **Operasi CRUD Lengkap:** Tambah baru, hapus item, dan edit item via modal pop-up interaktif untuk setiap kategori data.
    - **Edited Songs:** Input text bebas untuk genre (agar fleksibel memasukkan kombinasi/subgenre), pemilihan audio quality (`WAV` / `MP3`), judul, artist, dan link download/drive.
    - **Custom Dropdown Lock:** Semua select dropdown menggunakan komponen React `CustomSelect` custom dengan icon panah `ChevronDown` presisi, bebas dari bug displacement OS/Safari WebKit.
    - **Admin Tab Bar & Form Layout Symmetry Lock:** Tab navigation bar terkunci `py-3.5 sm:py-4 border-b border-white/10`, button tabs berukuran seragam `h-10 shrink-0 whitespace-nowrap px-4 rounded-xl`, kontainer `main` memakai `pt-0 pb-8 sm:pb-12` agar jarak garis atas (header) dan garis bawah (tab) presisi dan simetris. Spacing form terkunci konsisten (label `mb-1.5`, input `px-3.5 py-2`, separator tombol aksi `pt-2 border-t border-white/5`, list header `pb-1.5 border-b border-white/10`).
    - **Pure 1-Click Arrow Reordering Lock (No Drag-and-Drop):** Urutan item diatur murni menggunakan kontrol tombol panah 1-klik (`ChevronUp` / `ChevronDown`) di sisi kiri setiap kartu item di 5 tab admin (`songs`, `mixtapes`, `venues`, `genres`, `gallery`). Seluruh implementasi drag-and-drop dihapus total guna menghindari konflik scrolling layar sentuh dan gesture trackpad Safari/macOS. Urutan item otomatis langsung di-swap dan disinkronkan ke kolom `sort_order` di Supabase.
    - **Image Engine & Auto-Compression Lock:**
      - Upload foto di Tab `gallery` dan Tab `settings` (Hero Photo) wajib melewati pipeline client-side canvas kompresi sebelum dikirim ke Supabase Storage.
      - Resize otomatis max lebar/tinggi 1600px dengan konversi mutlak ke format `.webp` (quality 0.82), memangkas bobot file dari 8–12 MB kamera mentah menjadi ~150–250 KB.
      - Penanganan native format Apple HEIC/HEIF via `createImageBitmap` di Safari dan fallback dinamis `heic2any` di browser non-Safari.
    - **Site Settings & Hero Photo Management:** Pengaturan dinamis link folder Google Drive aset promosi, nomor WhatsApp booking, pesan template WhatsApp, email booking, lokasi artis, serta upload/update foto profil Hero DJ dengan opsi Reset ke Default.
  - **Resilient Fallback Data Fetching:** Komponen publik memuat data lokal instan saat hidrasi agar nol kedip (*zero loading flash*), kemudian melakukan silent sync dengan Supabase cloud.
  - **Supabase API Key Lock (New Publishable Key Support):** Client browser, server, middleware (`src/lib/supabase/`), dan script utilitas (`scripts/`) memprioritaskan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_pub_...`) dengan fallback ke `NEXT_PUBLIC_SUPABASE_ANON_KEY` (serta `SUPABASE_SECRET_KEY` pada script seeding).
  - **Keep-Alive Automation:** GitHub Actions workflow (`.github/workflows/keep-alive-supabase.yml`) melakukan ping terjadwal tiap 3 hari ke REST API Supabase menggunakan header `-H "apikey: ..."` saja (tanpa `Authorization: Bearer` agar kompatibel dengan non-JWT publishable key) dan `curl -fsS` untuk menjaga proyek Supabase tier gratis tetap aktif (*anti-inactivity pause*).
  - **Security Hardening Lock (URL Sanitization, CSP & Storage Limits):**
    - Seluruh URL eksternal, gambar, dan embed dari database wajib divalidasi melalui `src/lib/url.mjs` (`https:` wajib untuk tautan/gambar eksternal; allowlist ketat `youtube.com/embed/` dan `youtube-nocookie.com/embed/` untuk iframe YouTube), baik saat input di `/admin` maupun saat render di komponen publik.
    - Upload foto mentah di `/admin` dibatasi maksimal 20 MB di sisi client sebelum masuk ke pipeline kompresi canvas, dan bucket Supabase `stage-photos` terkunci pada `file_size_limit = 1048576` (1 MB) serta `allowed_mime_types = ['image/webp', 'image/jpeg', 'image/png']`, dengan RLS tulis yang dikunci spesifik ke email akun admin di Supabase Cloud (serta public Sign Up dimatikan).
    - Header keamanan HTTP di `next.config.ts` mengaktifkan `Content-Security-Policy`, `Strict-Transport-Security`, `Permissions-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, dan `Referrer-Policy`.

---

## 5. Instructions for the AI Agent

Saat mengeksekusi kode berdasarkan dokumen ini, AI Agent harus mematuhi aturan berikut:

1. **State Management:**
   - Gunakan directive `'use client';` untuk komponen yang membutuhkan interaktivitas (mobile menu, form handling, SoundCloud embed player).
2. **Component Separation:**
   - Pisahkan setiap section ke dalam folder `src/components/` (misal: `HeroAbout.jsx`, `Experience.jsx`, `Genres.jsx`, `YouTubePlayer.jsx`, `EditedSongs.jsx`, `Contact.jsx`).
3. **Responsive Utilities:**
   - Gunakan Tailwind breakpoint `sm:`, `md:`, `lg:`, `xl:` untuk memastikan tampilan mobile (`<768px`) dan desktop (`>=1024px`) sesuai dengan spesifikasi di atas.
4. **Media:**
   - Hero foto profil sepenuhnya dinamis dari Supabase Storage (`site_settings.hero_image_url`) dengan Skeleton Loader. Aset lokal `1.jpg` dihapus permanen.
   - Dilarang keras memakai gambar dummy atau foto dari Unsplash / URL eksternal liar di seluruh section (termasuk Venue, Hero, dan Stage Archive). Seluruh data dan media wajib murni bersumber dari apa yang ditambah/diunggah admin di panel admin Supabase.
5. **YouTube & Media Integration:**
   - Gunakan YouTube Embed Player (iFrame) responsif dengan rasio `aspect-video`.
6. **Single Source of Truth:**
   - Semua perubahan desain, copy, layout, warna, brand, dan media harus mengacu pada `prd.md` ini.
   - Jika user meminta perubahan yang berpotensi melanggar Design Lock, jelaskan konflik singkat lalu minta konfirmasi sebelum mengubah.
   - Jangan memperkenalkan nama, warna, efek, atau komponen baru yang tidak konsisten dengan konsep simple elegant CANKZ.
7. **Next.js & Dependencies Lock:**
   - Versi Next.js dan `eslint-config-next` terkunci di `16.4.3` (exact match, tanpa wildcard `^` atau `~`).
   - `devIndicators: false` wajib dipertahankan di `next.config.ts` dan CSS override di `app/globals.css` agar indikator dev tidak muncul.
   - Dilarang meng-upgrade, me-downgrade, atau mengubah konfigurasi Next.js tanpa persetujuan eksplisit dari user.
8. **Change & PRD Locking Protocol (Alur Konfirmasi Wajib):**
   - Setiap ada permintaan perubahan baru, AI Agent WAJIB:
     1. Menjelaskan dan menyimpulkan rencana/hasil perubahannya terlebih dahulu kepada user.
     2. Menunggu konfirmasi dari user sebelum mengunci perubahan ke dalam `prd.md`.
     3. Hanya meng-update dan mengunci `prd.md` setelah perubahan terbukti fix dan telah disetujui oleh user.