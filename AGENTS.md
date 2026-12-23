# AGENTS.md — Konstitusi Reading Atelier

Berkas ini wajib dirujuk sebelum setiap prompt implementasi di Reading Atelier (`perpustakaan-pribadi/`). Seluruh aturan berasal dari `docs/SRS.md` Bagian 1.4 dan Bagian 2.3.

---

## Alur Kerja Spec-Driven Development

Setiap pengerjaan fitur atau perbaikan wajib mengikuti siklus:

**Specify → Plan → Tasks → Implement → Converge**

---

## Lima Aturan Keras Anti-Halusinasi (Bagian 1.4)

1. **Scoped File Boundary**

   Agen hanya boleh menyunting berkas yang tercantum dalam kolom Pemetaan Berkas pada User Story aktif. Menyentuh berkas di luar daftar wajib meminta persetujuan pengembang terlebih dahulu.

2. **Deklarasi Ambiguitas Eksplisit**

   Bila ditemukan ketidaksesuaian skema lokal atau konfigurasi lingkungan, agen dilarang menebak dan wajib menuliskan penanda `[NEEDS CLARIFICATION: ...]` sebelum mengubah kode.

3. **Verifikasi Deterministik Wajib**

   Penyelesaian setiap User Story hanya sah berdasarkan keluaran perintah deterministik:
   - `npx tsc --noEmit`
   - `npm run lint`
   - `npm run build`
   - `npx vitest --project=storybook`

   Bukan sekadar penilaian subjektif agen.

4. **Larangan Pola Terlarang (Hard Guardrails)**

   Agen dilarang:
   - Menuliskan nilai warna hex/rgba mentah di luar `src/app/globals.css`.
   - Memakai `motion.*` di dalam `<LazyMotion strict>` (wajib `m.*`).
   - Mengimpor `react-pdf` tanpa `next/dynamic(..., { ssr: false })`.
   - Menggunakan `getSession()` untuk otorisasi server (wajib `getClaims()`).

5. **Pembaruan Spec-Anchored**

   Setiap penyesuaian token warna, skema SQL, atau kontrak API wajib memperbarui `docs/SRS.md` dan RTM pada commit yang sama agar spesifikasi tidak menjadi dokumen usang yang menyimpang dari kode (*kept-and-drifted*).

---

## Standar Desain Hybrid Airy Neumorphism Anti-AI-Slop (Bagian 2.3)

### Permukaan & Batas

- **Pola Terlarang**: Ghost card berbayangan lebar tanpa batas tegas, kartu bersarang berulang, `rounded-2xl` seragam, dan latar krem refleksif.
- **Standar Wajib**: Bayangan ganda halus + border `--border-control` (kontras ≥3,0:1, WCAG 1.4.11) pada seluruh input, tombol sekunder, dan slider. Tombol utama wajib memakai `--btn-bg` dan `--btn-fg` (kontras AAA).

### Tipografi

- **Pola Terlarang**: Inter tunggal tanpa hierarki, tajuk serif italic raksasa rata tengah + pil eyebrow, serif pada tombol UI.
- **Standar Wajib**:
  - Fraunces (`--font-display`) untuk tajuk editorial, judul buku, kutipan, dan isi bacaan.
  - Inter (`--font-sans`) untuk kontrol UI dan metadata.
  - JetBrains Mono (`--font-mono`) untuk label ringkas, bukan body copy.
  - Maksimal satu kata italic dan satu warna aksen pada `<h1>`.

### Top Bar Melayang

- **Pola Terlarang**: Menumpuk banyak tombol baru atau menghapus komposisi melayang.
- **Standar Wajib**: Pertahankan komposisi utuh `Atelier ✦ | [ikon + sapaan/cuaca] | [Atelier] Koleksi Review`.
- Slot sapaan kiri menjadi `<button>` dengan `aria-expanded` dan `aria-controls` yang membuka Popover Atmosfer (`transform-origin: top left`) berisi:
  - Pemilih Fase Waktu (Auto, Pagi, Siang, Senja, Malam).
  - Simulasi Cuaca (Auto, Cerah, Mendung, Hujan).
  - Soundboard ringkas.
  - Tombol jeda gerak (`Tenangkan latar`).

### Token OKLCH 4 Fase

