# CaptionKu ✍️

Pembuat **caption media sosial & deskripsi produk berbasis AI** untuk pelaku UMKM Indonesia.
Isi satu form sederhana, dapat **3 variasi caption** siap pakai lengkap dengan hashtag — untuk Instagram, TikTok, marketplace (Tokopedia/Shopee), dan WhatsApp Broadcast.

> Proyek portofolio. Ditenagai **Google Gemini** dengan system prompt yang menahan AI dari mengarang klaim palsu.

**🔗 Demo langsung:** https://captionku-one.vercel.app
**📦 Repositori:** https://github.com/pebryandrian/captionku

---

## Tangkapan Layar

**Halaman form** — pilih jenis konten, isi detail, atau unggah foto.

![Form input CaptionKu](public/screenshot-form.png)

**Hasil caption (mode terang)** — 3 variasi dengan hashtag, penghitung karakter, dan tombol kirim WhatsApp.

![Tampilan desktop](public/screenshot-desktop.png)

**Mode gelap**

![Tampilan dark mode](public/screenshot-dark.png)

**Tampilan HP** — hero dan form.

![Tampilan mobile](public/screenshot-mobile.png)

**Tampilan HP** — hasil caption.

![Hasil caption di mobile](public/screenshot-mobile-hasil.png)

> Screenshot dibuat otomatis dengan Playwright lewat `npm run screenshots`.

---

## Fitur

- **3 jenis konten dalam satu form adaptif**:
  - **Jualan produk** — warung, toko online, kafe. Ada field harga/promo.
  - **Postingan biasa** — caption foto harian, cerita, momen. Tanpa nada jualan.
  - **Endorse / kerja sama** — ulasan brand dengan tanda sponsor otomatis (`— kerja sama dengan …`).
- **Form ramah UMKM & mobile-first** — label dan field menyesuaikan jenis konten yang dipilih.
- **4 jenis hasil**: caption Instagram, caption TikTok, deskripsi marketplace, pesan WhatsApp Broadcast.
- **5 gaya bahasa**: santai, profesional, lucu, persuasif, islami/sopan.
- **3 variasi sekaligus** dengan hashtag relevan dan emoji (bisa dimatikan).
- **Foto produk → caption** — unggah atau seret foto (JPG/PNG/WebP, maks 8 MB). Foto dikompres di browser menjadi JPEG 1024 px sebelum dikirim, lalu AI membaca isinya. Nama produk boleh dikosongkan bila ada foto.
- **Pratinjau mockup ponsel** — lihat caption di dalam bingkai Instagram sebelum diposting.
- **Kirim ke WhatsApp** — tombol langsung membuka `wa.me` dengan caption sudah terisi.
- **Penghitung karakter per platform** — indikator aman / hampir batas / terlalu panjang.
- **Salin per variasi** dengan satu klik.
- **Buat ulang / lebih pendek / lebih panjang** tanpa mengisi ulang form.
- **Edit per variasi** — tulis instruksi bebas (mis. "lebih ramah ibu-ibu") atau pilih saran cepat yang menyesuaikan jenis konten. Ada pratinjau sebelum diterapkan.
- **Riwayat di `localStorage`** (maksimal 20 item) — bisa dibuka, dihapus satu-satu atau semua. Foto tidak disimpan di riwayat agar kuota browser tidak penuh.
- **Tombol "Coba contoh"** yang mengisi form dengan contoh sesuai jenis konten.
- **Fallback model AI** — jika model utama kelebihan beban, otomatis mencoba model cadangan.
- **Dark mode** dengan toggle + mengikuti preferensi sistem.
- **Aksesibilitas dasar**: label form jelas, fokus keyboard terlihat, `aria-live` untuk notifikasi, tombol *skip to content*.
- **Aman untuk kuota demo**: validasi Zod + rate limit 10 request/jam per IP.

---

## Tech Stack

