// sidepanel.js - SOTA TTS Cepat v1.3 (Gemini + ElevenLabs + Auto-Leveler Penyamarataan Volume + Long-Script + Per-Batch Trim/Retry + Mid-Audio Glitch Cutter)
// Model AI Gemini TIDAK diubah: teks = gemini-3.5-flash-lite, suara = gemini-3.8-flash-tts.
const state = {
  researchSourceMode: 'gemini_only', // 'gemini_only' | 'wiki_news' | 'wiki_only' | 'news_only'
  activeApiKeyIndex: 0,
  activeElApiKeyIndex: 0,
  barisNaskahAsli: [],
  kalibrasi: {},
  batches: [],         // [{ index, startSentenceIdx, endSentenceIdx, sentences, text, rawSamples, trimmedSamples, trimStartMs, trimEndMs, previewUrl }]
  middleCuts: [],      // [{ startSec, endSec }]
  sampleRate: 24000,
  voiceTerakhir: 'Fola',
  rawSamples: null,
  baseSilenceTrimmedSamples: null,
  rawAudioOriginalDuration: 0,
  trimmedAudioBlob: null,
  trimmedAudioDuration: 0,
  elVoicesLoaded: false
};

const EBOOK_IDEAS = {
  sejarah: [
    'Siapa yang Menemukan Sabun Pertama Kali?',
    'Bagaimana Manusia Purba Menemukan Cara Membuat Roti?',
    'Sejarah Kelam di Balik Penemuan Listrik Arus Bolak-Balik Nikola Tesla',
    'Bagaimana Kertas Pertama Kali Ditemukan di Tiongkok Kuno?',
    'Siapa Penemu Internet yang Sebenarnya Jarang Diketahui Orang?',
    'Kisah Tak Terduga di Balik Penemuan Antibiotik Penisilin',
    'Bagaimana Manusia Pertama Kali Menjinakkan Api?',
    'Sejarah Penemuan Uang Kertas dan Rahasia Bank Dunia',
    'Bagaimana Mesin Uap Mengubah Nasib Jutaan Pekerja?',
    'Asal-Usul Penemuan Kacamata dan Lensa Optik'
  ],
  bagaimana_jika: [
    'Bagaimana Jika Manusia Tidak Perlu Tidur Selamanya?',
    'Apa yang Terjadi Jika Bumi Berhenti Berputar Selama 5 Detik?',
    'Bagaimana Jika Seluruh Es di Antartika Mencair Besok Pagi?',
    'Apa Jadinya Jika Listrik di Seluruh Dunia Padam Selama 1 Tahun?',
    'Bagaimana Jika Dinosaurus Tidak Pernah Punah dari Muka Bumi?',
    'Apa yang Terjadi Jika Bulan Meledak atau Menghilang?',
    'Bagaimana Jika Manusia Bisa Menggunakan 100 Persen Kapasitas Otaknya?',
    'Apa Jadinya Jika Uang Dihapuskan dari Peradaban Manusia?',
    'Bagaimana Jika Oksigen di Bumi Meningkat Dua Kali Lipat?',
    'Apa yang Terjadi Jika Internet Mati Total di Seluruh Dunia?'
  ],
  zaman_dulu: [
    'Seperti Apa Hidup Jadi Bajak Laut di Abad ke-17?',
    'Seberapa Mengerikan Pengobatan Medis di Abad Pertengahan?',
    'Bagaimana Kehidupan Sehari-hari Prajurit Majapahit di Masa Kejayaan?',
    'Seperti Apa Rasanya Hidup di Kota Romawi Kuno Tanpa Listrik?',
    'Bagaimana Manusia Zaman Dulu Bertahan Hidup Saat Wabah Hitam?',
    'Seperti Apa Kehidupan Pekerja Pembuat Piramida Mesir Kuno?',
    'Bagaimana Cara Orang Zaman Dulu Menyimpan Es di Tengah Gurun?',
    'Seperti Apa Kehidupan Gladiator di Balik Penjara Colosseum?',
    'Bagaimana Rasanya Menjadi Penjelajah Samudra di Abad ke-15?',
    'Seperti Apa Sistem Hukum dan Hukuman di Zaman Babilonia?'
  ],
  misteri: [
    'Mengapa Kebakaran Hutan Kalimantan Sangat Sulit Dipadamkan?',
    'Misteri Hilangnya Pesawat MH370 yang Belum Terpecahkan',
    'Siapa Sebenarnya Jack the Ripper yang Tak Pernah Tertangkap?',
    'Misteri Manuskrip Voynich yang Gagal Dibaca Ilmuwan Dunia',
    'Apa yang Sebenarnya Terjadi di Insiden Celah Dyatlov?',
    'Misteri Hilangnya Koloni Roanoke Tanpa Jejak Sedikitpun',
    'Mengapa Segitiga Bermuda Menelan Begitu Banyak Kapal dan Pesawat?',
    'Misteri Suara Bloop di Dasar Samudra Pasifik',
    'Rahasia Kota Kuno Atlantis: Mitos atau Peradaban yang Tenggelam?',
    'Misteri Sinyal Wow dari Luar Angkasa yang Belum Terjawab'
  ],
  ranking: [
    '7 Hewan Paling Mematikan di Hutan Kalimantan',
    '5 Kesalahan Terbesar dalam Sejarah Sains yang Mengubah Dunia',
    '7 Tempat Terlarang di Bumi yang Tidak Boleh Dikunjungi Manusia',
    '5 Penemuan Kuno yang Teknologinya Lebih Maju dari Zaman Modern',
    '7 Bencana Alam Terdahsyat dalam Catatan Sejarah Manusia',
    '5 Harta Karun Terbesar yang Masih Hilang Hingga Hari Ini',
    '7 Eksperimen Sains Paling Berbahaya yang Pernah Dilakukan',
    '5 Kota Hantu Paling Mencekam yang Ditinggalkan Penduduknya',
    '7 Pekerjaan Paling Ekstrem dan Berbahaya di Dunia',
    '5 Kebetulan Sejarah Paling Mustahil tapi Nyata'
  ],
  cara_kerja: [
    'Bagaimana Pesawat Terbang Seberat Ratusan Ton Bisa Mengangkasa?',
    'Bagaimana Cara Kerja Kapal Selam Nuklir Bertahan Berbulan-bulan di Bawah Laut?',
    'Bagaimana Kabel Bawah Laut Menghubungkan Internet Seluruh Benua?',
    'Bagaimana Cara Kerja Vaksin Melatih Sistem Imun Tubuh Kita?',
    'Bagaimana Mesin Pencari Google Menemukan Jawaban dalam 0,1 Detik?',
    'Bagaimana Cara Kerja Reaktor Nuklir Menghasilkan Listrik Raksasa?',
    'Bagaimana Satelit GPS Mengetahui Lokasi Kita dengan Sangat Akurat?',
    'Bagaimana Cara Kerja Otak Manusia Saat Sedang Bermimpi?',
    'Bagaimana Layar Sentuh Smartphone Mengenali Jari Manusia?',
    'Bagaimana Kotak Hitam Pesawat Bisa Tahan Ledakan dan Dasar Laut?'
  ],
  fakta_aneh: [
    'Hal Aneh yang Dianggap Normal di Zaman Romawi Kuno',
    'Fakta Unik Tubuh Manusia yang Jarang Disadari Banyak Orang',
    'Mengapa Ada Danau Berwarna Merah Darah di Tengah Gurun?',
    'Fenomena Hujan Hewan dari Langit yang Pernah Tercatat Sejarah',
    'Mengapa Waktu Berjalan Lebih Lambat di Dekat Benda Bermassa Besar?',
    'Fakta Mengejutkan tentang Kedalaman Palung Mariana',
    'Mengapa Kucing Selalu Mendarat dengan Kakinya?',
    'Tanaman Paling Berbahaya yang Bisa Membuat Manusia Tertawa',
    'Pulau Unik yang Dihuni Lebih Banyak Kelinci daripada Manusia',
    'Fakta Aneh di Balik Perang Melawan Burung Emu di Australia'
  ],
  kronologi: [
    'Kronologi Tsunami Aceh 2004 dari Detik Pertama Gempa',
    'Detik-Detik Meletusnya Gunung Krakatau 1883 yang Menggelapkan Dunia',
    'Kronologi Tenggelamnya Kapal Titanic di Malam Dingin Atlantik',
    'Detik-Detik Bencana Reaktor Nuklir Chernobyl Tahun 1986',
    'Kronologi Pendaratan Apollo 11 Pertama Kali di Permukaan Bulan',
    'Detik-Detik Meletusnya Gunung Tambora yang Mengubah Iklim Dunia',
    'Kronologi Runtuhnya Tembok Berlin yang Mengakhiri Perang Dingin',
    'Detik-Detik Penyelamatan Dramatis 33 Penambang di Chili',
    'Kronologi Pendaratan Darurat Pesawat di Sungai Hudson',
    'Detik-Detik Penemuan Makam Firaun Tutankhamun di Mesir'
  ],
  nusantara: [
    'Misteri dan Sejarah Asli di Balik Legenda Roro Jonggrang',
    'Kisah Sumpah Palapa Gajah Mada Menyatukan Nusantara',
    'Asal-Usul Danau Toba: Antara Legenda Rakyat dan Letusan Supervolcano',
    'Sejarah Kejayaan Jalur Rempah Nusantara yang Diperebutkan Dunia',
    'Legenda Malin Kundang dan Jejak Batu di Pantai Air Manis',
    'Kisah Kapal Raksasa Jung Jawa yang Lebih Besar dari Kapal Columbus',
    'Misteri Situs Gunung Padang: Struktur Punden Berundak Tertua?',
    'Sejarah Benteng Pertahanan Terkuat di Kepulauan Banda',
    'Kisah Perjuangan Sultan Hasanuddin Ayam Jantan dari Timur',
    'Legenda Asal-Usul Nama Kota Banyuwangi dan Kesetiaan Sri Tanjung'
  ],
  tokoh: [
    'Perjalanan Hidup B.J. Habibie: Bapak Teknologi Dirgantara Indonesia',
    'Kisah Nikola Tesla: Ilmuwan Jenius yang Hidupnya Berakhir Sunyi',
    'Bagaimana Bill Gates dan Paul Allen Membangun Microsoft dari Garasi?',
    'Kisah Dennis Ritchie: Sang Pencipta Bahasa C dan Unix yang Terlupakan',
    'Perjalanan Albert Einstein Mengubah Fisika Modern dari Kantor Paten',
    'Kisah Cut Nyak Dhien: Strategi Gerilya Tak Terkalahkan di Hutan Aceh',
    'Bagaimana Steve Jobs Dipecat dari Apple Lalu Kembali Menyelamatkannya?',
    'Kisah Alan Turing: Pemecah Kode Enigma dan Bapak Komputer Modern',
    'Perjalanan Marie Curie: Peraih Dua Nobel di Tengah Keterbatasan',
    'Kisah Thomas Alva Edison dan 1000 Percobaan Bola Lampu Pijar'
  ]
};

const ELEVENLABS_STYLE_PRESETS = {
  standar:          { stability: 0.50, similarity: 0.75, style: 0.00, boost: true },
  dokumenter_berat: { stability: 0.68, similarity: 0.80, style: 0.25, boost: true },
  santai:           { stability: 0.40, similarity: 0.75, style: 0.35, boost: true },
  misteri:          { stability: 0.32, similarity: 0.80, style: 0.60, boost: true },
  hype:             { stability: 0.30, similarity: 0.75, style: 0.50, boost: true },
  tenang:           { stability: 0.78, similarity: 0.75, style: 0.10, boost: false }
};

const setLog = (msg) => {
  const el = document.getElementById('statusLog');
  if (el) el.textContent = msg;
};

document.getElementById('btnToggleApiDrawer').addEventListener('click', () => {
  const dr = document.getElementById('apiDrawer');
  dr.style.display = dr.style.display === 'none' ? 'flex' : 'none';
});
document.getElementById('btnToggleKey').addEventListener('click', () => {
  const inp = document.getElementById('inputApiKey');
  inp.type = inp.type === 'password' ? 'text' : 'password';
});
document.getElementById('btnToggleElKey')?.addEventListener('click', () => {
  const inp = document.getElementById('inputElApiKey');
  if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
});

// ==================== MANAJEMEN 2 KOLOM API KEY (KOLOM 1: GEMINI | KOLOM 2: ELEVENLABS) ====================
function ambilDaftarApiKeyValid() {
  const raw = (document.getElementById('inputApiKey')?.value || '').trim();
  if (!raw) return [];
  return raw
    .split(/[\s,;|\n]+/)
    .map((k) => k.trim())
    .filter((k) => k.length >= 20 && !/^sk_/i.test(k));
}

function ambilDaftarElevenLabsKeyValid() {
  const raw = (document.getElementById('inputElApiKey')?.value || '').trim();
  if (!raw) return [];
  return raw
    .split(/[\s,;|\n]+/)
    .map((k) => k.trim())
    .filter((k) => k.length >= 16 && !/^AIza/i.test(k));
}

function ambilElevenLabsApiKey() {
  const keys = ambilDaftarElevenLabsKeyValid();
  if (keys.length === 0) return '';
  return keys[state.activeElApiKeyIndex % keys.length];
}

function updateApiBadge() {
  const rawGem = (document.getElementById('inputApiKey')?.value || '').trim();
  const keys = ambilDaftarApiKeyValid();
  const badge = document.getElementById('badgeApiStatus');
  if (badge) {
    if (rawGem && keys.length === 0 && /^sk_/i.test(rawGem)) {
      badge.textContent = '⚠️ Ini Key ElevenLabs! Pindah ke Kolom 2';
      badge.style.color = '#fbbf24';
    } else if (keys.length > 1) {
      const activeIdx = (state.activeApiKeyIndex % keys.length) + 1;
      badge.textContent = `✓ ${keys.length} Key Siap (#${activeIdx})`;
      badge.style.color = '#34d399';
    } else if (keys.length === 1) {
      badge.textContent = '✓ Gemini Key Aktif';
      badge.style.color = '#34d399';
    } else {
      badge.textContent = 'Belum Diisi';
      badge.style.color = '#94a3b8';
    }
  }

  const rawEl = (document.getElementById('inputElApiKey')?.value || '').trim();
  const elKeys = ambilDaftarElevenLabsKeyValid();
  const elBadge = document.getElementById('badgeElApiStatus');
  if (elBadge) {
    if (rawEl && elKeys.length === 0 && /^AIza/i.test(rawEl)) {
      elBadge.textContent = '⚠️ Ini Key Gemini! Pindah ke Kolom 1';
      elBadge.style.color = '#fbbf24';
    } else if (!state.elVoicesLoaded) {
      if (elKeys.length > 1) {
        const activeElIdx = (state.activeElApiKeyIndex % elKeys.length) + 1;
        elBadge.textContent = `✓ ${elKeys.length} Key (#${activeElIdx})`;
        elBadge.style.color = '#7dd3fc';
      } else if (elKeys.length === 1) {
        elBadge.textContent = '✓ Key Siap (Klik 🔄)';
        elBadge.style.color = '#7dd3fc';
      } else {
        elBadge.textContent = 'Belum Diisi';
        elBadge.style.color = '#94a3b8';
      }
    }
  }
}

