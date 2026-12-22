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
