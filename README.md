# 🎙️ SOTA TTS Flow (v1.3 — Dual API + Auto-Leveler Edition)

![Manifest V3](https://img.shields.io/badge/Chrome%20Extension-Manifest%20V3-10b981?style=for-the-badge&logo=googlechrome&logoColor=white)
![Vanilla JS](https://img.shields.io/badge/JavaScript-Vanilla%20ES6%2B-f59e0b?style=for-the-badge&logo=javascript&logoColor=black)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero%20%2F%20No%20Backend-0ea5e9?style=for-the-badge)
![Dual API](https://img.shields.io/badge/Dual%20API-Gemini%20%2B%20ElevenLabs-6366f1?style=for-the-badge)

Ekstensi Chrome berbasis **Side Panel** untuk produksi *Voice Over* (VO) kreator konten dari **1 hingga 20 menit**—dilengkapi **2 Kolom API Key terpisah (Google Gemini & ElevenLabs)**, **Auto-Leveler Penyamarataan Volume Suara (anti naik-turun antar-batch maupun antar-kalimat)**, serta editor bedah *glitch* langsung di browser tanpa backend.

---

## ✨ Pembaruan Utama v1.3

### 🎚️ Penyamarataan Suara (Auto-Leveler + Lookahead Peak Limiter)
Mengatasi masalah klasik VO panjang multi-batch di mana satu batch/kalimat terdengar pelan (`-20 dB`) lalu batch berikutnya tiba-tiba kencang (`-15 dB`):
* **Otomatis Per-Batch & Master:** Menyamakan *speech-gated active RMS* setiap batch ke target standar (`-18 dB` Podcast / `-16 dB` YouTube / `-14 dB` Shorts) sebelum disambung ke master maupun saat ekspor `VO-01..VO-N`.
* **2 Mode Penyamarataan:**
  * **Penuh (Batch + Dinamis Halus):** Sliding-window *speech-gated AGC* dengan *zero-phase smoothing* agar kalimat pelan dan kencang di dalam satu audio tetap konsisten tanpa mengangkat noise saat jeda hening.
  * **Per-Batch Saja (Statis):** Menyamakan rata-rata volume antar-batch tanpa mengubah dinamika internal kalimat.
* **Lookahead Peak Limiter (`-1.0 dBFS`):** Mencegah *clipping*/pecah saat menaikkan segmen yang pelan.
* **Indikator Sebaran Real-Time:** Menampilkan langsung perbandingan sebaran volume sebelum vs sesudah (misalnya `Sebaran 4.9→0.8 dB • Avg -16.0 dB`). Bisa dipakai ulang untuk meratakan file WAV lama lewat **`📂 Muat WAV`**.

### 🔑 Dual API Key Terpisah (Gemini & ElevenLabs)
* **Kolom 1 — Google Gemini API Key:** Khusus penulisan naskah (`gemini-3.5-flash-lite`) dan suara Gemini (`gemini-3.8-flash-tts`), mendukung rotasi multi-key dipisah koma (`,`).
* **Kolom 2 — ElevenLabs API Key:** Khusus suara ElevenLabs (`eleven_multilingual_v2`, `eleven_v3`, `eleven_flash_v2_5`, `eleven_turbo_v2_5`), pemuatan otomatis daftar *Cloned/Premade Voices*, preset gaya (*Stability*, *Similarity*, *Style*, *Speaker Boost*), serta rotasi multi-key tanpa saling mengunci dengan Gemini.
### 🔐 LINK API Key (Gemini & ElevenLabs)
* https://aistudio.google.com/api-keys
* https://elevenlabs.io/app/developers/api-keys


### ✂️ Audio DSP Engine & Bedah Glitch (100% Client-Side)
* **Auto-Cleaner Glitch Ekor:** Meredam jarum listrik dan *static/crackle* di 1,5 detik terakhir tiap batch TTS.
* **Potong Jeda Hening Cerdas:** Memangkas diam berlebih berbasis ambang dB dengan *pre-roll*, *hangover*, dan *zero-crossing*.
* **Pemotong Bagian Tengah Audio (`📍 Dari` / `📍 Sampai`):** Membuang glitch di tengah video mulus dengan *crossfade* 8ms + `↩️ Undo`.
* **Inspektor Per Batch:** Pratinjau, potong awal/ekor (`+150ms`/`+300ms`), atau **`🔄 Ulang`** 1 batch saja tanpa mengulang seluruh naskah 10–20 menit.

---

## 🛠️ Struktur Proyek

```text
SOTA-TTS-VOICE-OVER-AI-DUAL-API/
├── manifest.json     # Manifest V3 (v1.3.0), izin Side Panel, Gemini & ElevenLabs API
├── icon.png          # Logo ekstensi SOTA TTS Flow
├── background.js     # Service worker pembuka Side Panel
├── sidepanel.html    # UI Dual API Key, Naskah, TTS, Auto-Leveler, Bedah Glitch & Batch
├── sidepanel.css     # Tema gelap ringkas panel samping
├── sidepanel.js      # Logika Dual API, DSP Auto-Leveler + Limiter, Glitch Cutter & WAV encoder
└── README.md         # Dokumentasi proyek
```

---

## 🚀 Cara Instalasi / Update Lokal

1. Clone atau tarik pembaruan terbaru:
   ```bash
   git clone https://github.com/afifproblog/SOTA-TTS-VOICE-OVER-AI-DUAL-API.git
   ```
2. Buka `chrome://extensions`, aktifkan **Developer mode**, klik **Load unpacked** (atau klik tombol **Reload ↻** jika sudah terpasang).
3. Klik ikon **SOTA TTS Flow** di toolbar Chrome untuk membuka Side Panel.

---

## 🎬 Design by

* **YouTube:** [@shouttashort](https://youtube.com/@shouttashort)
* **Threads:** [@afifnugraha12](https://threads.net/@afifnugraha12)