function sinkronkanUiEngineTts() {
  const engine = document.getElementById('selectTtsEngine')?.value || 'gemini';
  const isEl = engine === 'elevenlabs';

  const boxGemini = document.getElementById('boxGeminiVoiceConfig');
  const boxEl = document.getElementById('boxElevenLabsConfig');
  if (boxGemini) boxGemini.style.display = isEl ? 'none' : 'block';
  if (boxEl) boxEl.style.display = isEl ? 'flex' : 'none';

  // Sorot kolom API Key yang sedang dipakai untuk Generate TTS
  const colGem = document.getElementById('colApiGemini');
  const colEl = document.getElementById('colApiElevenLabs');
  const pillGem = document.getElementById('badgeGeminiActivePill');
  const pillEl = document.getElementById('badgeElActivePill');

  if (colGem) {
    colGem.style.borderColor = isEl ? '#1b352a' : '#10b981';
    colGem.style.opacity = isEl ? '0.72' : '1';
  }
  if (colEl) {
    colEl.style.borderColor = isEl ? '#38bdf8' : '#1e3a5f';
    colEl.style.opacity = isEl ? '1' : '0.72';
  }
  if (pillGem) pillGem.style.display = isEl ? 'none' : 'inline-block';
  if (pillEl) pillEl.style.display = isEl ? 'inline-block' : 'none';

  const btnGen = document.getElementById('btnBuatSuaraLangsung');
  if (btnGen && !btnGen.disabled) {
    btnGen.textContent = isEl
      ? '⚡ Buat Suara VO Instan (ElevenLabs)'
      : '⚡ Buat Suara VO Instan (Google Gemini)';
  }
}

function terapkanPresetGayaElevenLabs(presetKey) {
  const p = ELEVENLABS_STYLE_PRESETS[presetKey];
  if (!p) return;
  const s = document.getElementById('inputElStability');
  const sim = document.getElementById('inputElSimilarity');
  const st = document.getElementById('inputElStyle');
  const bst = document.getElementById('chkElSpeakerBoost');
  if (s) s.value = p.stability.toFixed(2);
  if (sim) sim.value = p.similarity.toFixed(2);
  if (st) st.value = p.style.toFixed(2);
  if (bst) bst.checked = p.boost;
}

async function muatDaftarVoiceElevenLabs(silent = false) {
  const apiKey = ambilElevenLabsApiKey();
  const elBadge = document.getElementById('badgeElApiStatus');
  if (!apiKey || apiKey.length < 16) {
    if (!silent) setLog('⚠️ Masukkan ElevenLabs API Key terlebih dahulu!');
    return;
  }

  const btn = document.getElementById('btnMuatElVoices');
  if (btn) { btn.disabled = true; btn.textContent = '⏳'; }
  try {
    const res = await fetch('https://api.elevenlabs.io/v1/voices', {
      headers: { 'xi-api-key': apiKey }
    });
    const data = await res.json();
    if (!res.ok) {
      const msg = data?.detail?.message || data?.error?.message || `HTTP ${res.status}`;
      throw new Error(msg);
    }

    const voices = Array.isArray(data?.voices) ? data.voices : [];
    const sel = document.getElementById('selectElVoice');
    if (sel && voices.length > 0) {
      const prevVal = sel.value;
      sel.innerHTML = '';

      const groups = { cloned: [], generated: [], professional: [], premade: [], other: [] };
      voices.forEach((v) => {
        const cat = (v.category || 'other').toLowerCase();
        if (groups[cat]) groups[cat].push(v);
        else groups.other.push(v);
      });

      const groupLabels = {
        cloned: '🎙️ Cloned Voices (Suara Kamu)',
        professional: '🌟 Professional Voice Clones',
        generated: '✨ Voice Design / Library',
        premade: '📦 Premade Voices (Bawaan)',
        other: '🎵 Lainnya'
      };

      Object.keys(groupLabels).forEach((cat) => {
        if (groups[cat].length === 0) return;
        const optgroup = document.createElement('optgroup');
        optgroup.label = groupLabels[cat];
        groups[cat].forEach((v) => {
          const opt = document.createElement('option');
          opt.value = v.voice_id;
          const accent = v.labels?.accent ? ` • ${v.labels.accent}` : '';
          const desc = v.labels?.description ? ` (${v.labels.description})` : '';
          opt.textContent = `${v.name}${accent}${desc}`;
          optgroup.appendChild(opt);
        });
        sel.appendChild(optgroup);
      });

      if (prevVal && Array.from(sel.options).some((o) => o.value === prevVal)) {
        sel.value = prevVal;
      }
    }

    state.elVoicesLoaded = true;
    if (elBadge) {
      elBadge.textContent = `✓ ElevenLabs Aktif (${voices.length} Voice)`;
      elBadge.style.color = '#34d399';
    }
    if (!silent) setLog(`✓ Berhasil memuat ${voices.length} voice dari akun ElevenLabs kamu!`);
  } catch (err) {
    state.elVoicesLoaded = false;
    if (elBadge) {
      elBadge.textContent = '⚠️ Key Invalid / Gagal';
      elBadge.style.color = '#fca5a5';
    }
    if (!silent) setLog('⚠️ Gagal memuat voice ElevenLabs: ' + err.message);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '🔄 Voice'; }
  }
}

chrome.storage?.local.get(
  [
    'geminiApiKey', 'elevenLabsApiKey', 'savedTtsEngine',
    'savedElVoice', 'savedElModel', 'savedElStylePreset',
    'savedElStability', 'savedElSimilarity', 'savedElStyle', 'savedElSpeakerBoost',
    'savedJudul', 'savedNaskah', 'savedVoice', 'savedResearchMode', 'savedChunkSize', 'savedBatchGap', 'savedAutoLevelVoice', 'savedTargetLoudness', 'savedLevelerMode'
  ],
  (res) => {
    if (res.geminiApiKey) document.getElementById('inputApiKey').value = res.geminiApiKey;
    if (res.elevenLabsApiKey && document.getElementById('inputElApiKey')) {
      document.getElementById('inputElApiKey').value = res.elevenLabsApiKey;
    }
    if (res.savedTtsEngine && document.getElementById('selectTtsEngine')) {
      document.getElementById('selectTtsEngine').value = res.savedTtsEngine;
    }
    if (res.savedElModel && document.getElementById('selectElModel')) {
      document.getElementById('selectElModel').value = res.savedElModel;
    }
    if (res.savedElStylePreset && document.getElementById('selectElStylePreset')) {
      document.getElementById('selectElStylePreset').value = res.savedElStylePreset;
    }
    if (res.savedElStability !== undefined && document.getElementById('inputElStability')) {
      document.getElementById('inputElStability').value = res.savedElStability;
    }
    if (res.savedElSimilarity !== undefined && document.getElementById('inputElSimilarity')) {
      document.getElementById('inputElSimilarity').value = res.savedElSimilarity;
    }
    if (res.savedElStyle !== undefined && document.getElementById('inputElStyle')) {
      document.getElementById('inputElStyle').value = res.savedElStyle;
    }
    if (typeof res.savedElSpeakerBoost === 'boolean' && document.getElementById('chkElSpeakerBoost')) {
      document.getElementById('chkElSpeakerBoost').checked = res.savedElSpeakerBoost;
    }

    if (res.savedJudul) document.getElementById('inputJudul').value = res.savedJudul;
    if (res.savedNaskah) document.getElementById('inputNaskah').value = res.savedNaskah;
    if (res.savedVoice && document.getElementById('selectVoiceName')) {
      document.getElementById('selectVoiceName').value = res.savedVoice;
    }
    if (res.savedResearchMode) state.researchSourceMode = res.savedResearchMode;
    if (res.savedChunkSize && document.getElementById('inputChunkSize')) {
      document.getElementById('inputChunkSize').value = res.savedChunkSize;
    }
    if (res.savedBatchGap && document.getElementById('inputBatchGap')) {
      document.getElementById('inputBatchGap').value = res.savedBatchGap;
    }
    if (typeof res.savedAutoLevelVoice === 'boolean' && document.getElementById('chkAutoLevelVoice')) {
      document.getElementById('chkAutoLevelVoice').checked = res.savedAutoLevelVoice;
    }
    if (res.savedTargetLoudness && document.getElementById('selectTargetLoudness')) {
      document.getElementById('selectTargetLoudness').value = String(res.savedTargetLoudness);
    }
    if (res.savedLevelerMode && document.getElementById('selectLevelerMode')) {
      document.getElementById('selectLevelerMode').value = res.savedLevelerMode;
    }
    updateBadgeLoudnessIdle();

    sinkronkanTombolModeRisetUI();
    sinkronkanUiEngineTts();
    updateApiBadge();
    hitungEstimasi();

    if (res.elevenLabsApiKey && res.elevenLabsApiKey.length >= 16) {
      muatDaftarVoiceElevenLabs(true).then(() => {
        if (res.savedElVoice && document.getElementById('selectElVoice')) {
          const sel = document.getElementById('selectElVoice');
          if (Array.from(sel.options).some((o) => o.value === res.savedElVoice)) {
            sel.value = res.savedElVoice;
          }
        }
        hitungEstimasi();
      });
    }
  }
);

document.getElementById('inputApiKey').addEventListener('input', (e) => {
  state.activeApiKeyIndex = 0;
  chrome.storage?.local.set({ geminiApiKey: e.target.value.trim() });
  updateApiBadge();
});

let elKeyTimer = null;
document.getElementById('inputElApiKey')?.addEventListener('input', (e) => {
  const val = e.target.value.trim();
  state.activeElApiKeyIndex = 0;
  state.elVoicesLoaded = false;
  chrome.storage?.local.set({ elevenLabsApiKey: val });
  updateApiBadge();
  clearTimeout(elKeyTimer);
  if (val.length >= 20) {
    elKeyTimer = setTimeout(() => muatDaftarVoiceElevenLabs(true), 600);
  }
});

document.getElementById('btnMuatElVoices')?.addEventListener('click', () => muatDaftarVoiceElevenLabs(false));

document.getElementById('selectTtsEngine')?.addEventListener('change', (e) => {
  chrome.storage?.local.set({ savedTtsEngine: e.target.value });
  sinkronkanUiEngineTts();
  hitungEstimasi();
  setLog(e.target.value === 'elevenlabs'
    ? '🎙️ Engine Voice Over aktif: ElevenLabs TTS'
    : '🤖 Engine Voice Over aktif: Google Gemini 3.8 Flash TTS');
});

document.getElementById('selectElVoice')?.addEventListener('change', (e) => {
  chrome.storage?.local.set({ savedElVoice: e.target.value });
  hitungEstimasi();
});

document.getElementById('selectElModel')?.addEventListener('change', (e) => {
  chrome.storage?.local.set({ savedElModel: e.target.value });
});

document.getElementById('selectElStylePreset')?.addEventListener('change', (e) => {
  const preset = e.target.value;
  if (preset !== 'custom') terapkanPresetGayaElevenLabs(preset);
  simpanPengaturanElevenLabs();
});

['inputElStability', 'inputElSimilarity', 'inputElStyle'].forEach((id) => {
  document.getElementById(id)?.addEventListener('input', () => {
    const selPreset = document.getElementById('selectElStylePreset');
    if (selPreset) selPreset.value = 'custom';
    simpanPengaturanElevenLabs();
  });
});

document.getElementById('chkElSpeakerBoost')?.addEventListener('change', () => {
  simpanPengaturanElevenLabs();
});

function simpanPengaturanElevenLabs() {
  chrome.storage?.local.set({
    savedElStylePreset: document.getElementById('selectElStylePreset')?.value || 'standar',
    savedElStability: document.getElementById('inputElStability')?.value || '0.50',
    savedElSimilarity: document.getElementById('inputElSimilarity')?.value || '0.75',
    savedElStyle: document.getElementById('inputElStyle')?.value || '0.00',
    savedElSpeakerBoost: document.getElementById('chkElSpeakerBoost')?.checked !== false
  });
}

document.getElementById('inputNaskah')?.addEventListener('input', (e) => {
  chrome.storage?.local.set({ savedNaskah: e.target.value });
});

document.getElementById('selectVoiceName')?.addEventListener('change', (e) => {
  chrome.storage?.local.set({ savedVoice: e.target.value });
});

document.getElementById('inputChunkSize')?.addEventListener('change', (e) => {
  chrome.storage?.local.set({ savedChunkSize: e.target.value });
  hitungEstimasi();
});

document.getElementById('inputBatchGap')?.addEventListener('change', (e) => {
  chrome.storage?.local.set({ savedBatchGap: e.target.value });
  if (state.batches.length > 0) rebuildMasterFromBatches(true);
});

// ==================== TOMBOL PEMBEDA SUMBER RISET ====================
function sinkronkanTombolModeRisetUI() {
  const btns = document.querySelectorAll('.sota-source-mode-btn');
  btns.forEach((b) => {
    const isSelected = b.dataset.mode === state.researchSourceMode;
    b.classList.toggle('active', isSelected);
    if (isSelected) {
      b.style.background = '#10b981';
      b.style.color = '#022c22';
      b.style.borderColor = '#10b981';
      b.style.fontWeight = '800';
    } else {
      b.style.background = '#12211b';
      b.style.color = '#a7f3d0';
      b.style.borderColor = '#254236';
      b.style.fontWeight = '600';
    }
  });

  const previewBox = document.getElementById('boxExternalContextPreview');
  if (previewBox && state.researchSourceMode === 'gemini_only') {
    previewBox.style.display = 'none';
  }
}