- Seluruh warna wajib mengonsumsi 20 token semantik × 4 fase (`pagi`, `siang`, `senja`, `malam`) yang didefinisikan sebagai Single Source of Truth di `src/app/globals.css`.
- Token `--decor-pink` khusus bintang logo `✦` dan ornamen non-teks; dilarang digunakan untuk teks kecil.
- Indikator fokus keyboard menggunakan `outline: 2px solid var(--focus-ring)`.

### Copywriting Quiet Warmth

- **Pola Terlarang**: Nada chatbot persuasif, hiperbola, tanda seru beruntun, dan em-dash berlebihan.
- **Standar Wajib**: Kalimat deklaratif pendek dan tenang.
- Contoh copywriting wajib:
  - Subjudul Hero: `Catatan bacaan, progres halaman, dan kesan yang ingin disimpan.`
  - Status kosong: `Belum ada buku di rak ini.`
  - Cuaca: `Hujan sore di Yogyakarta.`
  - Tombol audio: `Putar hujan`

---

## Art Direction v2 — Editorial Salon

Prinsip baku untuk seluruh fase pengembangan UI berikutnya (tanpa membuang DNA palet Pink–Biru–Ungu + Navy, 4 fase OKLCH Pagi/Siang/Senja/Malam, floating Top Bar, dan `Book3D`):

- **Object-first, card-last (bebas *card prison*):** Hindari membungkus Hero, daftar buku, statistik, dan ulasan ke dalam kotak membulat seragam; bangun hierarki memakai *whitespace*, garis `1px solid var(--hairline)`, dan *Swiss grid* 12-kolom.
- **Rasio warna 75 / 20 / 5:** 75% kanvas atmosfer `--surface` + tekstur kertas tipis, 20% tinta struktur `--ink` (Navy) & garis `1px`, 5% aksen; *glassmorphism* dibatasi eksklusif untuk floating `Navbar`, Popover, dan modal/drawer aktif.
- **Tipografi editorial:** Display `Fraunces` raksasa (`clamp(3.25rem, 6.8vw, 6.25rem)`, *leading* rapat `0.96–1.05`, *tracking* negatif `-0.03em`) dipasangkan dengan label `JetBrains Mono` `11–12px` (`+0.08em`), maksimal 1 kata *italic* per tajuk.
- **Kurva gerak tunggal:** Gunakan `--ease-atelier` (`cubic-bezier(0.22, 1, 0.36, 1)`) untuk gerak besar dan *spring* teredam tanpa *bounce* berlebih; transisi halaman maksimal `≤350–400ms`; `<h1>` LCP wajib `opacity: 1` statis.

---

## Hierarki Kebenaran, Ekosistem Skill, & Disiplin Lingkungan Windows

1. **Hierarki Kebenaran (Anti-Konflik Skill):**
   - `AGENTS.md` dan skill kustom `.agents/skills/reading-atelier-craft/SKILL.md` **selalu menang** atas rekomendasi gaya umum dari skill pihak ketiga (seperti `impeccable` maupun `emil-design-eng`). Floating `Navbar.tsx` (`z-40`) dan 4 fase OKLCH Pink–Biru–Ungu (+ Navy) tidak boleh dirombak sepihak.
   - Aktifkan maksimal 2–3 skill yang relevan per sesi agar konteks tetap fokus.

2. **Satu Sumber Aturan Motion:**
   - Seluruh animasi dikunci pada **Framer Motion 12 (`m.*`)** dan CSS transisi/mask.
   - **Dilarang** mencampur GSAP (`greensock/gsap-skills`, `kylezantos/design-motion-principles`) atau Three.js dengan Framer Motion 12.

3. **Batas Heap Windows & Verifikasi Berurutan:**
   - Pada mesin Windows PowerShell 5.1, jalankan gerbang verifikasi secara **berurutan (JANGAN paralel)** dengan batas heap 768 MB untuk build:
     1. `npx tsc --noEmit`
     2. `npm run lint`
     3. `$env:NODE_OPTIONS='--max-old-space-size=768'; npm run build`

4. **Disiplin Git (Branch `v2`):**
   - Bekerja di branch `v2`. **HARAM** menjalankan `git add .` atau `git push --force`.
   - Stage hanya berkas yang secara eksplisit termasuk cakupan tahap aktif; jangan pernah commit `.env.local`, fixture mock lokal, atau PDF pribadi.
