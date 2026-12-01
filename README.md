# 🎙️ SOTA TTS Flow (v1.2 — Dual API: Gemini & ElevenLabs)

![Manifest V3](https://img.shields.io/badge/Chrome%20Extension-Manifest%20V3-10b981?style=for-the-badge&logo=googlechrome&logoColor=white)
![Vanilla JS](https://img.shields.io/badge/JavaScript-Vanilla%20ES6%2B-f59e0b?style=for-the-badge&logo=javascript&logoColor=black)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero%20%2F%20No%20Backend-0ea5e9?style=for-the-badge)
![Gemini API](https://img.shields.io/badge/Powered%20by-Gemini%20API-6366f1?style=for-the-badge&logo=googlegemini&logoColor=white)
![ElevenLabs API](https://img.shields.io/badge/Voice%20Engine-ElevenLabs%20API-0284c7?style=for-the-badge&logo=elevenlabs&logoColor=white)

Ekstensi Chrome berbasis **Side Panel** untuk mempercepat produksi *Voice Over* (VO) kreator konten—dari riset & penulisan naskah **1 hingga 20 menit**, generasi audio multi-batch berbasis **Dual API (Google Gemini TTS & ElevenLabs TTS)**, hingga pembersihan jeda dan bedah *glitch* langsung di browser tanpa server tambahan.

---

## 💡 Masalah yang Diselesaikan

Produksi VO panjang (5–20 menit) menggunakan TTS AI sering mentok di empat masalah klasik:
1. **Kuota API cepat habis** di tengah generasi naskah panjang.
2. **Angka dan singkatan salah baca** (misalnya `1856`, `km`, `°C`, atau persentase).
3. **Napas AI habis & muncul *glitch static/crackle*** di ujung batch—yang ketika digabung langsung berubah menjadi *glitch* di tengah audio.
4. **Harus mengulang dari nol** saat hanya 1 segmen yang rusak atau perlu membuka DAW terpisah hanya untuk memotong 1 detik suara kotor.

**SOTA TTS Flow v1.2** menyelesaikan seluruh alur tersebut langsung di dalam satu panel samping browser, kini dengan fleksibilitas penuh memilih suara **Google Gemini** atau **ElevenLabs**.

---

## ✨ Fitur Utama

### 1. Mesin Naskah & Riset Otomatis (1–20 Menit)
- **100 Bank Ide Judul** lintas 10 kategori (Sejarah Penemuan, Cara Kerja, Kronologi, Misteri, Nusantara, Tokoh, dll.) + fitur kembangkan 4 variasi judul otomatis.
- **4 Mode Sumber Riset Gratis:** *Murni Gemini AI*, *Wikipedia + Google News RSS*, *Wikipedia Saja*, atau *Google News RSS Saja* sebagai referensi faktual sebelum menyusun naskah.
- **Generator Naskah Terstruktur:** Mendukung target durasi `1 menit (Shorts)` hingga `20 menit` (1 baris = 1 kalimat padat, siap diedit bebas).

### 2. Dual API TTS (Google Gemini & ElevenLabs) + Anti-Limit
- **2 Kolom API Key Terpisah & Routing Otomatis:**
  - **Kolom 1 (Gemini Key):** Khusus untuk riset/penulisan naskah dan engine **Google Gemini TTS**.
  - **Kolom 2 (ElevenLabs Key):** Khusus untuk engine **ElevenLabs TTS** (bisa dipakai meski Kolom 1 kosong, dan bebas gonta-ganti engine tanpa bentrok).
- **Multi-API Key Auto-Rotation (Gemini & ElevenLabs):** Tempel beberapa API Key sekaligus (pisahkan dengan koma `,`); ekstensi otomatis berpindah ke key berikutnya saat mendeteksi limit (`HTTP 429` / kuota habis).
- **Dukungan Penuh ElevenLabs TTS:**
  - **Auto-Load Daftar Voice:** Otomatis menyedot seluruh *Premade Voices*, *Voice Library*, hingga *Cloned Voices* dari akun ElevenLabs, plus input *Custom Voice ID*.
  - **Pilihan Model:** `Multilingual v2` (terbaik untuk Bahasa Indonesia), `Eleven v3` (ekspresif), `Flash v2.5` (cepat & hemat kuota), dan `Turbo v2.5`.
  - **Preset Gaya & Kontrol Parameter:** Standar, Dokumenter Berat, Santai Ngobrol, Misteri/Dramatis, Hype Fakta Cepat, Tenang & Lembut, serta mode Custom (`Stability`, `Similarity`, `Style Exaggeration`, dan `Speaker Boost`).
- **14 Pilihan Suara Gemini & Preset Gaya:** Mendukung karakter suara *Tutor*, *Commercial*, *Storyteller*, *Studio Klasik*, plus input *Custom Voice*.
- **Kontrol Ukuran Batch, Kamus Pelafalan & Angka Terbilang:** Pecah otomatis per `4–15` kalimat, konversi angka (`1856` → *seribu delapan ratus lima puluh enam*) dan singkatan (`km`, `kg`, `°C`, `vs`) khusus untuk suara TTS tanpa merusak teks asli pada ekspor `naskah.txt`.

### 3. Audio DSP Engine (100% Client-Side) & Bedah Glitch
- **Pipeline Audio Seragam (24 kHz):** Output MP3 ElevenLabs otomatis di-decode dan di-resample ke 24 kHz mono agar 100% kompatibel dengan seluruh fitur DSP dan penggabungan WAV.
- **Auto-Cleaner Glitch Ekor:** Memindai 1,5 detik terakhir tiap batch (berbasis analisis RMS, Peak, *Slew Rate*, dan *Zero-Crossing Rate*) untuk meredam jarum listrik dan semburan *static/crackle* khas akhir batch TTS.
- **Potong Jeda Hening Cerdas:** Memangkas hening berlebih berdasarkan ambang dB dan durasi diam dengan *pre-roll*, *hangover*, serta pencarian *zero-crossing* agar suku kata tidak pernah terpotong kasar.
- **✂️ Pemotong Bagian Tengah Audio (Rentang Detik):** Putar audio di player, tandai titik awal (`📍 Dari`) dan akhir (`📍 Sampai`) glitch di tengah video, lalu buang mulus dengan *zero-crossing* + *crossfade* 8ms lengkap dengan tombol `↩️ Undo`.
- **🧩 Inspektor Per Batch:** Putar pratinjau tiap batch secara terpisah, potong awal/ekor per batch (`+150ms` / `+300ms`), atau klik **`🔄 Ulang`** untuk meng-generate ulang **1 batch bermasalah saja** (mengikuti engine Gemini/ElevenLabs yang sedang aktif)—audio master otomatis tersambung kembali.
- **📂 Muat File WAV Lokal:** Dapat dipakai sebagai pemotong *glitch* cepat untuk file audio lama yang sudah ada di komputer.

### 4. Ekspor Fleksibel
- `vo-<judul>.wav` — Audio final 24 kHz mono bersih siap edit/render.
- `vo-<judul>-asli.wav` — Audio mentah sebelum pemotongan.
- `naskah-<judul>.txt` — Naskah bersih 1 baris per kalimat.
- `VO-01` s/d `VO-N` — Unduh seluruh batch secara terpisah (kompatibel untuk pipeline animasi/estafet multi-file).

---

## 🛠️ Arsitektur & Sorotan Teknis

Dirancang ringan tanpa *framework* maupun *build step*—seluruh pemrosesan sinyal audio berjalan lokal di memori browser:

- **Platform:** Chrome Extension Manifest V3 (`sidePanel`, `storage`, `clipboardWrite`) — minimum Chrome/Edge/Brave v114+.
- **AI Pipeline:**
  - **Naskah & Judul:** `gemini-3.5-flash-lite`
  - **Voice Over (Dual Engine):** `gemini-3.8-flash-tts` (raw PCM 16-bit 24 kHz) & **ElevenLabs API v1** (`mp3_44100_128` di-resample via `OfflineAudioContext` ke 24 kHz).
- **Client-Side Audio DSP:** Manipulasi buffer `Float32Array`, *DC offset removal*, *cosine fade/crossfade*, deteksi *zero-crossing*, dan *RIFF/WAV binary encoder* murni dengan `ArrayBuffer` & `DataView`.
- **Zero Backend & Privacy-First:** API Key dan progres naskah tersimpan secara lokal di `chrome.storage.local` dan hanya berkomunikasi langsung ke endpoint resmi Google Gemini API, ElevenLabs API, Wikipedia API, serta Google News RSS.

### Struktur Proyek

```text
SOTA-TTS-FLOW/
├── manifest.json     # Konfigurasi Manifest V3, ikon, izin host Gemini & ElevenLabs
├── icon.png          # Logo ekstensi SOTA TTS Flow
├── background.js     # Service worker pembuka Side Panel saat ikon diklik
├── sidepanel.html    # Antarmuka panel samping (2 Kolom API Key, Naskah, Dual TTS, Bedah Glitch)
├── sidepanel.css     # Tema gelap ringkas khusus panel samping
├── sidepanel.js      # Logika Dual API multi-key, riset Wiki/News, DSP audio, & WAV encoder
└── README.md         # Dokumentasi proyek
```

---

## 🚀 Cara Instalasi (Load Unpacked — 1 Menit)

1. Unduh atau clone repositori ini:
   ```bash
   git clone https://github.com/afifproblog/SOTA-TTS-VOICE-OVER-AI-DUAL-API.git
   ```
2. Buka browser berbasis Chromium (**Chrome / Edge / Brave**), lalu akses `chrome://extensions`.
3. Aktifkan **Developer mode** di pojok kanan atas.
4. Klik **Load unpacked**, lalu pilih folder hasil clone/ekstrak.
5. Klik ikon ekstensi **SOTA TTS Flow** di toolbar untuk membuka Side Panel.

---

## 📖 Cara Penggunaan Singkat

1. **Masukkan API Key (2 Kolom Terpisah):**
   - Klik **🔑 API Key** di kanan atas.
   - **Kolom 1 (Gemini Key):** Tempel 1 atau beberapa API Key dari [Google AI Studio](https://aistudio.google.com/apikey) (pisahkan dengan koma `,` untuk rotasi otomatis).
   - **Kolom 2 (ElevenLabs Key):** Tempel API Key dari dashboard ElevenLabs. Pastikan izin (*permissions*) pada API Key ElevenLabs sudah mengaktifkan **`Text to Speech → Access`** dan **`Voices → Read`**, lalu klik **🔄 Voice** untuk memuat daftar suara akunmu.
2. **Siapkan Naskah:** Pilih ide atau ketik judul sendiri, pilih mode riset & durasi target (`1–20 menit`), lalu klik **✍️ Tulis naskah dari judul** (atau langsung tempel naskahmu sendiri).
3. **Pilih Engine & Generate Suara:** Pilih engine di dropdown **Engine Voice Over (TTS)** (`Google Gemini TTS` atau `ElevenLabs TTS`), atur karakter suara/model/gaya, lalu klik **⚡ Buat Suara VO Instan**.
4. **Cek & Bedah Glitch (Bila Perlu):**
   - Jika ada *glitch* di ujung salah satu batch, buka **🧩 Kontrol Per Batch**, potong ekornya (`+150ms`/`+300ms`) atau klik **🔄 Ulang** khusus batch tersebut.
   - Jika ada *glitch* di tengah audio, pause di player utama → klik **📍 Dari** → geser ke akhir glitch → klik **📍 Sampai** → klik **✂️ Buang Bagian Tengah Ini**.
5. **Unduh Hasil:** Klik **⬇️ Unduh WAV Final**, **📦 WAV + naskah**, atau **🗂️ Unduh Semua Batch Terpisah**.

---

## 🔒 Catatan Keamanan

- Jangan pernah memasukkan API Key secara *hardcode* ke dalam kode sebelum melakukan `git push`.
- Seluruh API Key yang dimasukkan lewat antarmuka ekstensi hanya tersimpan secara lokal di profil browser perangkat masing-masing.
- Untuk ElevenLabs, disarankan menggunakan API Key dengan izin terbatas (*scoped key*: hanya `Text to Speech: Access` dan `Voices: Read`) serta mengaktifkan fitur *Auto-disable if leaked*.

---

## 🎬 Design by

Dibangun sebagai alat bantu produksi harian untuk konten edukasi & visual dokumenter di YouTube.

- **YouTube:** [@shouttashort](https://youtube.com/@shouttashort)
- **Threads:** [@afifnugraha12](https://threads.net/@afifnugraha12)

---

*Proyek ini dirilis untuk keperluan edukasi, portofolio, dan produktivitas kreator konten.*