function ikatEventKlikTombolSumberRiset() {
  const btns = document.querySelectorAll('.sota-source-mode-btn');
  btns.forEach((btn) => {
    if (btn.dataset.listenerAttached === 'true') return;
    btn.dataset.listenerAttached = 'true';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const chosenMode = btn.dataset.mode || 'gemini_only';
      state.researchSourceMode = chosenMode;
      chrome.storage?.local.set({ savedResearchMode: chosenMode });
      sinkronkanTombolModeRisetUI();

      const labelMap = {
        gemini_only: '🤖 Mode Aktif: Murni Gemini 3.5 Flash Lite (Tanpa Wikipedia/News)',
        wiki_news: '🌐 Mode Aktif: Gemini + Riset Otomatis Wikipedia & Google News RSS',
        wiki_only: '📚 Mode Aktif: Gemini + Fakta Ensiklopedia Wikipedia Saja',
        news_only: '📰 Mode Aktif: Gemini + Berita Terbaru Google News RSS Saja'
      };
      setLog(labelMap[chosenMode] || 'Mode sumber riset berhasil diubah.');
    });
  });
}
ikatEventKlikTombolSumberRiset();
sinkronkanTombolModeRisetUI();

// ==================== PENYEDOT FAKTA WIKIPEDIA & GOOGLE NEWS RSS ====================
function bersihkanQueryPencarian(judulMentah) {
  const stopWords = new Set([
    'bagaimana','mengapa','kenapa','siapa','apakah','apa','yang','jika','jadinya','terjadi',
    'seperti','rasanya','hidup','jadi','menjadi','fakta','unik','aneh','misteri','kisah',
    'sejarah','kronologi','detik','detik-detik','asal-usul','asal','usul','di','ke','dari',
    'balik','tentang','paling','terbesar','terdahsyat','dalam','dunia','manusia','pertama',
    'kali','pernah','belum','terpecahkan','cara','kerja','rahasia','seberapa','kecil','besar'
  ]);
  const cleaned = (judulMentah || '')
    .replace(/[?!.:,;()[\]"']/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 2 && !stopWords.has(w.toLowerCase()));
  const hasil = cleaned.slice(0, 5).join(' ').trim();
  return hasil.length >= 3 ? hasil : (judulMentah || '').replace(/[?!.]/g, '').trim();
}

async function ambilFaktaWikipedia(topikJudul, bahasa = 'Indonesia') {
  const queryBersih = bersihkanQueryPencarian(topikJudul);
  const langOrder = bahasa === 'English' ? ['en', 'id'] : ['id', 'en'];
  for (const lang of langOrder) {
    try {
      const searchUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(queryBersih)}&utf8=1&format=json&origin=*&srlimit=2`;
      const sRes = await fetch(searchUrl);
      if (!sRes.ok) continue;
      const sData = await sRes.json();
      const hits = sData?.query?.search || [];
      if (hits.length === 0) continue;
      const snippets = [];
      for (const hit of hits.slice(0, 2)) {
        const sumUrl = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hit.title)}`;
        const sumRes = await fetch(sumUrl);
        if (sumRes.ok) {
          const sumData = await sumRes.json();
          if (sumData?.extract && sumData.extract.length > 40) {
            snippets.push(`[Wikipedia ${lang.toUpperCase()} - ${hit.title}]: ${sumData.extract}`);
          }
        }
      }
      if (snippets.length > 0) return snippets.join('\n').slice(0, 1500);
    } catch (e) {}
  }
  return '';
}

async function ambilBeritaGoogleNewsRss(topikJudul, bahasa = 'Indonesia') {
  const queryBersih = bersihkanQueryPencarian(topikJudul);
  const hl = bahasa === 'English' ? 'en-US' : 'id';
  const gl = bahasa === 'English' ? 'US' : 'ID';
  const ceid = bahasa === 'English' ? 'US:en' : 'ID:id';
  const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(queryBersih)}&hl=${hl}&gl=${gl}&ceid=${ceid}`;
  try {
    const res = await fetch(rssUrl);
    if (!res.ok) return '';
    const xmlText = await res.text();
    const xmlDoc = new DOMParser().parseFromString(xmlText, 'text/xml');
    const items = Array.from(xmlDoc.querySelectorAll('item')).slice(0, 6);
    if (items.length === 0) return '';
    const newsLines = items
      .map((item, idx) => {
        const rawTitle = (item.querySelector('title')?.textContent || '').trim();
        const pubDate = (item.querySelector('pubDate')?.textContent || '').replace(/\s+\d{2}:\d{2}:\d{2}.*$/, '').trim();
        return rawTitle ? `${idx + 1}. ${rawTitle} (${pubDate})` : '';
      })
      .filter(Boolean);
    return newsLines.length > 0 ? `[Update Berita Google News RSS Terkait "${queryBersih}"]:\n${newsLines.join('\n')}` : '';
  } catch (e) {
    return '';
  }
}

async function kumpulkanKonteksRisetEksternal(topikJudul, bahasa = 'Indonesia') {
  const mode = state.researchSourceMode || 'gemini_only';
  const previewBox = document.getElementById('boxExternalContextPreview');
  if (mode === 'gemini_only') {
    if (previewBox) previewBox.style.display = 'none';
    return '';
  }
  setLog(`🌐 Mengambil data referensi (${mode === 'wiki_only' ? 'Wikipedia' : mode === 'news_only' ? 'Google News RSS' : 'Wikipedia + Google News RSS'})...`);
  const tasks = [
    (mode === 'wiki_news' || mode === 'wiki_only') ? ambilFaktaWikipedia(topikJudul, bahasa) : Promise.resolve(''),
    (mode === 'wiki_news' || mode === 'news_only') ? ambilBeritaGoogleNewsRss(topikJudul, bahasa) : Promise.resolve('')
  ];
  const [wikiText, newsText] = await Promise.all(tasks);
  const combined = [wikiText, newsText].filter(Boolean).join('\n\n').trim();
  if (previewBox) {
    previewBox.style.display = 'block';
    previewBox.textContent = combined
      ? `✓ Referensi Tersedot:\n${combined}`
      : `ℹ️ Tidak ditemukan artikel spesifik di Wiki/News untuk "${bersihkanQueryPencarian(topikJudul)}", menggunakan pengetahuan internal Gemini.`;
  }
  return combined;
}

function renderIdeaChips() {
  const tema = document.getElementById('selectTemaIde')?.value || 'all';
  const container = document.getElementById('ideaChipsContainer');
  if (!container) return;
  container.innerHTML = '';
  let list = [];
  if (tema === 'all') {
    Object.values(EBOOK_IDEAS).forEach((arr) => list.push(...arr));
    list = list.sort(() => Math.random() - 0.5).slice(0, 14);
  } else {
    list = EBOOK_IDEAS[tema] || [];
  }
  list.forEach((judul) => {
    const chip = document.createElement('button');
    chip.className = 'idea-chip';
    chip.textContent = judul;
    chip.addEventListener('click', () => {
      document.getElementById('inputJudul').value = judul;
      document.getElementById('inputTokoh').value = '';
      setLog(`Judul dipilih: "${judul}"`);
    });
    container.appendChild(chip);
  });
}
document.getElementById('selectTemaIde')?.addEventListener('change', renderIdeaChips);
renderIdeaChips();

document.getElementById('btnIdeAcak')?.addEventListener('click', () => {
  const tema = document.getElementById('selectTemaIde')?.value || 'all';
  let pool = [];
  if (tema === 'all') Object.values(EBOOK_IDEAS).forEach((arr) => pool.push(...arr));
  else pool = EBOOK_IDEAS[tema] || [];
  const randomTitle = pool[Math.floor(Math.random() * pool.length)];
  document.getElementById('inputJudul').value = randomTitle;
  document.getElementById('inputTokoh').value = '';
  setLog(`🎲 Ide acak: "${randomTitle}"`);
});

function hitungJumlahKalimatTarget(menit) {
  if (menit <= 1) return 10;
  if (menit === 2) return 20;
  if (menit === 3) return 30;
  return menit * 11;
}

document.getElementById('selectDurasi')?.addEventListener('change', (e) => {
  const m = parseInt(e.target.value, 10) || 1;
  const jml = hitungJumlahKalimatTarget(m);
  const el = document.getElementById('estimasiNaskahInfo');
  if (el) el.textContent = `± ${jml * 10} kata • ${jml} kalimat`;
});

// ==================== PEMANGGIL GEMINI API (MURNI gemini-3.5-flash-lite + ROTASI MULTI-KEY) ====================
async function panggilGeminiApi(systemPrompt, userPrompt) {
  const keys = ambilDaftarApiKeyValid();
  if (keys.length === 0) throw new Error('Gemini API Key belum diisi di atas!');
  const model = 'gemini-3.5-flash-lite';
  let lastErr = '';
  const totalAttempts = Math.max(4, keys.length * 2);

  for (let attempt = 0; attempt < totalAttempts; attempt++) {
    const currentKey = keys[state.activeApiKeyIndex % keys.length];
    updateApiBadge();
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${currentKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }]
        })
      });
      const data = await res.json();
      if (res.ok) {
        const parts = data?.candidates?.[0]?.content?.parts || [];
        const txt = parts.map((p) => p.text || '').join('').trim();
        if (txt && txt.length > 5) return txt;
      } else {
        lastErr = data?.error?.message || `HTTP ${res.status}`;
        const isQuotaError = res.status === 429 || /quota|rate|limit|exhausted/i.test(lastErr);
        if (isQuotaError && keys.length > 1) {
          state.activeApiKeyIndex = (state.activeApiKeyIndex + 1) % keys.length;
          updateApiBadge();
          setLog(`🔄 API Key sebelumnya kena limit, otomatis beralih ke API Key #${state.activeApiKeyIndex + 1}...`);
          await new Promise((r) => setTimeout(r, 400));
          continue;
        }
        if (res.status === 503 || res.status === 429 || res.status >= 500) {
          const delay = Math.min(6000, Math.pow(2, attempt) * 1500);
          setLog(`⚠️ Server/Kuota sibuk, mencoba ulang... (${delay / 1000}s)`);
          await new Promise((r) => setTimeout(r, delay));
          continue;
        }
        break;
      }
    } catch (e) {
      lastErr = e.message;
      await new Promise((r) => setTimeout(r, 1200));
    }
  }
  throw new Error(`Gagal (${lastErr}). Jika kuota API Key habis, ganti API Key baru atau pisahkan beberapa API Key dengan koma (,).`);
}