| Lapisan | Teknologi |
| --- | --- |
| Framework | Next.js 15 (App Router) |
| Bahasa | TypeScript |
| Styling | Tailwind CSS (dark mode via `class`) |
| Validasi | Zod |
| AI | Google Gemini (`@google/generative-ai`, default `gemini-3.5-flash`) |
| Deploy | Vercel |

---

## Struktur Folder

```
.
├─ app/
│  ├─ api/generate/route.ts   # POST: rate limit → validasi Zod → panggil Gemini
│  ├─ layout.tsx              # Metadata, font, script anti-flash tema
│  ├─ page.tsx                # Halaman utama (client component)
│  └─ globals.css             # Tailwind + token warna & kelas komponen
├─ components/
│  ├─ ui/                     # Button, Field, Toggle, Badge, Skeleton, Toast, PlatformPicker
│  ├─ GeneratorForm.tsx
│  ├─ ResultsPanel.tsx
│  ├─ ResultCard.tsx
│  ├─ HistoryPanel.tsx
│  ├─ ThemeToggle.tsx
│  └─ Footer.tsx
├─ hooks/useTheme.ts
├─ lib/
│  ├─ ai.ts                   # Client Gemini, parse JSON, retry sekali, timeout 25s
│  ├─ prompt.ts               # System prompt & user prompt
│  ├─ schema.ts               # Skema Zod input & output AI
│  ├─ rate-limit.ts           # Fixed-window in-memory per IP
│  ├─ history.ts              # CRUD localStorage (maks 20)
│  ├─ constants.ts            # Opsi dropdown, data contoh, batas panjang
│  └─ utils.ts
├─ types/index.ts
├─ .env.example
└─ README.md
```

### Alur Data

```
Form (client)
  → POST /api/generate  { productName, category, platform, tone, emoji, length, ... }
    → rate limit per IP (10/jam)
      → validasi Zod input
        → build prompt → Gemini (JSON mode, timeout 25s)
          → parse & validasi Zod output
             ├── valid  → 200 { variations: [{ text, hashtags }] }
             └── gagal  → retry sekali → tetap gagal → 502 pesan ramah
  → tampil 3 kartu → simpan ke localStorage (maks 20)

Revisi satu variasi (mode: "revise")
  → POST /api/generate  { mode: "revise", instruction, variation, context }
    → rate limit (kuota sama) → prompt khusus revisi → Gemini
    → 200 { variation } → pratinjau → "Pakai hasil ini"
```

---

## Menjalankan Lokal