document.getElementById('btnKembangkanJudul').addEventListener('click', async () => {
  const input = document.getElementById('inputJudul');
  const mentah = input.value.trim() || 'Kisah Nikola Tesla';
  const bahasa = document.getElementById('selectBahasa')?.value || 'Indonesia';
  const btn = document.getElementById('btnKembangkanJudul');
  const box = document.getElementById('rekomendasiJudulContainer');
  btn.disabled = true;
  btn.textContent = '⏳ Mengembangkan...';
  try {
    const konteksEksternal = await kumpulkanKonteksRisetEksternal(mentah, bahasa);
    const blokKonteks = konteksEksternal
      ? `\n\nREFERENSI FAKTA & BERITA TERBARU (HANYA GUNAKAN JIKA NYAMBUNG DENGAN TOPIK "${mentah}"):\n${konteksEksternal}\n`
      : '';
    const sys = 'Kamu adalah pakar judul YouTube dokumenter Indonesia.';
    const usr = `Berikan 4 variasi judul video YouTube bahasa Indonesia yang sangat menarik tentang: "${mentah}".${blokKonteks}
ATURAN KERAS: Tulis 4 baris, setiap baris HANYA berisi judulnya langsung tanpa nomor urut atau kata "Judul 1", pisahkan dengan pipa (|) dan alasan singkat.`;
    const raw = await panggilGeminiApi(sys, usr);
    const lines = raw.split(/\n+/).map((l) => l.replace(/^[\d\-*•.)]+\s*/, '').trim()).filter((l) => l.includes('|')).slice(0, 4);
    box.innerHTML = '';
    box.style.display = 'flex';
    lines.forEach((line) => {
      const cleaned = line.replace(/^(judul|opsi|pilihan)\s*\d+\s*[:|\-–—]\s*/i, '').trim();
      const parts = cleaned.split('|').map((s) => s.trim().replace(/^["']|["']$/g, ''));
      const judulAsli = parts[0].length < 8 && parts[1] ? parts[1] : parts[0];
      const desc = parts[1] || 'Sudut pandang dokumenter mendalam';
      const item = document.createElement('div');
      item.className = 'rekom-item';
      item.innerHTML = `<div><strong>${judulAsli}</strong><small>${desc}</small></div><button class="btn-chip">Pakai</button>`;
      item.querySelector('button').addEventListener('click', () => {
        input.value = judulAsli;
        setLog(`✓ Menggunakan judul: "${judulAsli}"`);
      });
      box.appendChild(item);
    });
  } catch (err) {
    setLog('⚠️ ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = '✨ Kembangkan judul';
  }
});

document.getElementById('btnTulisNaskah').addEventListener('click', async () => {
  const judul = document.getElementById('inputJudul').value.trim();
  if (!judul) return setLog('⚠️ Ketik atau pilih judul video terlebih dahulu!');
  const format = document.getElementById('selectFormatKonten').value;
  const gaya = document.getElementById('selectGayaNarasi').value;
  const bahasa = document.getElementById('selectBahasa')?.value || 'Indonesia';
  const menit = parseInt(document.getElementById('selectDurasi').value, 10) || 1;
  const jmlKalimat = hitungJumlahKalimatTarget(menit);

  const btn = document.getElementById('btnTulisNaskah');
  btn.disabled = true;
  btn.textContent = '⏳ Menulis naskah...';
  try {
    const konteksEksternal = await kumpulkanKonteksRisetEksternal(judul, bahasa);
    const blokReferensi = konteksEksternal
      ? `\nCATATAN REFERENSI EKSTERNAL (HANYA gunakan fakta di bawah ini JIKA BENAR-BENAR RELEVAN dengan judul "${judul}", abaikan jika tidak nyambung):\n${konteksEksternal}\n`
      : '';
    setLog(konteksEksternal
      ? `✍️ Menyusun naskah "${judul}" (${jmlKalimat} kalimat) dengan referensi fakta...`
      : `✍️ Menyusun naskah "${judul}" (${jmlKalimat} kalimat) via Gemini 3.5 Flash Lite...`);
    const sys = `Kamu adalah penulis naskah dokumenter ${bahasa} profesional sekelas Kok Bisa.`;
    const usr = `Tulis naskah voice over Bahasa ${bahasa} untuk video berjudul: "${judul}" (Format: ${format}, Gaya: ${gaya}).${blokReferensi}
ATURAN MUTLAK:
1. Tulis sekitar ${jmlKalimat} baris kalimat utuh yang mengalir kronologis, mendalam, dan akurat sesuai topik "${judul}".
2. Pisahkan setiap kalimat dengan 1 baris baru (Enter).
3. Setiap baris WAJIB 1 kalimat padat (9 sampai 14 kata) dan diakhiri tanda titik (.).
4. Tanpa nomor urut, tanpa judul bab, tanpa tanda bintang (*), dan tanpa tag ekspresi.`;
    const hasil = await panggilGeminiApi(sys, usr);
    const bersih = hasil
      .replace(/<[^>]+>/g, '')
      .replace(/\*/g, '')
      .replace(/^[\d\-*•#.)]+\s*/gm, '')
      .split(/\n+/)
      .map((s) => s.trim())
      .filter((s) => s.split(/\s+/).length >= 4)
      .map((s) => (/[.!?]$/.test(s) ? s : s + '.'))
      .join('\n');
    document.getElementById('inputNaskah').value = bersih;
    hitungEstimasi();
    chrome.storage?.local.set({ savedJudul: judul, savedNaskah: bersih });
    setLog('✓ Naskah selesai! Klik "⚡ Buat Suara VO Instan".');
  } catch (err) {
    setLog('⚠️ ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = '✍️ Tulis naskah dari judul';
  }
});

// ==================== AUDIO ENGINE V8.0: ANTI-GLITCH STATIC EKOR + PER-BATCH + MIDDLE CUTTER ====================

function bersihkanSpikeGlitchAudio(inputSamples, sampleRate = 24000, isBatchChunk = false) {
  const n = inputSamples.length;
  if (!isBatchChunk || n < 4800) return inputSamples;

  const out = new Float32Array(inputSamples);

  const tailSampleStart = Math.max(2, n - Math.floor(sampleRate * 1.5));
  for (let i = tailSampleStart; i < n - 2; i++) {
    const prev = out[i - 1];
    const curr = out[i];
    const next = out[i + 1];
    if (
      Math.abs(curr - prev) > 0.78 &&
      Math.abs(curr - next) > 0.78 &&
      Math.abs(next - prev) < 0.16
    ) {
      out[i] = (prev + next) * 0.5;
    }
  }

  const frameLen = Math.max(48, Math.floor(sampleRate * 0.01));
  const numFrames = Math.ceil(n / frameLen);
  const frameRms = new Float32Array(numFrames);
  const framePeak = new Float32Array(numFrames);
  const frameSlew = new Float32Array(numFrames);
  const frameZcr = new Float32Array(numFrames);

  for (let f = 0; f < numFrames; f++) {
    const s = f * frameLen;
    const e = Math.min(s + frameLen, n);
    let sumSq = 0;
    let pk = 0;
    let maxSl = 0;
    let zc = 0;
    for (let i = s; i < e; i++) {
      const v = out[i];
      const av = Math.abs(v);
      sumSq += v * v;
      if (av > pk) pk = av;
      if (i > s) {
        const prev = out[i - 1];
        const sl = Math.abs(v - prev);
        if (sl > maxSl) maxSl = sl;
        if ((prev < 0 && v >= 0) || (prev >= 0 && v < 0)) zc++;
      }
    }
    const len = Math.max(1, e - s);
    frameRms[f] = Math.sqrt(sumSq / len);
    framePeak[f] = pk;
    frameSlew[f] = maxSl;
    frameZcr[f] = zc / len;
  }

  const noiseFloorRms = 0.008;
  const islands = [];
  let curIsland = null;

  for (let f = 0; f < numFrames; f++) {
    if (frameRms[f] >= noiseFloorRms) {
      if (!curIsland) {
        curIsland = {
          startF: f,
          endF: f,
          maxPeak: framePeak[f],
          maxSlew: frameSlew[f],
          sumZcr: frameZcr[f],
          count: 1,
          harshFrames: (frameSlew[f] >= 0.45 && framePeak[f] >= 0.65) ? 1 : 0
        };
      } else {
        curIsland.endF = f;
        if (framePeak[f] > curIsland.maxPeak) curIsland.maxPeak = framePeak[f];
        if (frameSlew[f] > curIsland.maxSlew) curIsland.maxSlew = frameSlew[f];
        curIsland.sumZcr += frameZcr[f];
        curIsland.count++;
        if (frameSlew[f] >= 0.45 && framePeak[f] >= 0.65) curIsland.harshFrames++;
      }
    } else if (curIsland) {
      curIsland.avgZcr = curIsland.sumZcr / curIsland.count;
      islands.push(curIsland);
      curIsland = null;
    }
  }
  if (curIsland) {
    curIsland.avgZcr = curIsland.sumZcr / curIsland.count;
    islands.push(curIsland);
  }

  if (islands.length < 2) return out;

  const lastActiveFrame = islands[islands.length - 1].endF;
  const tailWindowStart = Math.max(0, lastActiveFrame - 150);

  for (let splitIdx = 1; splitIdx < islands.length; splitIdx++) {
    const firstTailIsl = islands[splitIdx];
    if (firstTailIsl.startF < tailWindowStart) continue;

    const prevSpeechIsl = islands[splitIdx - 1];
    const gapBeforeCluster = firstTailIsl.startF - prevSpeechIsl.endF - 1;
    const tailCluster = islands.slice(splitIdx);
    const maxSingleIslFrames = Math.max(...tailCluster.map((isl) => isl.endF - isl.startF + 1));
    const totalClusterActiveFrames = tailCluster.reduce((acc, isl) => acc + (isl.endF - isl.startF + 1), 0);

    const isPureElectricalNeedle =
      gapBeforeCluster >= 12 &&
      maxSingleIslFrames <= 8 &&
      totalClusterActiveFrames <= 14 &&
      tailCluster.every((isl) => isl.maxPeak >= 0.72 && isl.maxSlew >= 0.48);

    const isHarshStaticCrackle =
      gapBeforeCluster >= 8 &&
      totalClusterActiveFrames <= 85 &&
      tailCluster.every(
        (isl) =>
          (isl.maxSlew >= 0.55 && isl.maxPeak >= 0.72) ||
          (isl.avgZcr >= 0.34 && isl.maxSlew >= 0.42 && isl.harshFrames >= 2)
      );

    if (isPureElectricalNeedle || isHarshStaticCrackle) {
      const muteStartSample = Math.max(0, (firstTailIsl.startF - 1) * frameLen);
      const fadeSamples = Math.min(Math.floor(sampleRate * 0.008), muteStartSample);
      for (let k = 0; k < fadeSamples; k++) {
        const idx = muteStartSample - fadeSamples + k;
        out[idx] *= 1 - k / fadeSamples;
      }
      for (let i = muteStartSample; i < n; i++) out[i] = 0;
      break;
    }
  }

  return out;
}

function base64PcmToCleanFloat32(base64Pcm, sampleRate = 24000) {
  const binaryStr = atob(base64Pcm);
  let startByte = 0;
  if (binaryStr.length > 44 && binaryStr.slice(0, 4) === 'RIFF') startByte = 44;

  const usableByteLen = (binaryStr.length - startByte) & ~1;
  const sampleCount = Math.max(1, Math.floor(usableByteLen / 2));
  const float32 = new Float32Array(sampleCount);

  for (let i = 0; i < sampleCount; i++) {
    const byteIdx = startByte + i * 2;
    const lo = binaryStr.charCodeAt(byteIdx);
    const hi = binaryStr.charCodeAt(byteIdx + 1);
    let int16 = (hi << 8) | lo;
    if (int16 >= 0x8000) int16 -= 0x10000;
    float32[i] = int16 / 32768.0;
  }

  let mean = 0;
  for (let i = 0; i < sampleCount; i++) mean += float32[i];
  mean /= sampleCount;
  if (Math.abs(mean) > 0.0005) {
    for (let i = 0; i < sampleCount; i++) {
      float32[i] = Math.max(-1, Math.min(1, float32[i] - mean));
    }
  }

  const cleaned = bersihkanSpikeGlitchAudio(float32, sampleRate, true);

  const microRamp = Math.min(Math.floor(sampleRate * 0.003), Math.floor(cleaned.length / 16));
  for (let i = 0; i < microRamp; i++) {
    const factor = 0.5 * (1 - Math.cos((Math.PI * i) / microRamp));
    cleaned[i] *= factor;
    cleaned[cleaned.length - 1 - i] *= factor;
  }

  return cleaned;
}

// Decode MP3 ElevenLabs dan resample ke 24000 Hz agar menyatu mulus dengan pipeline WAV
async function mp3ArrayBufferToResampledFloat32(arrayBuffer, targetSampleRate = 24000) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const decoded = await ctx.decodeAudioData(arrayBuffer);
  await ctx.close();

  const targetLen = Math.max(1, Math.ceil(decoded.duration * targetSampleRate));
  const offline = new OfflineAudioContext(1, targetLen, targetSampleRate);
  const src = offline.createBufferSource();
  src.buffer = decoded;
  src.connect(offline.destination);
  src.start(0);

  const rendered = await offline.startRendering();
  const float32 = new Float32Array(rendered.getChannelData(0));

  const microRamp = Math.min(Math.floor(targetSampleRate * 0.003), Math.floor(float32.length / 16));
  for (let i = 0; i < microRamp; i++) {
    const factor = 0.5 * (1 - Math.cos((Math.PI * i) / microRamp));
    float32[i] *= factor;
    float32[float32.length - 1 - i] *= factor;
  }
  return float32;
}

function cariZeroCrossingTerdekat(samples, targetIdx, radius = 48) {
  const start = Math.max(1, targetIdx - radius);
  const end = Math.min(samples.length - 2, targetIdx + radius);
  let bestIdx = targetIdx;
  let minAbs = Math.abs(samples[targetIdx] || 0);
  for (let i = start; i <= end; i++) {
    const a = samples[i - 1];
    const b = samples[i];
    if ((a <= 0 && b >= 0) || (a >= 0 && b <= 0)) {
      return Math.abs(a) < Math.abs(b) ? i - 1 : i;
    }
    if (Math.abs(b) < minAbs) {
      minAbs = Math.abs(b);
      bestIdx = i;
    }
  }
  return bestIdx;
}

function potongJedaFloat32(inputSamples, sampleRate, thresholdDb = -38, minSilenceSec = 0.30) {
  const safeThresholdDb = isNaN(thresholdDb) ? -38 : Math.max(-65, Math.min(-15, thresholdDb));
  const safeMinSilenceSec = isNaN(minSilenceSec) || minSilenceSec <= 0.05 ? 0.25 : Math.min(3.0, minSilenceSec);

  const attackAmp = Math.pow(10, safeThresholdDb / 20);
  const tailHoldAmp = Math.pow(10, (safeThresholdDb - 7) / 20);

  const windowSize = Math.floor(sampleRate * 0.02);
  const maxSilentFrames = Math.max(3, Math.floor(safeMinSilenceSec / 0.02));
  const preRollFrames = 4;
  const hangoverFrames = 11;

  const totalFrames = Math.ceil(inputSamples.length / windowSize);
  const isFrameSpeech = new Uint8Array(totalFrames);

  let inSpeechState = false;
  for (let f = 0; f < totalFrames; f++) {
    const start = f * windowSize;
    const end = Math.min(start + windowSize, inputSamples.length);
    let sum = 0;
    let peak = 0;
    for (let j = start; j < end; j++) {
      const v = inputSamples[j];
      const av = Math.abs(v);
      sum += v * v;
      if (av > peak) peak = av;
    }
    const rms = Math.sqrt(sum / Math.max(1, end - start));
    if (!inSpeechState) {
      if (rms >= attackAmp || peak >= attackAmp * 2.2) {
        inSpeechState = true;
        isFrameSpeech[f] = 1;
      }
    } else {
      if (rms >= tailHoldAmp || peak >= tailHoldAmp * 2.0) {
        isFrameSpeech[f] = 1;
      } else {
        inSpeechState = false;
      }
    }
  }

  const protectedSpeech = new Uint8Array(totalFrames);
  for (let f = 0; f < totalFrames; f++) {
    if (isFrameSpeech[f] === 1) {
      const fromF = Math.max(0, f - preRollFrames);
      const toF = Math.min(totalFrames - 1, f + hangoverFrames);
      for (let k = fromF; k <= toF; k++) protectedSpeech[k] = 1;
    }
  }

  const segments = [];
  let silentCount = 0;
  let currentSeg = null;

  for (let f = 0; f < totalFrames; f++) {
    const start = f * windowSize;
    const end = Math.min(start + windowSize, inputSamples.length);
    const isSilent = protectedSpeech[f] === 0;
    if (isSilent) {
      silentCount++;
      if (silentCount <= maxSilentFrames) {
        if (!currentSeg) currentSeg = { start, end };
        else currentSeg.end = end;
      } else if (currentSeg) {
        segments.push(currentSeg);
        currentSeg = null;
      }
    } else {
      silentCount = 0;
      if (!currentSeg) currentSeg = { start, end };
      else currentSeg.end = end;
    }
  }
  if (currentSeg) segments.push(currentSeg);

  if (segments.length === 0) {
    return { samples: inputSamples, duration: inputSamples.length / sampleRate };
  }

  for (let s = 0; s < segments.length; s++) {
    if (s > 0) segments[s].start = cariZeroCrossingTerdekat(inputSamples, segments[s].start, 48);
    if (s < segments.length - 1) segments[s].end = cariZeroCrossingTerdekat(inputSamples, segments[s].end, 48);
  }

  const interSegBreathSamples = Math.floor(sampleRate * 0.045);
  const edgeFadeSamples = Math.floor(sampleRate * 0.004);
  const tailPaddingSamples = Math.floor(sampleRate * 0.14);

  const totalRawLen =
    segments.reduce((acc, seg) => acc + Math.max(0, seg.end - seg.start), 0) +
    Math.max(0, segments.length - 1) * interSegBreathSamples +
    tailPaddingSamples;

  const tempOut = new Float32Array(totalRawLen);
  let writePos = 0;

  for (let s = 0; s < segments.length; s++) {
    const seg = segments[s];
    const rawSlice = inputSamples.subarray(seg.start, seg.end);
    if (rawSlice.length === 0) continue;
    tempOut.set(rawSlice, writePos);
    const fadeLen = Math.min(edgeFadeSamples, Math.floor(rawSlice.length / 4));
    for (let k = 0; k < fadeLen; k++) {
      const w = 0.5 * (1 - Math.cos((Math.PI * k) / fadeLen));
      if (s > 0) tempOut[writePos + k] *= w;
      if (s < segments.length - 1) tempOut[writePos + rawSlice.length - 1 - k] *= w;
    }
    writePos += rawSlice.length;
    if (s < segments.length - 1) writePos += interSegBreathSamples;
  }

  writePos += tailPaddingSamples;
  const outSamples = tempOut.subarray(0, writePos);
  return { samples: outSamples, duration: outSamples.length / sampleRate };
}

function potongSampelAudioManualMs(sourceSamples, sampleRate, trimStartMs = 0, trimEndMs = 0, addTailPad = true) {
  if (!sourceSamples || sourceSamples.length === 0) return new Float32Array(0);
  const startMs = Math.max(0, parseFloat(trimStartMs) || 0);
  const endMs = Math.max(0, parseFloat(trimEndMs) || 0);
  if (startMs <= 0 && endMs <= 0) return new Float32Array(sourceSamples);

  const n = sourceSamples.length;
  let lastActiveSample = n - 1;
  if (endMs > 0) {
    for (let i = n - 1; i >= 0; i--) {
      if (Math.abs(sourceSamples[i]) > 0.004) { lastActiveSample = i; break; }
    }
  }
  let firstActiveSample = 0;
  if (startMs > 0) {
    for (let i = 0; i < n; i++) {
      if (Math.abs(sourceSamples[i]) > 0.004) { firstActiveSample = i; break; }
    }
  }

  const cutStartIdx = startMs > 0
    ? Math.min(n - 240, firstActiveSample + Math.floor((startMs / 1000) * sampleRate))
    : 0;
  const activeEndAnchor = endMs > 0 ? lastActiveSample + 1 : n;
  const cutEndIdx = endMs > 0
    ? Math.max(cutStartIdx + 240, activeEndAnchor - Math.floor((endMs / 1000) * sampleRate))
    : n;

  const sliced = new Float32Array(sourceSamples.subarray(cutStartIdx, cutEndIdx));
  const fadeSamples = Math.min(Math.floor(sampleRate * 0.008), Math.floor(sliced.length / 6));
  for (let i = 0; i < fadeSamples; i++) {
    const w = 0.5 * (1 - Math.cos((Math.PI * i) / fadeSamples));
    if (startMs > 0) sliced[i] *= w;
    if (endMs > 0) sliced[sliced.length - 1 - i] *= w;
  }

  if (!addTailPad) return sliced;
  const padTail = Math.floor(sampleRate * 0.10);
  const finalOut = new Float32Array(sliced.length + padTail);
  finalOut.set(sliced, 0);
  return finalOut;
}

function hapusRentangTengahFloat32(sourceSamples, sampleRate, startSec, endSec) {
  const n = sourceSamples.length;
  const rawA = Math.max(0, Math.min(n - 1, Math.floor(startSec * sampleRate)));
  const rawB = Math.max(rawA, Math.min(n, Math.floor(endSec * sampleRate)));
  if (rawB - rawA < 120) return sourceSamples;

  const idxA = rawA > 64 ? cariZeroCrossingTerdekat(sourceSamples, rawA, 48) : rawA;
  const idxB = rawB < n - 64 ? cariZeroCrossingTerdekat(sourceSamples, rawB, 48) : rawB;
  if (idxB <= idxA) return sourceSamples;

  const left = sourceSamples.subarray(0, idxA);
  const right = sourceSamples.subarray(idxB);

  const xf = Math.min(Math.floor(sampleRate * 0.008), Math.floor(left.length / 2), Math.floor(right.length / 2));
  const out = new Float32Array(left.length + right.length - xf);

  if (left.length > xf) out.set(left.subarray(0, left.length - xf), 0);
  for (let i = 0; i < xf; i++) {
    const t = i / Math.max(1, xf);
    const fadeOut = Math.cos(t * Math.PI * 0.5);
    const fadeIn = Math.sin(t * Math.PI * 0.5);
    out[left.length - xf + i] = left[left.length - xf + i] * fadeOut + right[i] * fadeIn;
  }
  if (right.length > xf) out.set(right.subarray(xf), left.length);

  return out;
}

// ==================== PENYAMARATAAN SUARA (AUTO-LEVELER + LOOKAHEAD LIMITER) ====================
function ambilPengaturanLeveler() {
  const enabled = document.getElementById('chkAutoLevelVoice')?.checked !== false;
  const rawDb = parseFloat(document.getElementById('selectTargetLoudness')?.value || '-16');
  const targetDb = isNaN(rawDb) ? -16 : Math.max(-24, Math.min(-10, rawDb));
  const mode = document.getElementById('selectLevelerMode')?.value || 'dynamic';
  return { enabled, targetDb, mode };
}

function simpanPengaturanLeveler() {
  const cfg = ambilPengaturanLeveler();
  chrome.storage?.local.set({
    savedAutoLevelVoice: cfg.enabled,
    savedTargetLoudness: String(cfg.targetDb),
    savedLevelerMode: cfg.mode
  });
}

function updateBadgeLoudnessIdle() {
  const el = document.getElementById('badgeLoudnessInfo');
  if (!el) return;
  const cfg = ambilPengaturanLeveler();
  if (!cfg.enabled) {
    el.textContent = 'Nonaktif (Volume Asli)';
    el.style.color = '#94a3b8';
  } else {
    el.textContent = `Aktif • Target ${cfg.targetDb} dB (${cfg.mode === 'dynamic' ? 'Dinamis' : 'Per-Batch'})`;
    el.style.color = '#7dd3fc';
  }
}

function ukurLoudnessAudio(samples, sampleRate = 24000) {
  const n = samples ? samples.length : 0;
  if (n < 240) return { activeRmsDb: -60, peakDb: -60, spreadDb: 0 };

  const fl = Math.max(120, Math.floor(sampleRate * 0.02));
  const nf = Math.ceil(n / fl);
  const fRms = new Float32Array(nf);
  let peak = 1e-6;

  for (let f = 0; f < nf; f++) {
    const s = f * fl;
    const e = Math.min(n, s + fl);
    let sumSq = 0;
    for (let i = s; i < e; i++) {
      const v = samples[i];
      const av = Math.abs(v);
      if (av > peak) peak = av;
      sumSq += v * v;
    }
    fRms[f] = Math.sqrt(sumSq / Math.max(1, e - s));
  }

  let activeSqSum = 0;
  let activeCount = 0;
  for (let f = 0; f < nf; f++) {
    if (fRms[f] >= 0.012) {
      activeSqSum += fRms[f] * fRms[f];
      activeCount++;
    }
  }
  const activeRms = activeCount > 0 ? Math.sqrt(activeSqSum / activeCount) : 1e-6;
  const activeRmsDb = 20 * Math.log10(Math.max(activeRms, 1e-6));
  const peakDb = 20 * Math.log10(Math.max(peak, 1e-6));

  const durSec = n / sampleRate;
  const winSec = durSec >= 45 ? 15 : Math.max(3, Math.floor(durSec / 3));
  const winFrames = Math.max(10, Math.floor(winSec / 0.02));
  let minWinDb = Infinity;
  let maxWinDb = -Infinity;
  let validWins = 0;

  for (let startF = 0; startF < nf; startF += winFrames) {
    const endF = Math.min(nf, startF + winFrames);
    let wSq = 0;
    let wCnt = 0;
    for (let f = startF; f < endF; f++) {
      if (fRms[f] >= 0.012) {
        wSq += fRms[f] * fRms[f];
        wCnt++;
      }
    }
    if (wCnt >= 8) {
      const wDb = 20 * Math.log10(Math.sqrt(wSq / wCnt));
      if (wDb < minWinDb) minWinDb = wDb;
      if (wDb > maxWinDb) maxWinDb = wDb;
      validWins++;
    }
  }

  const spreadDb = validWins >= 2 ? Math.max(0, maxWinDb - minWinDb) : 0;
  return { activeRmsDb, peakDb, spreadDb };
}

function terapkanLookaheadLimiter(samples, sampleRate = 24000, ceilingDb = -1.0) {
  const n = samples.length;
  if (n < 64) return samples;
  const ceiling = Math.pow(10, ceilingDb / 20);

  const lfl = Math.max(24, Math.floor(sampleRate * 0.002));
  const lnf = Math.ceil(n / lfl);
  const blkPk = new Float32Array(lnf);
  let hasOver = false;

  for (let k = 0; k < lnf; k++) {
    const s = k * lfl;
    const e = Math.min(n, s + lfl);
    let pk = 0;
    for (let i = s; i < e; i++) {
      const av = Math.abs(samples[i]);
      if (av > pk) pk = av;
    }
    blkPk[k] = pk;
    if (pk > ceiling) hasOver = true;
  }

  if (hasOver) {
    const envB = new Float32Array(lnf);
    const rel = Math.exp(-1.0 / 30.0);
    let cur = 0;
    for (let k = 0; k < lnf; k++) {
      const laPk = Math.max(
        blkPk[k],
        k + 1 < lnf ? blkPk[k + 1] : 0,
        k + 2 < lnf ? blkPk[k + 2] : 0
      );
      if (laPk > cur) cur = laPk;
      else cur = cur * rel + laPk * (1 - rel);
      envB[k] = cur;
    }

    const blkG = new Float32Array(lnf);
    for (let k = 0; k < lnf; k++) {
      blkG[k] = envB[k] > ceiling ? ceiling / Math.max(envB[k], 1e-6) : 1.0;
    }

    for (let k = 0; k < lnf; k++) {
      const s = k * lfl;
      const e = Math.min(n, s + lfl);
      const g0 = blkG[k];
      const g1 = k + 1 < lnf ? blkG[k + 1] : g0;
      const span = Math.max(1, e - s);
      for (let i = s; i < e; i++) {
        samples[i] *= g0 + ((g1 - g0) * (i - s)) / span;
      }
    }
  }

  const kneeLim = ceiling * 0.96;
  const headroom = Math.max(1e-5, ceiling - kneeLim);
  for (let i = 0; i < n; i++) {
    const v = samples[i];
    const av = Math.abs(v);
    if (av > kneeLim) {
      const sign = v < 0 ? -1 : 1;
      samples[i] = sign * (kneeLim + headroom * Math.tanh((av - kneeLim) / headroom));
    }
  }
  return samples;
}

function ratakanLoudnessAudio(inputSamples, sampleRate = 24000, targetDb = -16.0, mode = 'dynamic', ceilingDb = -1.0) {
  const n = inputSamples ? inputSamples.length : 0;
  if (n < 480) return new Float32Array(inputSamples || 0);

  const out = new Float32Array(inputSamples);
  const targetRms = Math.pow(10, targetDb / 20);
  const minG = Math.pow(10, -9.0 / 20);
  const maxG = Math.pow(10, 12.0 / 20);

  const fl = Math.max(120, Math.floor(sampleRate * 0.02));
  const nf = Math.ceil(n / fl);
  const fRms = new Float32Array(nf);
  for (let f = 0; f < nf; f++) {
    const s = f * fl;
    const e = Math.min(n, s + fl);
    let sumSq = 0;
    for (let i = s; i < e; i++) {
      const v = out[i];
      sumSq += v * v;
    }
    fRms[f] = Math.sqrt(sumSq / Math.max(1, e - s));
  }

  const step = Math.max(1, Math.floor(nf / 2000));
  const samplePool = [];
  for (let f = 0; f < nf; f += step) samplePool.push(fRms[f]);
  samplePool.sort((a, b) => a - b);
  const p90 = samplePool[Math.min(samplePool.length - 1, Math.floor(samplePool.length * 0.9))] || 0.05;
  const gate = Math.max(0.008, Math.min(0.025, p90 * 0.08));

  const isSpeech = new Uint8Array(nf);
  let globSq = 0;
  let globCnt = 0;
  for (let f = 0; f < nf; f++) {
    if (fRms[f] >= gate) {
      isSpeech[f] = 1;
      globSq += fRms[f] * fRms[f];
      globCnt++;
    }
  }
  if (globCnt === 0) return out;

  const globalRms = Math.sqrt(globSq / globCnt);
  if (globalRms < 1e-5) return out;
  const staticGain = Math.min(maxG, Math.max(minG, targetRms / globalRms));

  if (mode === 'batch' || nf < 60) {
    for (let i = 0; i < n; i++) out[i] *= staticGain;
    return terapkanLookaheadLimiter(out, sampleRate, ceilingDb);
  }

  const csumSq = new Float64Array(nf + 1);
  const csumCnt = new Float64Array(nf + 1);
  for (let f = 0; f < nf; f++) {
    const spFlag = isSpeech[f];
    csumSq[f + 1] = csumSq[f] + (spFlag ? fRms[f] * fRms[f] : 0);
    csumCnt[f + 1] = csumCnt[f] + spFlag;
  }

  const halfWin = 75;
  const desiredGain = new Float32Array(nf);
  const strength = 0.92;
  for (let f = 0; f < nf; f++) {
    const a = Math.max(0, f - halfWin);
    const b = Math.min(nf, f + halfWin + 1);
    const cnt = csumCnt[b] - csumCnt[a];
    const locRms = cnt >= 5 ? Math.sqrt((csumSq[b] - csumSq[a]) / cnt) : globalRms;
    const rawG = Math.min(maxG, Math.max(minG, targetRms / Math.max(locRms, 1e-5)));
    desiredGain[f] = staticGain * (1 - strength) + rawG * strength;
  }

  const alpha = 0.08;
  for (let f = 1; f < nf; f++) {
    desiredGain[f] = desiredGain[f - 1] + alpha * (desiredGain[f] - desiredGain[f - 1]);
  }
  for (let f = nf - 2; f >= 0; f--) {
    desiredGain[f] = desiredGain[f + 1] + alpha * (desiredGain[f] - desiredGain[f + 1]);
  }

  for (let f = 0; f < nf; f++) {
    const s = f * fl;
    const e = Math.min(n, s + fl);
    const g0 = desiredGain[f];
    const g1 = f + 1 < nf ? desiredGain[f + 1] : g0;
    const span = Math.max(1, e - s);
    for (let i = s; i < e; i++) {
      out[i] *= g0 + ((g1 - g0) * (i - s)) / span;
    }
  }

  return terapkanLookaheadLimiter(out, sampleRate, ceilingDb);
}

function mergeArrays(arrList) {
  const total = arrList.reduce((acc, a) => acc + a.length, 0);
  const out = new Float32Array(total);
  let off = 0;
  for (const a of arrList) {
    out.set(a, off);
    off += a.length;
  }
  return out;
}

function float32ArrayToWavBlob(float32Data, sampleRate = 24000) {
  const pcmByteLen = float32Data.length * 2;
  const wavBuffer = new ArrayBuffer(44 + pcmByteLen);
  const view = new DataView(wavBuffer);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + pcmByteLen, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, pcmByteLen, true);

  let pos = 44;
  for (let i = 0; i < float32Data.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Data[i]));
    const val = (s < 0 ? s * 32768 : s * 32767) | 0;
    view.setInt16(pos, val, true);
    pos += 2;
  }
  return new Blob([wavBuffer], { type: 'audio/wav' });
}

// ==================== STYLE, KAMUS & TERBILANG ====================
const STYLE_PACKS = {
  standar: { label: 'Standar', voice: '', prompt: '' },
  dokumenter_berat: { label: 'Dokumenter berat', voice: 'Charon', prompt: 'Deep, calm, serious documentary narrator voice, slow measured pacing, slight gravitas on key facts, natural Indonesian.' },
  santai: { label: 'Santai ngobrol', voice: 'Nika', prompt: 'Relaxed, friendly storytelling voice, like chatting with a friend, natural and warm, natural Indonesian.' },
  misteri: { label: 'Misteri berbisik', voice: 'Fenrir', prompt: 'Low, hushed, suspenseful voice, slow pacing, dramatic pauses, natural Indonesian.' },
  hype: { label: 'Hype fakta cepat', voice: 'Puck', prompt: 'Energetic, upbeat, fast-paced voice like an exciting fun-facts short video, natural Indonesian.' },
  tenang: { label: 'Tenang & lembut', voice: 'Sola', prompt: 'Soft, soothing, gentle voice with calm pacing, natural Indonesian.' }
};

const SATUAN = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
function terbilang(n) {
  n = Math.floor(n);
  if (n < 12) return SATUAN[n];
  if (n < 20) return terbilang(n - 10) + ' belas';
  if (n < 100) return terbilang(Math.floor(n / 10)) + ' puluh' + (n % 10 ? ' ' + terbilang(n % 10) : '');
  if (n < 200) return 'seratus' + (n > 100 ? ' ' + terbilang(n - 100) : '');
  if (n < 1000) return terbilang(Math.floor(n / 100)) + ' ratus' + (n % 100 ? ' ' + terbilang(n % 100) : '');
  if (n < 2000) return 'seribu' + (n > 1000 ? ' ' + terbilang(n - 1000) : '');
  const units = [[1e12, 'triliun'], [1e9, 'miliar'], [1e6, 'juta'], [1e3, 'ribu']];
  for (const [v, nama] of units) {
    if (n >= v) {
      const rest = n % v;
      return terbilang(Math.floor(n / v)) + ' ' + nama + (rest ? ' ' + terbilang(rest) : '');
    }
  }
  return String(n);
}

function angkaKeKata(teks) {
  return teks
    .replace(/(\d+)\.(\d{1,2})(?!\d)/g, '$1,$2')
    .replace(/(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?(\s?%)?/g, (m, bulat, desimal, persen) => {
      const n = Number(bulat.replace(/\./g, ''));
      if (!Number.isFinite(n) || n >= 1e15) return m;
      let out = terbilang(n);
      if (desimal) out += ' koma ' + desimal.split('').map((d) => SATUAN[Number(d)]).join(' ');
      if (persen) out += ' persen';
      return out;
    });
}

function ambilKamus() {
  const raw = document.getElementById('inputKamus')?.value || '';
  return raw
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    })
    .filter(([a, b]) => a && b)
    .sort((x, y) => y[0].length - x[0].length);
}

function terapkanKamus(teks) {
  let out = teks;
  for (const [asli, ucap] of ambilKamus()) {
    const esc = asli.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp('(?<![\\p{L}\\p{N}])' + esc + '(?![\\p{L}\\p{N}])', 'giu'), () => ucap);
  }
  if (document.getElementById('chkAngkaTerbilang')?.checked !== false) out = angkaKeKata(out);
  return out;
}

function susunTeksTts(text) {
  return terapkanKamus(text);
}

// ==================== ESTIMASI DURASI & JUMLAH BATCH ====================
const DEFAULT_SPW = 0.4;
const JEDA_KALIMAT = 0.28;

function ambilBarisUcapan(naskah) {
  return naskah
    .replace(/<[^>]+>/g, '')
    .replace(/\*/g, '')
    .split(/\n+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 3);
}

function ambilChunkSize() {
  const v = parseInt(document.getElementById('inputChunkSize')?.value || '10', 10);
  return isNaN(v) ? 10 : Math.max(4, Math.min(15, v));
}

function ambilBatchGapSec() {
  const v = parseFloat(String(document.getElementById('inputBatchGap')?.value || '0.35').replace(',', '.'));
  return isNaN(v) ? 0.35 : Math.max(0.05, Math.min(2.0, v));
}

function ambilInfoVoiceAktif() {
  const engine = document.getElementById('selectTtsEngine')?.value || 'gemini';
  if (engine === 'elevenlabs') {
    const customId = document.getElementById('inputElCustomVoiceId')?.value.trim();
    const sel = document.getElementById('selectElVoice');
    const voiceId = customId || sel?.value || '21m00Tcm4TlvDq8ikWAM';
    const voiceLabel = customId
      ? `EL:${customId.slice(0, 8)}`
      : (sel?.options[sel.selectedIndex]?.textContent.split('•')[0].trim() || 'ElevenLabs');
    return { engine: 'elevenlabs', voiceId, voiceLabel };
  }
  const customVoice = document.getElementById('inputCustomVoice')?.value.trim();
  const voiceName = customVoice || document.getElementById('selectVoiceName')?.value || 'Fola';
  return { engine: 'gemini', voiceId: voiceName, voiceLabel: voiceName };
}