**Prasyarat:** Node.js 18.18+ dan API key Gemini (gratis di [Google AI Studio](https://aistudio.google.com/apikey)).

```bash
# 1. Install dependency
npm install

# 2. Salin environment
cp .env.example .env.local
# (Windows PowerShell) Copy-Item .env.example .env.local

# 3. Isi GEMINI_API_KEY di .env.local

# 4. Jalankan dev server
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

### Variabel Environment

| Nama | Wajib | Keterangan |
| --- | --- | --- |
| `GEMINI_API_KEY` | ✅ | API key Google Gemini. **Hanya** dibaca di server, tidak pernah sampai ke browser. |
| `GEMINI_MODEL` | — | Model utama. Default `gemini-3.5-flash`; fallback otomatis ke `gemini-3.5-flash-lite` lalu `gemini-3.1-flash-lite` bila kelebihan beban. |
| `NEXT_PUBLIC_SITE_URL` | — | URL produksi untuk metadata/Open Graph. |

### Script

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Build produksi |
| `npm run start` | Jalankan hasil build |
| `npm run typecheck` | Cek tipe TypeScript |
| `npm run lint` | ESLint |
| `npm run screenshots` | Ambil ulang screenshot untuk README (butuh Playwright) |

---

## Deploy ke Vercel

1. Push repo ke GitHub.
2. Buka [vercel.com/new](https://vercel.com/new), import repo.
3. Framework terdeteksi otomatis sebagai **Next.js**. Biarkan build command default.
4. Di **Settings → Environment Variables**, tambahkan:
   - `GEMINI_API_KEY` = key kamu
   - *(opsional)* `GEMINI_MODEL`, `NEXT_PUBLIC_SITE_URL`
5. Deploy. ✅

> **Penting:** jangan pernah commit `.env.local`. File `.gitignore` sudah mengecualikan semua file `.env*` asli.

---

## Keamanan

- API key hanya berada di environment server; tidak ada `NEXT_PUBLIC_*` untuk key.
- Semua input divalidasi ulang dengan Zod di server (bukan hanya di client).
- Output AI divalidasi sebelum dikirim ke client.
- Rate limit 10 request/jam per IP untuk mencegah kuota demo habis.
- Respons error tidak membocorkan detail internal ke pengguna.

---

## Keterbatasan

AI bisa membantu menulis, tapi **bukan pengganti penilaian manusia**. Hasil bisa kurang tepat pada kondisi berikut:

- **Data terlalu sedikit** — hanya mengisi nama produk membuat caption generik. Semakin detail keunggulan, target, dan promo, semakin relevan hasilnya.
- **Klaim produk sensitif** — walaupun prompt melarang, AI tetap bisa menyelipkan klaim yang tidak kamu sebutkan (mis. soal halal, kesehatan, sertifikasi). **Selalu periksa ulang sebelum dipublikasikan**, terutama untuk produk makanan, kosmetik, dan kesehatan.
- **Angka & info spesifik** — harga, nomor WhatsApp, alamat toko, kontak, atau jadwal tidak diisi = AI tidak akan (seharusnya) menebak, tapi bisa halus. Tambahkan manual.
- **Humor/kreativitas** — gaya "lucu" tidak selalu pas dengan audiensmu. Sesuaikan dengan suara brand.
- **Postingan biasa bisa terasa terlalu puitis** — karena AI cenderung menulis "indah", kamu mungkin perlu klik **Edit** lalu minta "lebih singkat saja" atau "lebih santai".
- **Endorse & etika** — tanda sponsor disediakan sebagai bantuan, bukan pengganti kewajiban hukum. Pastikan kamu tetap mengikuti aturan platform dan kesepakatan dengan brand.
- **Batas model** — respons kadang dipotong (max token) atau bukan JSON valid. Sistem retry otomatis sekali, tapi jika tetap gagal kamu akan melihat pesan error.
- **Rate limit demo** — 10 request/jam per IP. Rate limiter disimpan di memori proses; di serverless Vercel, antar instance bisa berbeda (lihat pengembangan lanjutan).
- **Riwayat hanya di browser** — hilang kalau cache/localStorage dihapus atau berpindah perangkat.
- **Foto bisa menyesatkan AI** — AI hanya boleh menyebut yang terlihat, tapi tetap bisa salah mengenali objek atau merek. Periksa kembali sebelum diposting.
- **Foto tidak disimpan** — setelah halaman dimuat ulang, foto harus diunggah lagi. Ini disengaja untuk menjaga privasi dan kuota `localStorage`.

---

## Ide Pengembangan Lanjutan

- 🖼️ **Generate gambar produk** dari caption (mis. via model gambar) untuk paket konten lengkap.
- 👤 **Akun pengguna** (NextAuth/Clerk) + simpan riwayat di database (Prisma + PostgreSQL/Supabase).
- 🗄️ **Rate limit persisten** dengan Upstash Redis / Vercel KV agar akurat lintas instance.
- 📅 **Penjadwal konten** — siapkan caption mingguan dan ekspor ke kalender.
- 🌐 **Multi-bahasa** (Indonesia, Inggris, Jawa) dan pilihan dialek lokal.
- 🎨 **Template caption** per industri (mis. template promo, template storytelling).
- 📊 **Analitik sederhana** — caption mana yang paling sering disalin.
- 🔗 **Integrasi WhatsApp API** untuk mengirim broadcast langsung.
- ✅ **Uji otomatis** (Vitest untuk `lib/`, Playwright untuk alur utama).
- 🧪 **A/B variasi** dengan rekomendasi caption terbaik berdasarkan performa.

---

## Lisensi

MIT — bebas dipakai dan dimodifikasi.