function kunciKalibrasi() {
  const info = ambilInfoVoiceAktif();
  if (info.engine === 'elevenlabs') {
    return `el|${info.voiceId}|${document.getElementById('selectElStylePreset')?.value || 'standar'}`;
  }
  return `${info.voiceId}|${document.getElementById('selectStyleSuara')?.value || 'standar'}`;
}

function hitungKataUcapan(baris) {
  return baris.reduce((a, l) => a + terapkanKamus(l).split(/\s+/).filter(Boolean).length, 0);
}

function formatWaktu(detik) {
  if (isNaN(detik) || detik <= 0) return '0:00';
  const m = Math.floor(detik / 60);
  const s = Math.floor(detik % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function hitungEstimasi() {
  const el = document.getElementById('infoDurasi');
  if (!el) return;
  const baris = ambilBarisUcapan(document.getElementById('inputNaskah')?.value || '');
  if (baris.length === 0) {
    el.textContent = '📏 Naskah kosong.';
    el.style.color = '#94a3b8';
    return;
  }
  const kata = hitungKataUcapan(baris);
  const kal = state.kalibrasi[kunciKalibrasi()];
  const spw = kal || DEFAULT_SPW;
  const est = kata * spw + Math.max(0, baris.length - 1) * JEDA_KALIMAT;
  const jmlBatch = Math.ceil(baris.length / ambilChunkSize());
  const durasiLabel = est >= 60 ? `${formatWaktu(est)} (${Math.round(est)} dtk)` : `${Math.round(est)} dtk`;

  el.textContent = `📏 ${baris.length} kalimat • ${kata} kata • ≈ ${durasiLabel} • ${jmlBatch} Batch TTS` +
    (kal ? ' (terkalibrasi)' : ' (±15%)');
  el.style.color = jmlBatch > 1 ? '#7dd3fc' : '#34d399';
}

function kalibrasiDariHasil(trimSec, baris) {
  const kata = hitungKataUcapan(baris);
  if (kata < 20 || !(trimSec > 3)) return;
  const obs = (trimSec - Math.max(0, baris.length - 1) * JEDA_KALIMAT) / kata;
  if (!(obs >= 0.2 && obs <= 0.8)) return;
  const k = kunciKalibrasi();
  state.kalibrasi[k] = state.kalibrasi[k] ? state.kalibrasi[k] * 0.5 + obs * 0.5 : obs;
  chrome.storage?.local.set({ kalibrasiTTS: state.kalibrasi });
  hitungEstimasi();
}

function simpanPengaturan() {
  chrome.storage?.local.set({
    styleSuara: document.getElementById('selectStyleSuara')?.value || 'standar',
    kamusPelafalan: document.getElementById('inputKamus')?.value || '',
    angkaTerbilang: document.getElementById('chkAngkaTerbilang')?.checked !== false
  });
}

function tampilkanStyleTerpilih() {
  const key = document.getElementById('selectStyleSuara')?.value || 'standar';
  const p = STYLE_PACKS[key] || STYLE_PACKS.standar;
  const box = document.getElementById('inputStyleTTS');
  if (box) box.value = p.prompt ? p.prompt : '(Standar: voice tidak diubah)';
}

function terapkanPresetVoice() {
  const key = document.getElementById('selectStyleSuara')?.value || 'standar';
  const v = (STYLE_PACKS[key] || STYLE_PACKS.standar).voice;
  const sel = document.getElementById('selectVoiceName');
  if (v && sel) {
    sel.value = v;
    chrome.storage?.local.set({ savedVoice: v });
  }
}

['selectStyleSuara', 'chkAngkaTerbilang', 'selectVoiceName'].forEach((id) =>
  document.getElementById(id)?.addEventListener('change', () => {
    if (id === 'selectStyleSuara') { terapkanPresetVoice(); tampilkanStyleTerpilih(); }
    simpanPengaturan();
    hitungEstimasi();
  })
);
['inputKamus', 'inputNaskah', 'inputCustomVoice', 'inputElCustomVoiceId'].forEach((id) =>
  document.getElementById(id)?.addEventListener('input', () => {
    simpanPengaturan();
    hitungEstimasi();
  })
);

chrome.storage?.local.get(['styleSuara', 'kamusPelafalan', 'angkaTerbilang', 'kalibrasiTTS'], (res) => {
  if (res.styleSuara && document.getElementById('selectStyleSuara')) document.getElementById('selectStyleSuara').value = res.styleSuara;
  if (typeof res.kamusPelafalan === 'string' && document.getElementById('inputKamus')) document.getElementById('inputKamus').value = res.kamusPelafalan;
  if (typeof res.angkaTerbilang === 'boolean' && document.getElementById('chkAngkaTerbilang')) document.getElementById('chkAngkaTerbilang').checked = res.angkaTerbilang;
  if (res.kalibrasiTTS) state.kalibrasi = res.kalibrasiTTS;
  tampilkanStyleTerpilih();
  setTimeout(hitungEstimasi, 300);
});
setTimeout(() => { tampilkanStyleTerpilih(); hitungEstimasi(); }, 600);

// ==================== PANGGILAN TTS UNTUK 1 BATCH (GEMINI & ELEVENLABS) ====================
async function generateSatuBatchTts(text, selectedVoice, keys, sampleRate = 24000) {
  let lastError = '';
  const totalAttempts = Math.max(4, keys.length * 2);

  for (let attempt = 0; attempt < totalAttempts; attempt++) {
    const currentKey = keys[state.activeApiKeyIndex % keys.length];
    updateApiBadge();
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent?key=${currentKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: susunTeksTts(text) }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: selectedVoice } } }
          }
        })
      });
      const data = await res.json();
      if (res.ok) {
        const b64 = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (b64) return base64PcmToCleanFloat32(b64, sampleRate);
        lastError = 'Respons API tidak berisi data audio.';
      } else {
        lastError = data?.error?.message || `HTTP ${res.status}`;
        const isQuotaErr = res.status === 429 || /quota|rate|limit|exhausted/i.test(lastError);
        if (isQuotaErr && keys.length > 1) {
          state.activeApiKeyIndex = (state.activeApiKeyIndex + 1) % keys.length;
          updateApiBadge();
          setLog(`🔄 Kuota TTS Key sebelumnya penuh, otomatis pindah ke Key #${state.activeApiKeyIndex + 1}...`);
          await new Promise((r) => setTimeout(r, 400));
          continue;
        }
        if (res.status === 503 || res.status === 429 || res.status >= 500) {
          const jeda = (attempt + 1) * 2000;
          setLog(`⚠️ Server TTS sibuk (${res.status}), coba ulang dalam ${jeda / 1000}s...`);
          await new Promise((r) => setTimeout(r, jeda));
          continue;
        }
        break;
      }
    } catch (e) {
      lastError = e.message;
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  throw new Error(`Gemini 3.8 Flash TTS gagal: ${lastError}`);
}

async function generateSatuBatchElevenLabs(text, voiceId, elKeys, sampleRate = 24000) {
  const modelId = document.getElementById('selectElModel')?.value || 'eleven_multilingual_v2';
  const clamp01 = (v, def) => {
    const num = parseFloat(String(v).replace(',', '.'));
    return isNaN(num) ? def : Math.max(0, Math.min(1, num));
  };
  const voiceSettings = {
    stability: clamp01(document.getElementById('inputElStability')?.value, 0.50),
    similarity_boost: clamp01(document.getElementById('inputElSimilarity')?.value, 0.75),
    style: clamp01(document.getElementById('inputElStyle')?.value, 0.00),
    use_speaker_boost: document.getElementById('chkElSpeakerBoost')?.checked !== false
  };

  const keys = Array.isArray(elKeys) ? elKeys : [elKeys];
  let lastError = '';
  const totalAttempts = Math.max(3, keys.length * 2);

  for (let attempt = 0; attempt < totalAttempts; attempt++) {
    const currentElKey = keys[state.activeElApiKeyIndex % keys.length];
    try {
      const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'xi-api-key': currentElKey,
          'Content-Type': 'application/json',
          'Accept': 'audio/mpeg'
        },
        body: JSON.stringify({
          text: susunTeksTts(text),
          model_id: modelId,
          voice_settings: voiceSettings
        })
      });

      if (res.ok) {
        const arrBuf = await res.arrayBuffer();
        return await mp3ArrayBufferToResampledFloat32(arrBuf, sampleRate);
      }

      let errMsg = `HTTP ${res.status}`;
      try {
        const errData = await res.json();
        errMsg = errData?.detail?.message || errData?.detail || errData?.error?.message || errMsg;
      } catch (_) {}
      lastError = typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg);

      const isElQuotaErr = res.status === 429 || res.status === 401 || /quota|credit|limit|exceeded/i.test(lastError);
      if (isElQuotaErr && keys.length > 1) {
        state.activeElApiKeyIndex = (state.activeElApiKeyIndex + 1) % keys.length;
        updateApiBadge();
        setLog(`🔄 Kuota ElevenLabs Key sebelumnya habis, pindah ke ElevenLabs Key #${state.activeElApiKeyIndex + 1}...`);
        await new Promise((r) => setTimeout(r, 400));
        continue;
      }

      if (res.status === 429 || res.status >= 500) {
        const jeda = (attempt + 1) * 2000;
        setLog(`⚠️ ElevenLabs sibuk (${res.status}), coba ulang dalam ${jeda / 1000}s...`);
        await new Promise((r) => setTimeout(r, jeda));
        continue;
      }
      break;
    } catch (e) {
      lastError = e.message;
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  throw new Error(`ElevenLabs TTS gagal: ${lastError}`);
}

async function generateSatuBatchSesuaiEngine(text, sampleRate = 24000) {
  const info = ambilInfoVoiceAktif();
  if (info.engine === 'elevenlabs') {
    const elKeys = ambilDaftarElevenLabsKeyValid();
    if (elKeys.length === 0) {
      throw new Error('Kolom 2 (ElevenLabs API Key) belum diisi atau salah tempel Key Gemini!');
    }
    return await generateSatuBatchElevenLabs(text, info.voiceId, elKeys, sampleRate);
  }
  const keys = ambilDaftarApiKeyValid();
  if (keys.length === 0) {
    throw new Error('Kolom 1 (Gemini API Key) belum diisi atau salah tempel Key ElevenLabs!');
  }
  return await generateSatuBatchTts(text, info.voiceId, keys, sampleRate);
}

// ==================== HASIL AUDIO, MASTER STITCHER, PER-BATCH INSPECTOR & MIDDLE CUT ====================
const urlAudioAktif = { raw: null, trimmed: null };

function namaFileAman() {
  const j = (document.getElementById('inputJudul')?.value || '').trim();
  const slug = j.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  return slug || 'konten';
}

function unduhUrl(url, nama) {
  const a = document.createElement('a');
  a.href = url;
  a.download = nama;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function ambilSampelBatchTerpotong(b) {
  const cut = potongSampelAudioManualMs(b.trimmedSamples, state.sampleRate, b.trimStartMs || 0, b.trimEndMs || 0, false);
  const lvl = ambilPengaturanLeveler();
  if (!lvl.enabled || cut.length < 480) return cut;
  return ratakanLoudnessAudio(cut, state.sampleRate || 24000, lvl.targetDb, 'batch', -1.0);
}

function rebuildMasterFromBatches(tampilkanLog = false) {
  const sr = state.sampleRate || 24000;
  const gapSec = ambilBatchGapSec();
  const interBatchSilence = new Float32Array(Math.floor(sr * gapSec));

  if (state.batches.length > 0) {
    const rawParts = [];
    const trimParts = [];
    let runningSec = 0;

    for (let i = 0; i < state.batches.length; i++) {
      const b = state.batches[i];
      const cutB = ambilSampelBatchTerpotong(b);
      b.masterStartSec = runningSec;
      b.masterEndSec = runningSec + cutB.length / sr;

      rawParts.push(b.rawSamples);
      trimParts.push(cutB);
      runningSec = b.masterEndSec;

      if (i < state.batches.length - 1) {
        rawParts.push(interBatchSilence);
        trimParts.push(interBatchSilence);
        runningSec += gapSec;
      }
    }

    state.rawSamples = mergeArrays(rawParts);
    state.baseSilenceTrimmedSamples = mergeArrays(trimParts);
    state.rawAudioOriginalDuration = state.rawSamples.length / sr;

    if (urlAudioAktif.raw) URL.revokeObjectURL(urlAudioAktif.raw);
    urlAudioAktif.raw = URL.createObjectURL(float32ArrayToWavBlob(state.rawSamples, sr));
  }

  const asli = document.getElementById('statAsli');
  if (asli) asli.textContent = formatWaktu(state.rawAudioOriginalDuration);
  const box = document.getElementById('boxHasilAudio');
  if (box) box.style.display = 'flex';

  const btnAllBatch = document.getElementById('btnUnduhSemuaBatch');
  if (btnAllBatch) btnAllBatch.style.display = state.batches.length > 1 ? 'block' : 'none';

  renderBatchInspector();
  terapkanSemuaPotonganMasterUI(tampilkanLog);
}

function terapkanSemuaPotonganMasterUI(tampilkanLog = true) {
  if (!state.baseSilenceTrimmedSamples || state.baseSilenceTrimmedSamples.length === 0) {
    if (tampilkanLog) setLog('⚠️ Belum ada audio VO! Buat suara VO atau muat file WAV dulu.');
    return false;
  }
  const sr = state.sampleRate || 24000;
  const trimStartMs = Math.max(0, parseFloat(document.getElementById('inputTrimStartMs')?.value || '0') || 0);
  const trimEndMs = Math.max(0, parseFloat(document.getElementById('inputTrimEndMs')?.value || '0') || 0);

  let hasil = potongSampelAudioManualMs(state.baseSilenceTrimmedSamples, sr, trimStartMs, trimEndMs, true);

  for (const cut of state.middleCuts) {
    hasil = hapusRentangTengahFloat32(hasil, sr, cut.startSec, cut.endSec);
  }

  const lvl = ambilPengaturanLeveler();
  const rawRefSamples = state.rawSamples && state.rawSamples.length > 480 ? state.rawSamples : hasil;
  const ukurSebelum = ukurLoudnessAudio(rawRefSamples, sr);

  if (lvl.enabled && hasil.length >= 480) {
    if (lvl.mode === 'dynamic' || state.batches.length === 0) {
      hasil = ratakanLoudnessAudio(hasil, sr, lvl.targetDb, lvl.mode, -1.0);
    } else {
      hasil = terapkanLookaheadLimiter(hasil, sr, -1.0);
    }
  }

  const ukurSesudah = ukurLoudnessAudio(hasil, sr);
  const badgeLvl = document.getElementById('badgeLoudnessInfo');
  if (badgeLvl) {
    if (lvl.enabled) {
      badgeLvl.textContent = `Rata ✓ Sebaran ${ukurSebelum.spreadDb.toFixed(1)}→${ukurSesudah.spreadDb.toFixed(1)} dB • Avg ${ukurSesudah.activeRmsDb.toFixed(1)} dB`;
      badgeLvl.style.color = '#34d399';
    } else {
      badgeLvl.textContent = `Off • Sebaran ${ukurSesudah.spreadDb.toFixed(1)} dB • Avg ${ukurSesudah.activeRmsDb.toFixed(1)} dB`;
      badgeLvl.style.color = '#fbbf24';
    }
  }

  state.trimmedAudioBlob = float32ArrayToWavBlob(hasil, sr);
  state.trimmedAudioDuration = hasil.length / sr;
  const baseDur = state.baseSilenceTrimmedSamples.length / sr;
  const totalCutSec = Math.max(0, (state.rawAudioOriginalDuration || baseDur) - state.trimmedAudioDuration);

  const bersih = document.getElementById('statBersih');
  if (bersih) bersih.textContent = formatWaktu(state.trimmedAudioDuration);
  const hemat = document.getElementById('statHemat');
  if (hemat) hemat.textContent = `-${totalCutSec.toFixed(2)} dtk`;

  if (urlAudioAktif.trimmed) URL.revokeObjectURL(urlAudioAktif.trimmed);
  urlAudioAktif.trimmed = URL.createObjectURL(state.trimmedAudioBlob);
  const player = document.getElementById('audioPreview');
  if (player) player.src = urlAudioAktif.trimmed;

  const info = document.getElementById('infoHasilAudio');
  if (info) {
    const midNote = state.middleCuts.length > 0 ? ` • ${state.middleCuts.length} potong tengah` : '';
    const batchNote = state.batches.length > 1 ? ` • ${state.batches.length} batch` : '';
    const lvlNote = lvl.enabled ? ` • 🎚️ ${lvl.targetDb}dB` : '';
    info.textContent = `${state.voiceTerakhir || 'Audio'} • ${state.trimmedAudioDuration.toFixed(2)} dtk${batchNote}${lvlNote}${midNote}`;
  }

  renderMidCutTags();
  if (tampilkanLog) {
    setLog(`✓ Audio final diperbarui → ${state.trimmedAudioDuration.toFixed(2)} dtk (potong awal -${trimStartMs}ms, ekor -${trimEndMs}ms, ${state.middleCuts.length} potong tengah).`);
  }
  return true;
}

const mainPlayer = document.getElementById('audioPreview');
mainPlayer?.addEventListener('timeupdate', () => {
  const lbl = document.getElementById('livePlayerTime');
  if (lbl) lbl.textContent = `${mainPlayer.currentTime.toFixed(2)} dtk`;
});

// ==================== KONTROL POTONG BAGIAN TENGAH ====================
function renderMidCutTags() {
  const box = document.getElementById('midCutList');
  if (!box) return;
  box.innerHTML = '';
  state.middleCuts.forEach((c, idx) => {
    const tag = document.createElement('span');
    tag.className = 'cut-tag';
    tag.innerHTML = `#${idx + 1}: ${c.startSec.toFixed(2)}s–${c.endSec.toFixed(2)}s <button type="button" title="Batalkan potongan ini">×</button>`;
    tag.querySelector('button').addEventListener('click', () => {
      state.middleCuts.splice(idx, 1);
      terapkanSemuaPotonganMasterUI(true);
    });
    box.appendChild(tag);
  });
}

document.getElementById('btnMarkMidStart')?.addEventListener('click', () => {
  if (!mainPlayer) return;
  document.getElementById('inputCutMidStart').value = mainPlayer.currentTime.toFixed(2);
  setLog(`📍 Awal glitch ditandai di ${mainPlayer.currentTime.toFixed(2)} detik.`);
});

document.getElementById('btnMarkMidEnd')?.addEventListener('click', () => {
  if (!mainPlayer) return;
  document.getElementById('inputCutMidEnd').value = mainPlayer.currentTime.toFixed(2);
  setLog(`📍 Akhir glitch ditandai di ${mainPlayer.currentTime.toFixed(2)} detik.`);
});

document.getElementById('btnApplyMidCut')?.addEventListener('click', () => {
  if (!state.baseSilenceTrimmedSamples) return setLog('⚠️ Belum ada audio untuk dipotong!');
  const s = parseFloat(String(document.getElementById('inputCutMidStart')?.value || '').replace(',', '.'));
  const e = parseFloat(String(document.getElementById('inputCutMidEnd')?.value || '').replace(',', '.'));
  if (isNaN(s) || isNaN(e) || e <= s + 0.03) {
    return setLog('⚠️ Isi rentang detik yang valid (Akhir harus lebih besar dari Mulai minimal 0.05 detik).');
  }
  state.middleCuts.push({ startSec: s, endSec: e });
  document.getElementById('inputCutMidStart').value = '';
  document.getElementById('inputCutMidEnd').value = '';
  terapkanSemuaPotonganMasterUI(true);
  setLog(`✂️ Glitch ${s.toFixed(2)}s – ${e.toFixed(2)}s dibuang mulus (${(e - s).toFixed(2)} dtk dihapus)!`);
});

document.getElementById('btnUndoMidCut')?.addEventListener('click', () => {
  if (state.middleCuts.length === 0) return setLog('ℹ️ Tidak ada potongan tengah untuk di-undo.');
  const last = state.middleCuts.pop();
  terapkanSemuaPotonganMasterUI(true);
  setLog(`↩️ Potongan ${last.startSec.toFixed(2)}s–${last.endSec.toFixed(2)}s dibatalkan.`);
});

document.getElementById('btnResetMidCuts')?.addEventListener('click', () => {
  state.middleCuts = [];
  terapkanSemuaPotonganMasterUI(true);
  setLog('✓ Semua potongan tengah di-reset.');
});

// ==================== KONTROL PER-BATCH INSPECTOR ====================
function renderBatchInspector() {
  const wrap = document.getElementById('boxBatchInspector');
  const list = document.getElementById('batchListContainer');
  const badge = document.getElementById('badgeBatchCount');
  if (!wrap || !list) return;

  if (state.batches.length === 0) {
    wrap.style.display = 'none';
    return;
  }

  wrap.style.display = 'flex';
  if (badge) badge.textContent = `${state.batches.length} batch`;
  list.innerHTML = '';

  const sr = state.sampleRate || 24000;

  state.batches.forEach((b, idx) => {
    const cutSamples = ambilSampelBatchTerpotong(b);
    const dur = cutSamples.length / sr;
    if (b.previewUrl) URL.revokeObjectURL(b.previewUrl);
    b.previewUrl = URL.createObjectURL(float32ArrayToWavBlob(cutSamples, sr));

    const item = document.createElement('div');
    item.className = 'batch-item';

    const rangeLabel = `Baris ${b.startSentenceIdx + 1}–${b.endSentenceIdx + 1}`;
    const posLabel = `${formatWaktu(b.masterStartSec || 0)}–${formatWaktu(b.masterEndSec || dur)}`;
    const tailSentence = b.sentences[b.sentences.length - 1] || '';

    item.innerHTML = `
      <div class="batch-item-head">
        <span class="batch-badge">Batch #${idx + 1} • ${rangeLabel}</span>
        <span class="batch-meta">${dur.toFixed(1)} dtk (${posLabel})</span>
      </div>
      <div class="batch-snippet" title="${tailSentence.replace(/"/g, '&quot;')}">Ujung: "${tailSentence}"</div>
      <audio controls src="${b.previewUrl}" style="width:100%; height:28px;"></audio>
      <div class="grid-2">
        <div>
          <label style="font-size:10px;">Potong Awal (ms)</label>
          <input type="number" class="inp-b-start" value="${b.trimStartMs || 0}" min="0" step="50" style="padding:4px 6px; font-size:11px;">
        </div>
        <div>
          <label style="font-size:10px;">Potong Ekor (ms)</label>
          <input type="number" class="inp-b-end" value="${b.trimEndMs || 0}" min="0" step="50" style="padding:4px 6px; font-size:11px;">
        </div>
      </div>
      <div class="row">
        <button type="button" class="btn-secondary btn-b-150" style="padding:4px; font-size:10px;">+150ms</button>
        <button type="button" class="btn-secondary btn-b-300" style="padding:4px; font-size:10px;">+300ms</button>
        <button type="button" class="btn-secondary btn-b-reset" style="padding:4px; font-size:10px;">0ms</button>
        <button type="button" class="btn-chip btn-b-regen" style="padding:4px 6px; font-size:10px;" title="Generate ulang batch ini saja">🔄 Ulang</button>
        <button type="button" class="btn-chip btn-b-dl" style="padding:4px 6px; font-size:10px;" title="Unduh WAV batch ini saja">⬇️</button>
      </div>
    `;

    const inpStart = item.querySelector('.inp-b-start');
    const inpEnd = item.querySelector('.inp-b-end');

    const applyBatchTrim = () => {
      b.trimStartMs = Math.max(0, parseInt(inpStart.value || '0', 10) || 0);
      b.trimEndMs = Math.max(0, parseInt(inpEnd.value || '0', 10) || 0);
      rebuildMasterFromBatches(false);
      setLog(`✂️ Batch #${idx + 1} dipotong (awal -${b.trimStartMs}ms, ekor -${b.trimEndMs}ms) → master otomatis disambung ulang!`);
    };

    inpStart.addEventListener('change', applyBatchTrim);
    inpEnd.addEventListener('change', applyBatchTrim);
    item.querySelector('.btn-b-150').addEventListener('click', () => {
      inpEnd.value = String((parseInt(inpEnd.value || '0', 10) || 0) + 150);
      applyBatchTrim();
    });
    item.querySelector('.btn-b-300').addEventListener('click', () => {
      inpEnd.value = String((parseInt(inpEnd.value || '0', 10) || 0) + 300);
      applyBatchTrim();
    });
    item.querySelector('.btn-b-reset').addEventListener('click', () => {
      inpStart.value = '0';
      inpEnd.value = '0';
      applyBatchTrim();
    });
    item.querySelector('.btn-b-dl').addEventListener('click', () => {
      const num = String(idx + 1).padStart(2, '0');
      unduhUrl(b.previewUrl, `VO-${num}-${namaFileAman()}.wav`);
    });
    item.querySelector('.btn-b-regen').addEventListener('click', async (ev) => {
      const btnRegen = ev.currentTarget;
      const vInfo = ambilInfoVoiceAktif();
      const th = parseFloat(String(document.getElementById('inputThresholdDb')?.value || '-38').replace(',', '.'));
      const ms = parseFloat(String(document.getElementById('inputMinSilence')?.value || '0.30').replace(',', '.'));

      btnRegen.disabled = true;
      btnRegen.textContent = '⏳';
      try {
        setLog(`🔄 Membuat ulang khusus Batch #${idx + 1} (${vInfo.voiceLabel})...`);
        const freshRaw = await generateSatuBatchSesuaiEngine(b.text, sr);
        const freshTrimmed = potongJedaFloat32(freshRaw, sr, th, ms);
        b.rawSamples = freshRaw;
        b.trimmedSamples = freshTrimmed.samples;
        b.trimStartMs = 0;
        b.trimEndMs = 0;
        rebuildMasterFromBatches(false);
        setLog(`✓ Batch #${idx + 1} berhasil digenerate ulang & langsung tersambung ke master!`);
      } catch (err) {
        setLog('⚠️ ' + err.message);
      } finally {
        btnRegen.disabled = false;
        btnRegen.textContent = '🔄 Ulang';
      }
    });

    list.appendChild(item);
  });
}

// ==================== MUAT FILE WAV LOKAL ====================
document.getElementById('btnMuatWavLokal')?.addEventListener('click', () => {
  document.getElementById('inputLoadWav')?.click();
});

document.getElementById('inputLoadWav')?.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    setLog(`📂 Membaca audio "${file.name}"...`);
    const buf = await file.arrayBuffer();
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const decoded = await ctx.decodeAudioData(buf);
    const ch0 = decoded.getChannelData(0);
    const samples = new Float32Array(ch0);
    const sr = decoded.sampleRate;
    await ctx.close();

    state.batches = [];
    state.middleCuts = [];
    state.sampleRate = sr;
    state.voiceTerakhir = file.name.replace(/\.[^.]+$/, '');
    state.rawSamples = samples;
    state.baseSilenceTrimmedSamples = new Float32Array(samples);
    state.rawAudioOriginalDuration = samples.length / sr;

    if (urlAudioAktif.raw) URL.revokeObjectURL(urlAudioAktif.raw);
    urlAudioAktif.raw = URL.createObjectURL(float32ArrayToWavBlob(samples, sr));

    document.getElementById('inputTrimStartMs').value = '0';
    document.getElementById('inputTrimEndMs').value = '0';
    rebuildMasterFromBatches(false);
    setLog(`✓ "${file.name}" siap (${state.rawAudioOriginalDuration.toFixed(2)} dtk)! Silakan potong glitch di tengah atau ekor.`);
  } catch (err) {
    setLog('⚠️ Gagal membaca file audio: ' + err.message);
  } finally {
    e.target.value = '';
  }
});

// ==================== KONTROL TRIM GLOBAL & UNDUH ====================
document.getElementById('btnApplyTrimMs')?.addEventListener('click', () => terapkanSemuaPotonganMasterUI(true));
[['btnQuickTrim150', 150], ['btnQuickTrim300', 300]].forEach(([id, ms]) =>
  document.getElementById(id)?.addEventListener('click', () => {
    const inp = document.getElementById('inputTrimEndMs');
    if (!inp) return;
    inp.value = String((Math.max(0, parseInt(inp.value || '0', 10) || 0)) + ms);
    terapkanSemuaPotonganMasterUI(true);
  })
);
document.getElementById('btnResetTrimMs')?.addEventListener('click', () => {
  if (document.getElementById('inputTrimStartMs')) document.getElementById('inputTrimStartMs').value = '0';
  if (document.getElementById('inputTrimEndMs')) document.getElementById('inputTrimEndMs').value = '0';
  terapkanSemuaPotonganMasterUI(true);
});

// ==================== KONTROL PENYAMARATAAN SUARA (AUTO-LEVELER) ====================
function jalankanPerataanUlangUI() {
  simpanPengaturanLeveler();
  updateBadgeLoudnessIdle();
  const cfg = ambilPengaturanLeveler();
  if (state.batches.length > 0) {
    rebuildMasterFromBatches(false);
    setLog(cfg.enabled
      ? `🎚️ Suara ${state.batches.length} batch + master diratakan ke ${cfg.targetDb} dB (${cfg.mode === 'dynamic' ? 'Penuh Dinamis' : 'Per-Batch'}).`
      : 'ℹ️ Penyamarataan suara dimatikan (volume asli dikembalikan).');
  } else if (state.baseSilenceTrimmedSamples && state.baseSilenceTrimmedSamples.length > 0) {
    terapkanSemuaPotonganMasterUI(false);
    setLog(cfg.enabled
      ? `🎚️ Suara audio lokal diratakan ke ${cfg.targetDb} dB (${cfg.mode === 'dynamic' ? 'Dinamis Halus' : 'Statis'}).`
      : 'ℹ️ Penyamarataan suara dimatikan (volume asli dikembalikan).');
  } else {
    setLog(cfg.enabled
      ? `🎚️ Auto-Leveler aktif (Target ${cfg.targetDb} dB) — akan otomatis meratakan suara saat generate/muat WAV.`
      : 'ℹ️ Auto-Leveler dimatikan.');
  }
}

['chkAutoLevelVoice', 'selectTargetLoudness', 'selectLevelerMode'].forEach((id) => {
  document.getElementById(id)?.addEventListener('change', jalankanPerataanUlangUI);
});
document.getElementById('btnApplyLeveler')?.addEventListener('click', jalankanPerataanUlangUI);

document.getElementById('btnPotongJeda')?.addEventListener('click', () => {
  if (!state.rawSamples && state.batches.length === 0) return setLog('⚠️ Buat suara VO atau muat audio dulu!');
  const th = parseFloat(String(document.getElementById('inputThresholdDb')?.value || '-38').replace(',', '.'));
  const ms = parseFloat(String(document.getElementById('inputMinSilence')?.value || '0.30').replace(',', '.'));
  const sr = state.sampleRate || 24000;
  if (state.batches.length > 0) {
    state.batches.forEach((b) => {
      b.trimmedSamples = potongJedaFloat32(b.rawSamples, sr, th, ms).samples;
    });
    rebuildMasterFromBatches(false);
  } else {
    state.baseSilenceTrimmedSamples = potongJedaFloat32(state.rawSamples, sr, th, ms).samples;
    terapkanSemuaPotonganMasterUI(false);
  }
  setLog('✓ Jeda hening diterapkan ulang (' + state.trimmedAudioDuration.toFixed(2) + ' dtk).');
});

document.getElementById('btnUnduhWavTrim')?.addEventListener('click', () => {
  if (urlAudioAktif.trimmed) unduhUrl(urlAudioAktif.trimmed, `vo-${namaFileAman()}.wav`);
});
function unduhNaskah() {
  const baris = state.barisNaskahAsli || [];
  if (baris.length === 0) return setLog('⚠️ Belum ada naskah terpakai. Buat suara dulu.');
  const url = URL.createObjectURL(new Blob([baris.join('\n') + '\n'], { type: 'text/plain;charset=utf-8' }));
  unduhUrl(url, `naskah-${namaFileAman()}.txt`);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
document.getElementById('btnUnduhNaskah')?.addEventListener('click', unduhNaskah);
document.getElementById('btnUnduhPaket')?.addEventListener('click', () => {
  if (urlAudioAktif.trimmed) unduhUrl(urlAudioAktif.trimmed, `vo-${namaFileAman()}.wav`);
  setTimeout(unduhNaskah, 500);
});
document.getElementById('btnUnduhWavAsli')?.addEventListener('click', () => {
  if (urlAudioAktif.raw) unduhUrl(urlAudioAktif.raw, `vo-${namaFileAman()}-asli.wav`);
});
document.getElementById('btnUnduhSemuaBatch')?.addEventListener('click', () => {
  if (state.batches.length === 0) return;
  const slug = namaFileAman();
  state.batches.forEach((b, idx) => {
    setTimeout(() => {
      const num = String(idx + 1).padStart(2, '0');
      if (b.previewUrl) unduhUrl(b.previewUrl, `VO-${num}-${slug}.wav`);
    }, idx * 350);
  });
  setLog(`🗂️ Mengunduh ${state.batches.length} file WAV batch terpisah (siap masuk timing.py)...`);
});

// ==================== BUAT SUARA VO INSTAN (GEMINI / ELEVENLABS) ====================
document.getElementById('btnBuatSuaraLangsung').addEventListener('click', async () => {
  const naskah = document.getElementById('inputNaskah').value.trim();
  if (!naskah) return setLog('⚠️ Naskah masih kosong!');

  const vInfo = ambilInfoVoiceAktif();
  if (vInfo.engine === 'elevenlabs') {
    const elKeys = ambilDaftarElevenLabsKeyValid();
    if (elKeys.length === 0) return setLog('⚠️ Isi Kolom 2 (ElevenLabs API Key) terlebih dahulu!');
  } else {
    const keys = ambilDaftarApiKeyValid();
    if (keys.length === 0) return setLog('⚠️ Isi Kolom 1 (Gemini API Key) terlebih dahulu!');
  }

  const btn = document.getElementById('btnBuatSuaraLangsung');
  btn.disabled = true;

  try {
    const barisKalimat = ambilBarisUcapan(naskah);
    if (barisKalimat.length === 0) throw new Error('Naskah terlalu pendek (minimal 3 kata per baris).');
    state.barisNaskahAsli = barisKalimat.slice();

    const CHUNK_SIZE = ambilChunkSize();
    const batchDefs = [];
    for (let i = 0; i < barisKalimat.length; i += CHUNK_SIZE) {
      const slice = barisKalimat.slice(i, i + CHUNK_SIZE);
      batchDefs.push({
        index: batchDefs.length,
        startSentenceIdx: i,
        endSentenceIdx: Math.min(barisKalimat.length - 1, i + CHUNK_SIZE - 1),
        sentences: slice,
        text: slice.map((s) => (/[.!?]$/.test(s) ? s : s + '.')).join(' ')
      });
    }

    const thresholdDb = parseFloat(String(document.getElementById('inputThresholdDb')?.value || '-38').replace(',', '.')) || -38;
    const minSilenceSec = parseFloat(String(document.getElementById('inputMinSilence')?.value || '0.30').replace(',', '.')) || 0.30;
    const sampleRate = 24000;

    state.batches.forEach((b) => { if (b.previewUrl) URL.revokeObjectURL(b.previewUrl); });
    state.batches = [];
    state.middleCuts = [];
    state.sampleRate = sampleRate;
    state.voiceTerakhir = vInfo.voiceLabel;
    document.getElementById('inputTrimStartMs').value = '0';
    document.getElementById('inputTrimEndMs').value = '0';

    const engineLabel = vInfo.engine === 'elevenlabs' ? 'ElevenLabs' : 'Gemini 3.8 Flash TTS';

    for (let c = 0; c < batchDefs.length; c++) {
      const bDef = batchDefs[c];
      btn.textContent = batchDefs.length > 1
        ? `⏳ Suara Batch ${c + 1}/${batchDefs.length} (${vInfo.voiceLabel})...`
        : `⏳ Memproses Suara (${vInfo.voiceLabel})...`;
      setLog(`🎙️ Generate Batch ${c + 1}/${batchDefs.length} via ${engineLabel} (${vInfo.voiceLabel})...`);

      const cleanFloat32 = await generateSatuBatchSesuaiEngine(bDef.text, sampleRate);
      const trimmedBatch = potongJedaFloat32(cleanFloat32, sampleRate, thresholdDb, minSilenceSec);

      state.batches.push({
        ...bDef,
        rawSamples: cleanFloat32,
        trimmedSamples: trimmedBatch.samples,
        trimStartMs: 0,
        trimEndMs: 0,
        previewUrl: null
      });

      rebuildMasterFromBatches(false);
    }

    kalibrasiDariHasil(state.trimmedAudioDuration, barisKalimat);
    setLog(`✓ Selesai (${state.batches.length} batch via ${engineLabel}, ${state.trimmedAudioDuration.toFixed(2)} dtk)!`);
  } catch (err) {
    setLog('⚠️ ' + err.message + (state.batches.length > 0 ? ` (${state.batches.length} batch awal sudah aman di bawah!)` : ''));
  } finally {
    btn.disabled = false;
    sinkronkanUiEngineTts();
  }
});

document.getElementById('btnSalinStyle').addEventListener('click', () => {
  navigator.clipboard.writeText(document.getElementById('inputStyleTTS').value);
  setLog('✓ Style instruction disalin!');
});
document.getElementById('btnSalinNaskah').addEventListener('click', () => {
  navigator.clipboard.writeText(document.getElementById('inputNaskah').value);
  setLog('✓ Naskah disalin!');
});
document.getElementById('btnBukaAIStudio').addEventListener('click', () => {
  chrome.tabs.create({ url: 'https://aistudio.google.com/generate-speech' });
});