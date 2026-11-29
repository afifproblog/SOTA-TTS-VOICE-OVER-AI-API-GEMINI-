// sidepanel.js - SOTA TTS Cepat (diturunkan dari SOTA Content Long; hanya API key, judul, naskah, TTS)
// Model AI TIDAK diubah: teks = gemini-3.5-flash-lite, suara = gemini-3.8-flash-tts.
const state = {
  researchSourceMode: 'gemini_only', // 'gemini_only' | 'wiki_news' | 'wiki_only' | 'news_only'
  activeApiKeyIndex: 0,
  barisNaskahAsli: [],
  kalibrasi: {}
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

// ==================== MANAJEMEN MULTI-API KEY (ROTASI OTOMATIS SAAT KENA LIMIT) ====================
function ambilDaftarApiKeyValid() {
  const raw = (document.getElementById('inputApiKey')?.value || '').trim();
  if (!raw) return [];
  return raw
    .split(/[\s,;|\n]+/)
    .map((k) => k.trim())
    .filter((k) => k.length >= 20);
}

function updateApiBadge() {
  const keys = ambilDaftarApiKeyValid();
  const badge = document.getElementById('badgeApiStatus');
  if (!badge) return;
  if (keys.length > 1) {
    const activeIdx = (state.activeApiKeyIndex % keys.length) + 1;
    badge.textContent = `✓ ${keys.length} API Key Siap (Aktif: #${activeIdx})`;
    badge.style.color = '#34d399';
  } else if (keys.length === 1) {
    badge.textContent = '✓ Gemini API Aktif';
    badge.style.color = '#34d399';
  } else {
    badge.textContent = '⚠️ Masukkan Gemini API Key';
    badge.style.color = '#fca5a5';
  }
}

chrome.storage?.local.get(
  ['geminiApiKey', 'savedJudul', 'savedNaskah', 'savedVoice', 'savedResearchMode'],
  (res) => {
    if (res.geminiApiKey) document.getElementById('inputApiKey').value = res.geminiApiKey;
    if (res.savedJudul) document.getElementById('inputJudul').value = res.savedJudul;
    if (res.savedNaskah) document.getElementById('inputNaskah').value = res.savedNaskah;
    if (res.savedVoice && document.getElementById('selectVoiceName')) {
      document.getElementById('selectVoiceName').value = res.savedVoice;
    }
    if (res.savedResearchMode) {
      state.researchSourceMode = res.savedResearchMode;
    }
    sinkronkanTombolModeRisetUI();
    updateApiBadge();
  }
);

document.getElementById('inputApiKey').addEventListener('input', (e) => {
  state.activeApiKeyIndex = 0;
  chrome.storage?.local.set({ geminiApiKey: e.target.value.trim() });
  updateApiBadge();
});

document.getElementById('inputNaskah')?.addEventListener('input', (e) => {
  chrome.storage?.local.set({ savedNaskah: e.target.value });
});

document.getElementById('selectVoiceName')?.addEventListener('change', (e) => {
  chrome.storage?.local.set({ savedVoice: e.target.value });
});

// ==================== PERBAIKAN V7.0: TOMBOL PEMBEDA SUMBER RISET (TIDAK TERKUNCI LAGI!) ====================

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

  const selectEl = document.getElementById('selectSumberRiset');
  if (selectEl && selectEl.value !== state.researchSourceMode) {
    selectEl.value = state.researchSourceMode;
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

function pastikanBarSumberRisetTersediaDiUI() {
  let wrapper = document.getElementById('sotaResearchSourceBar');

  // Jika belum ada di HTML, buat secara dinamis
  if (!wrapper) {
    const btnTulis = document.getElementById('btnTulisNaskah');
    if (!btnTulis || !btnTulis.parentElement) return;

    wrapper = document.createElement('div');
    wrapper.id = 'sotaResearchSourceBar';
    wrapper.style.cssText =
      'background:#08120e; border:1px solid #1b352a; border-radius:8px; padding:7px 8px; margin:2px 0; display:flex; flex-direction:column; gap:5px;';

    wrapper.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong style="color:#6ee7b7; font-size:10.5px;">🌐 Pilih Sumber Riset Konten & Berita:</strong>
        <span id="badgeSourceInfo" style="font-size:9.5px; color:#94a3b8;">Klik untuk ganti mode</span>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px;">
        <button type="button" class="btn-secondary sota-source-mode-btn" data-mode="gemini_only" style="padding:5px 6px; font-size:10.5px;">
          🤖 Murni Gemini AI
        </button>
        <button type="button" class="btn-secondary sota-source-mode-btn" data-mode="wiki_news" style="padding:5px 6px; font-size:10.5px;">
          🌐 Wiki + Google News
        </button>
        <button type="button" class="btn-secondary sota-source-mode-btn" data-mode="wiki_only" style="padding:5px 6px; font-size:10.5px;">
          📚 Wikipedia Saja
        </button>
        <button type="button" class="btn-secondary sota-source-mode-btn" data-mode="news_only" style="padding:5px 6px; font-size:10.5px;">
          📰 Google News RSS
        </button>
      </div>
      <div id="boxExternalContextPreview" style="display:none; font-size:10px; color:#cbd5e1; background:#050b08; border:1px solid #1b352a; border-radius:5px; padding:5px 6px; max-height:85px; overflow-y:auto; white-space:pre-wrap;"></div>
    `;

    btnTulis.parentElement.insertBefore(wrapper, btnTulis);
  }

  // WAJIB: Selalu ikat event listener klik walaupun elemennya sudah ada di sidepanel.html!
  ikatEventKlikTombolSumberRiset();
  sinkronkanTombolModeRisetUI();
}
pastikanBarSumberRisetTersediaDiUI();

document.getElementById('selectSumberRiset')?.addEventListener('change', (e) => {
  state.researchSourceMode = e.target.value;
  chrome.storage?.local.set({ savedResearchMode: state.researchSourceMode });
  sinkronkanTombolModeRisetUI();
});

// ==================== MESIN PENYEDOT FAKTA WIKIPEDIA & GOOGLE NEWS RSS (100% GRATIS) ====================

function bersihkanQueryPencarian(judulMentah) {
  const stopWords = new Set([
    'bagaimana',
    'mengapa',
    'kenapa',
    'siapa',
    'apakah',
    'apa',
    'yang',
    'jika',
    'jadinya',
    'terjadi',
    'seperti',
    'rasanya',
    'hidup',
    'jadi',
    'menjadi',
    'fakta',
    'unik',
    'aneh',
    'misteri',
    'kisah',
    'sejarah',
    'kronologi',
    'detik',
    'detik-detik',
    'asal-usul',
    'asal',
    'usul',
    'di',
    'ke',
    'dari',
    'balik',
    'tentang',
    'paling',
    'terbesar',
    'terdahsyat',
    'dalam',
    'dunia',
    'manusia',
    'pertama',
    'kali',
    'pernah',
    'belum',
    'terpecahkan',
    'cara',
    'kerja',
    'rahasia',
    'seberapa',
    'kecil',
    'besar'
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
      const searchUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        queryBersih
      )}&utf8=1&format=json&origin=*&srlimit=2`;

      const sRes = await fetch(searchUrl);
      if (!sRes.ok) continue;
      const sData = await sRes.json();
      const hits = sData?.query?.search || [];
      if (hits.length === 0) continue;

      const snippets = [];
      for (const hit of hits.slice(0, 2)) {
        const pageTitle = hit.title;
        const sumUrl = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
          pageTitle
        )}`;
        const sumRes = await fetch(sumUrl);
        if (sumRes.ok) {
          const sumData = await sumRes.json();
          if (sumData?.extract && sumData.extract.length > 40) {
            snippets.push(`[Wikipedia ${lang.toUpperCase()} - ${pageTitle}]: ${sumData.extract}`);
          }
        }
      }

      if (snippets.length > 0) {
        return snippets.join('\n').slice(0, 1500);
      }
    } catch (e) {}
  }
  return '';
}

async function ambilBeritaGoogleNewsRss(topikJudul, bahasa = 'Indonesia') {
  const queryBersih = bersihkanQueryPencarian(topikJudul);
  const hl = bahasa === 'English' ? 'en-US' : 'id';
  const gl = bahasa === 'English' ? 'US' : 'ID';
  const ceid = bahasa === 'English' ? 'US:en' : 'ID:id';

  const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(
    queryBersih
  )}&hl=${hl}&gl=${gl}&ceid=${ceid}`;

  try {
    const res = await fetch(rssUrl);
    if (!res.ok) return '';
    const xmlText = await res.text();
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
    const items = Array.from(xmlDoc.querySelectorAll('item')).slice(0, 6);

    if (items.length === 0) return '';

    const newsLines = items
      .map((item, idx) => {
        const rawTitle = (item.querySelector('title')?.textContent || '').trim();
        const pubDate = (item.querySelector('pubDate')?.textContent || '')
          .replace(/\s+\d{2}:\d{2}:\d{2}.*$/, '')
          .trim();
        return rawTitle ? `${idx + 1}. ${rawTitle} (${pubDate})` : '';
      })
      .filter(Boolean);

    return newsLines.length > 0
      ? `[Update Berita Google News RSS Terkait "${queryBersih}"]:\n${newsLines.join('\n')}`
      : '';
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

  setLog(
    `🌐 Mengambil data referensi (${
      mode === 'wiki_only'
        ? 'Wikipedia'
        : mode === 'news_only'
          ? 'Google News RSS'
          : 'Wikipedia + Google News RSS'
    })...`
  );

  const tasks = [];
  if (mode === 'wiki_news' || mode === 'wiki_only') {
    tasks.push(ambilFaktaWikipedia(topikJudul, bahasa));
  } else {
    tasks.push(Promise.resolve(''));
  }

  if (mode === 'wiki_news' || mode === 'news_only') {
    tasks.push(ambilBeritaGoogleNewsRss(topikJudul, bahasa));
  } else {
    tasks.push(Promise.resolve(''));
  }

  const [wikiText, newsText] = await Promise.all(tasks);
  const combined = [wikiText, newsText].filter(Boolean).join('\n\n').trim();

  if (previewBox) {
    if (combined) {
      previewBox.style.display = 'block';
      previewBox.textContent = `✓ Referensi Tersedot:\n${combined}`;
    } else {
      previewBox.style.display = 'block';
      previewBox.textContent = `ℹ️ Tidak ditemukan artikel spesifik di Wiki/News untuk "${bersihkanQueryPencarian(
        topikJudul
      )}", menggunakan pengetahuan internal Gemini.`;
    }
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
  if (tema === 'all') {
    Object.values(EBOOK_IDEAS).forEach((arr) => pool.push(...arr));
  } else {
    pool = EBOOK_IDEAS[tema] || [];
  }
  const randomTitle = pool[Math.floor(Math.random() * pool.length)];
  document.getElementById('inputJudul').value = randomTitle;
  document.getElementById('inputTokoh').value = '';
  setLog(`🎲 Ide acak: "${randomTitle}"`);
});

document.getElementById('selectDurasi')?.addEventListener('change', (e) => {
  const m = parseInt(e.target.value, 10) || 1;
  const jml = m === 1 ? 10 : m === 2 ? 18 : 26;
  const el = document.getElementById('estimasiNaskahInfo');
  if (el) el.textContent = `± ${jml * 10} kata • ${jml} kalimat`;
});

// ==================== PEMANGGIL GEMINI API (MURNI gemini-3.5-flash-lite + ROTASI MULTI-KEY) ====================
async function panggilGeminiApi(systemPrompt, userPrompt) {
  const keys = ambilDaftarApiKeyValid();
  if (keys.length === 0) {
    throw new Error('Gemini API Key belum diisi di atas!');
  }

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
        const txt = parts
          .map((p) => p.text || '')
          .join('')
          .trim();
        if (txt && txt.length > 5) return txt;
      } else {
        lastErr = data?.error?.message || `HTTP ${res.status}`;
        const isQuotaError =
          res.status === 429 || /quota|rate|limit|exhausted/i.test(lastErr);

        if (isQuotaError && keys.length > 1) {
          state.activeApiKeyIndex = (state.activeApiKeyIndex + 1) % keys.length;
          updateApiBadge();
          setLog(
            `🔄 API Key sebelumnya kena limit, otomatis beralih ke API Key #${state.activeApiKeyIndex + 1}...`
          );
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

  throw new Error(
    `Gagal (${lastErr}). Jika kuota API Key habis, ganti API Key baru atau pisahkan beberapa API Key dengan koma (,).`
  );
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
    const lines = raw
      .split(/\n+/)
      .map((l) => l.replace(/^[\d\-*•.)]+\s*/, '').trim())
      .filter((l) => l.includes('|'))
      .slice(0, 4);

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
  const jmlKalimat = menit === 1 ? 10 : menit === 2 ? 18 : 26;

  const btn = document.getElementById('btnTulisNaskah');
  btn.disabled = true;
  btn.textContent = '⏳ Menulis naskah...';

  try {
    const konteksEksternal = await kumpulkanKonteksRisetEksternal(judul, bahasa);
    const blokReferensi = konteksEksternal
      ? `\nCATATAN REFERENSI EKSTERNAL (HANYA gunakan fakta di bawah ini JIKA BENAR-BENAR RELEVAN dengan judul "${judul}", abaikan jika tidak nyambung):\n${konteksEksternal}\n`
      : '';

    setLog(
      konteksEksternal
        ? `✍️ Menyusun naskah "${judul}" dengan referensi fakta (${state.researchSourceMode})...`
        : `✍️ Menyusun naskah "${judul}" murni via Gemini 3.5 Flash Lite...`
    );

    const sys = `Kamu adalah penulis naskah dokumenter ${bahasa} profesional sekelas Kok Bisa.`;
    const usr = `Tulis naskah voice over Bahasa ${bahasa} untuk video berjudul: "${judul}" (Format: ${format}, Gaya: ${gaya}).${blokReferensi}
ATURAN MUTLAK:
1. Tulis tepat ${jmlKalimat} baris kalimat utuh yang mengalir kronologis dan akurat sesuai topik "${judul}".
2. Pisahkan setiap kalimat dengan 1 baris baru (Enter).
3. Setiap baris WAJIB 1 kalimat padat (8 sampai 10 kata) agar ritme antar-scene cepat (± 3,5 detik) dan diakhiri tanda titik (.).
4. Tanpa nomor urut, tanpa tanda bintang (*), dan tanpa tag ekspresi.`;

    const hasil = await panggilGeminiApi(sys, usr);
    const bersih = hasil
      .replace(/<[^>]+>/g, '')
      .replace(/\*/g, '')
      .replace(/^[\d\-*•#.)]+\s*/gm, '')
      .split(/\n+/)
      .map((s) => s.trim())
      .filter((s) => s.split(/\s+/).length >= 4)
      .slice(0, jmlKalimat)
      .map((s) => (/[.!?]$/.test(s) ? s : s + '.'))
      .join('\n');

    document.getElementById('inputNaskah').value = bersih;
    hitungEstimasi();
    chrome.storage?.local.set({ savedJudul: judul, savedNaskah: bersih });
    setLog(
      konteksEksternal
        ? '✓ Naskah selesai (Referensi Eksternal + Gemini 3.5 Flash Lite)! Klik "⚡ Buat Suara VO Instan".'
        : '✓ Naskah selesai (Murni Gemini 3.5 Flash Lite)! Klik "⚡ Buat Suara VO Instan".'
    );
  } catch (err) {
    setLog('⚠️ ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = '✍️ Tulis naskah dari judul';
  }
});

// ==================== AUDIO ENGINE V7.0: 0% POTONG SUKU KATA + PEMOTONG MANUAL MILIDETIK (MS) ====================

function bersihkanSpikeGlitchAudio(inputSamples, sampleRate = 24000, isBatchChunk = false) {
  const n = inputSamples.length;
  if (!isBatchChunk || n < 4800) return inputSamples;

  const out = new Float32Array(inputSamples);

  const tailSampleStart = Math.max(2, n - Math.floor(sampleRate * 0.40));
  for (let i = tailSampleStart; i < n - 2; i++) {
    const prev = out[i - 1];
    const curr = out[i];
    const next = out[i + 1];
    if (
      Math.abs(curr - prev) > 0.82 &&
      Math.abs(curr - next) > 0.82 &&
      Math.abs(next - prev) < 0.14
    ) {
      out[i] = (prev + next) * 0.5;
    }
  }

  const frameLen = Math.max(48, Math.floor(sampleRate * 0.01)); // 10ms
  const numFrames = Math.ceil(n / frameLen);
  const frameRms = new Float32Array(numFrames);
  const framePeak = new Float32Array(numFrames);
  const frameSlew = new Float32Array(numFrames);

  for (let f = 0; f < numFrames; f++) {
    const s = f * frameLen;
    const e = Math.min(s + frameLen, n);
    let sumSq = 0;
    let pk = 0;
    let maxSl = 0;
    for (let i = s; i < e; i++) {
      const v = out[i];
      const av = Math.abs(v);
      sumSq += v * v;
      if (av > pk) pk = av;
      if (i > s) {
        const sl = Math.abs(v - out[i - 1]);
        if (sl > maxSl) maxSl = sl;
      }
    }
    const len = Math.max(1, e - s);
    frameRms[f] = Math.sqrt(sumSq / len);
    framePeak[f] = pk;
    frameSlew[f] = maxSl;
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
          maxSlew: frameSlew[f]
        };
      } else {
        curIsland.endF = f;
        if (framePeak[f] > curIsland.maxPeak) curIsland.maxPeak = framePeak[f];
        if (frameSlew[f] > curIsland.maxSlew) curIsland.maxSlew = frameSlew[f];
      }
    } else if (curIsland) {
      islands.push(curIsland);
      curIsland = null;
    }
  }
  if (curIsland) islands.push(curIsland);

  if (islands.length < 2) return out;

  const lastActiveFrame = islands[islands.length - 1].endF;
  const tailWindowStart = Math.max(0, lastActiveFrame - 45);

  for (let splitIdx = 1; splitIdx < islands.length; splitIdx++) {
    const firstTailIsl = islands[splitIdx];
    if (firstTailIsl.startF < tailWindowStart) continue;

    const prevSpeechIsl = islands[splitIdx - 1];
    const gapBeforeCluster = firstTailIsl.startF - prevSpeechIsl.endF - 1;

    const tailCluster = islands.slice(splitIdx);
    const maxSingleIslFrames = Math.max(...tailCluster.map((isl) => isl.endF - isl.startF + 1));
    const totalClusterActiveFrames = tailCluster.reduce(
      (acc, isl) => acc + (isl.endF - isl.startF + 1),
      0
    );

    const isPureElectricalNeedle =
      gapBeforeCluster >= 18 &&
      maxSingleIslFrames <= 6 &&
      totalClusterActiveFrames <= 10 &&
      tailCluster.every((isl) => isl.maxPeak >= 0.78 && isl.maxSlew >= 0.52);

    if (isPureElectricalNeedle) {
      const muteStartSample = Math.max(0, (firstTailIsl.startF - 1) * frameLen);
      for (let i = muteStartSample; i < n; i++) {
        out[i] = 0;
      }
      break;
    }
  }

  return out;
}

function base64PcmToCleanFloat32(base64Pcm, sampleRate = 24000) {
  const binaryStr = atob(base64Pcm);
  let startByte = 0;
  if (binaryStr.length > 44 && binaryStr.slice(0, 4) === 'RIFF') {
    startByte = 44;
  }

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
  const safeMinSilenceSec =
    isNaN(minSilenceSec) || minSilenceSec <= 0.05 ? 0.25 : Math.min(3.0, minSilenceSec);

  const attackAmp = Math.pow(10, safeThresholdDb / 20);
  const tailHoldAmp = Math.pow(10, (safeThresholdDb - 7) / 20);

  const windowSize = Math.floor(sampleRate * 0.02); // 20ms per frame
  const maxSilentFrames = Math.max(3, Math.floor(safeMinSilenceSec / 0.02));
  const preRollFrames = 4; // 80ms sebelum vokal masuk
  const hangoverFrames = 11; // 220ms setelah vokal turun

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
    return { samples: inputSamples, duration: inputSamples.length / sampleRate, pauseValleys: [] };
  }

  for (let s = 0; s < segments.length; s++) {
    if (s > 0) {
      segments[s].start = cariZeroCrossingTerdekat(inputSamples, segments[s].start, 48);
    }
    if (s < segments.length - 1) {
      segments[s].end = cariZeroCrossingTerdekat(inputSamples, segments[s].end, 48);
    }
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
    if (s < segments.length - 1) {
      writePos += interSegBreathSamples;
    }
  }

  writePos += tailPaddingSamples;
  const outSamples = tempOut.subarray(0, writePos);

  const pauseValleys = [];
  let silentStartSample = -1;
  let silentFramesRun = 0;

  for (let i = 0; i < outSamples.length; i += windowSize) {
    const end = Math.min(i + windowSize, outSamples.length);
    let sum = 0;
    for (let j = i; j < end; j++) sum += outSamples[j] * outSamples[j];
    const rms = Math.sqrt(sum / Math.max(1, end - i));

    if (rms < attackAmp) {
      if (silentFramesRun === 0) silentStartSample = i;
      silentFramesRun++;
    } else {
      if (silentFramesRun >= 3) {
        const pauseStartSec = silentStartSample / sampleRate;
        const pauseEndSec = i / sampleRate;
        pauseValleys.push({
          time: (pauseStartSec + pauseEndSec) / 2,
          duration: pauseEndSec - pauseStartSec
        });
      }
      silentFramesRun = 0;
    }
  }

  return {
    samples: outSamples,
    duration: outSamples.length / sampleRate,
    pauseValleys
  };
}

function potongSampelAudioManualMs(sourceSamples, sampleRate, trimStartMs = 0, trimEndMs = 0) {
  if (!sourceSamples || sourceSamples.length === 0) return new Float32Array(0);
  const startMs = Math.max(0, parseFloat(trimStartMs) || 0);
  const endMs = Math.max(0, parseFloat(trimEndMs) || 0);

  if (startMs <= 0 && endMs <= 0) {
    return new Float32Array(sourceSamples);
  }

  const n = sourceSamples.length;
  let lastActiveSample = n - 1;
  if (endMs > 0) {
    for (let i = n - 1; i >= 0; i--) {
      if (Math.abs(sourceSamples[i]) > 0.004) {
        lastActiveSample = i;
        break;
      }
    }
  }

  let firstActiveSample = 0;
  if (startMs > 0) {
    for (let i = 0; i < n; i++) {
      if (Math.abs(sourceSamples[i]) > 0.004) {
        firstActiveSample = i;
        break;
      }
    }
  }

  const cutStartIdx =
    startMs > 0
      ? Math.min(n - 240, firstActiveSample + Math.floor((startMs / 1000) * sampleRate))
      : 0;

  const activeEndAnchor = endMs > 0 ? lastActiveSample + 1 : n;
  const cutEndIdx =
    endMs > 0
      ? Math.max(cutStartIdx + 240, activeEndAnchor - Math.floor((endMs / 1000) * sampleRate))
      : n;

  const sliced = new Float32Array(sourceSamples.subarray(cutStartIdx, cutEndIdx));

  const fadeSamples = Math.min(Math.floor(sampleRate * 0.008), Math.floor(sliced.length / 6));
  for (let i = 0; i < fadeSamples; i++) {
    const w = 0.5 * (1 - Math.cos((Math.PI * i) / fadeSamples));
    if (startMs > 0) sliced[i] *= w;
    if (endMs > 0) sliced[sliced.length - 1 - i] *= w;
  }

  const padTail = Math.floor(sampleRate * 0.10);
  const finalOut = new Float32Array(sliced.length + padTail);
  finalOut.set(sliced, 0);
  return finalOut;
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


// ==================== PAKET STYLE SUARA (awalan "Say ...:" pola resmi Gemini TTS) ====================
const STYLE_PACKS = {
  standar: { label: 'Standar', voice: '', prompt: '' },
  dokumenter_berat: { label: 'Dokumenter berat', voice: 'Charon', prompt: 'Deep, calm, serious documentary narrator voice, slow measured pacing, slight gravitas on key facts, natural Indonesian.' },
  santai: { label: 'Santai ngobrol', voice: 'Nika', prompt: 'Relaxed, friendly storytelling voice, like chatting with a friend, natural and warm, natural Indonesian.' },
  misteri: { label: 'Misteri berbisik', voice: 'Fenrir', prompt: 'Low, hushed, suspenseful voice, slow pacing, dramatic pauses, natural Indonesian.' },
  hype: { label: 'Hype fakta cepat', voice: 'Puck', prompt: 'Energetic, upbeat, fast-paced voice like an exciting fun-facts short video, natural Indonesian.' },
  tenang: { label: 'Tenang & lembut', voice: 'Sola', prompt: 'Soft, soothing, gentle voice with calm pacing, natural Indonesian.' }
};

// ==================== KAMUS PELAFALAN + ANGKA JADI KATA (hanya untuk TTS; naskah.txt tetap teks asli) ====================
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
  // Style TIDAK dikirim sebagai teks (model TTS membacakannya). Preset gaya hanya memilih voice.
  return terapkanKamus(text);
}

// ==================== PENGHITUNG DURASI (ESTIMASI, BELAJAR DARI HASIL SUARA ASLI) ====================
const DEFAULT_SPW = 0.4; // detik per kata ucapan sebelum terkalibrasi (+/- 15%)
const JEDA_KALIMAT = 0.28; // detik jeda antar kalimat

function ambilBarisUcapan(naskah) {
  return naskah
    .replace(/<[^>]+>/g, '')
    .replace(/\*/g, '')
    .split(/\n+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 3);
}

function kunciKalibrasi() {
  const voice = document.getElementById('inputCustomVoice')?.value.trim() || document.getElementById('selectVoiceName')?.value || 'Fola';
  return voice + '|' + (document.getElementById('selectStyleSuara')?.value || 'standar');
}

function hitungKataUcapan(baris) {
  return baris.reduce((a, l) => a + terapkanKamus(l).split(/\s+/).filter(Boolean).length, 0);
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
  const tol = kal ? 0.08 : 0.15;
  let label = 'AMAN';
  let warna = '#34d399';
  if (est > 60) { label = 'DI LUAR TARGET (>60 dtk)'; warna = '#f87171'; }
  else if (est > 40) { label = 'BERAT'; warna = '#fb923c'; }
  else if (est > 25) { label = 'PADAT'; warna = '#fde68a'; }
  el.textContent =
    `📏 ${baris.length} kalimat • ${kata} kata ucapan • ≈ ${Math.round(est)} dtk (${Math.round(est * (1 - tol))}-${Math.round(est * (1 + tol))}) • Beban Claude: ${label} • ` +
    (kal ? 'terkalibrasi dari suara sebelumnya' : 'belum terkalibrasi (±15%)');
  el.style.color = warna;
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

// ==================== SIMPAN PENGATURAN & PEMICU ====================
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
['inputKamus', 'inputNaskah', 'inputCustomVoice'].forEach((id) =>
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

// ==================== HASIL AUDIO: PLAYER + UNDUH WAV ====================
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

function formatWaktu(detik) {
  if (isNaN(detik) || detik <= 0) return '0:00';
  const m = Math.floor(detik / 60);
  const s = Math.floor(detik % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function tampilkanHasilAudio(rawSamples, trimmedSamples, sampleRate, voice, rawSec) {
  if (urlAudioAktif.raw) URL.revokeObjectURL(urlAudioAktif.raw);
  urlAudioAktif.raw = URL.createObjectURL(float32ArrayToWavBlob(rawSamples, sampleRate));
  state.rawSamples = rawSamples;
  state.baseSilenceTrimmedSamples = trimmedSamples;
  state.baseSilenceTrimmedSr = sampleRate;
  state.rawAudioOriginalDuration = rawSec;
  state.voiceTerakhir = voice;
  const asli = document.getElementById('statAsli');
  if (asli) asli.textContent = formatWaktu(rawSec);
  const box = document.getElementById('boxHasilAudio');
  if (box) box.style.display = 'flex';
  terapkanPotongManualMilidetikUI(false);
}

function terapkanPotongManualMilidetikUI(tampilkanLog = true) {
  if (!state.baseSilenceTrimmedSamples || state.baseSilenceTrimmedSamples.length === 0) {
    if (tampilkanLog) setLog('⚠️ Belum ada audio VO! Buat suara VO terlebih dahulu.');
    return false;
  }
  const trimStartMs = Math.max(0, parseFloat(document.getElementById('inputTrimStartMs')?.value || '0') || 0);
  const trimEndMs = Math.max(0, parseFloat(document.getElementById('inputTrimEndMs')?.value || '0') || 0);
  const sr = state.baseSilenceTrimmedSr || 24000;
  const hasil = potongSampelAudioManualMs(state.baseSilenceTrimmedSamples, sr, trimStartMs, trimEndMs);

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
    info.textContent = `Suara: ${state.voiceTerakhir || '-'} • ${state.trimmedAudioDuration.toFixed(2)} dtk • potong awal ${trimStartMs} ms, ekor ${trimEndMs} ms • 24 kHz mono`;
  }
  if (tampilkanLog) {
    setLog(`✂️ Audio dipotong (awal -${trimStartMs} ms, ekor -${trimEndMs} ms) → durasi kini ${state.trimmedAudioDuration.toFixed(2)} dtk.`);
  }
  return true;
}

document.getElementById('btnApplyTrimMs')?.addEventListener('click', () => terapkanPotongManualMilidetikUI(true));
[['btnQuickTrim150', 150], ['btnQuickTrim300', 300]].forEach(([id, ms]) =>
  document.getElementById(id)?.addEventListener('click', () => {
    const inp = document.getElementById('inputTrimEndMs');
    if (!inp) return;
    inp.value = String((Math.max(0, parseInt(inp.value || '0', 10) || 0)) + ms);
    terapkanPotongManualMilidetikUI(true);
  })
);
document.getElementById('btnResetTrimMs')?.addEventListener('click', () => {
  if (document.getElementById('inputTrimStartMs')) document.getElementById('inputTrimStartMs').value = '0';
  if (document.getElementById('inputTrimEndMs')) document.getElementById('inputTrimEndMs').value = '0';
  terapkanPotongManualMilidetikUI(true);
});

// Potong jeda ulang pada audio mentah dengan Kepekaan diam / Jeda dibiarkan yang baru
document.getElementById('btnPotongJeda')?.addEventListener('click', () => {
  if (!state.rawSamples) return setLog('⚠️ Buat suara VO dulu!');
  const th = parseFloat(String(document.getElementById('inputThresholdDb')?.value || '-38').replace(',', '.'));
  const ms = parseFloat(String(document.getElementById('inputMinSilence')?.value || '0.30').replace(',', '.'));
  const hasil = potongJedaFloat32(state.rawSamples, state.baseSilenceTrimmedSr || 24000, th, ms);
  state.baseSilenceTrimmedSamples = hasil.samples;
  terapkanPotongManualMilidetikUI(false);
  setLog('✓ Jeda hening diterapkan ulang pada audio mentah (' + state.trimmedAudioDuration.toFixed(2) + ' dtk).');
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


// BUAT SUARA VO INSTAN (MURNI gemini-3.8-flash-tts + MULTI-API KEY ROTATION)
document.getElementById('btnBuatSuaraLangsung').addEventListener('click', async () => {
  const naskah = document.getElementById('inputNaskah').value.trim();
  if (!naskah) return setLog('⚠️ Naskah masih kosong!');

  const keys = ambilDaftarApiKeyValid();
  if (keys.length === 0) return setLog('⚠️ Masukkan Gemini API Key terlebih dahulu!');

  const customVoice = document.getElementById('inputCustomVoice')?.value.trim();
  const selectedVoice = customVoice || document.getElementById('selectVoiceName')?.value || 'Fola';
  const btn = document.getElementById('btnBuatSuaraLangsung');

  btn.disabled = true;

  try {
    const barisKalimat = naskah
      .replace(/<[^>]+>/g, '')
      .replace(/\*/g, '')
      .split(/\n+/)
      .map((s) => s.trim())
      .filter((s) => s.split(/\s+/).length >= 3);
    state.barisNaskahAsli = barisKalimat.slice();

    const CHUNK_SIZE = 12;
    const batchDefs = [];
    for (let i = 0; i < barisKalimat.length; i += CHUNK_SIZE) {
      batchDefs.push({
        startSentenceIdx: i,
        endSentenceIdx: Math.min(barisKalimat.length - 1, i + CHUNK_SIZE - 1),
        sentences: barisKalimat.slice(i, i + CHUNK_SIZE),
        text: barisKalimat
          .slice(i, i + CHUNK_SIZE)
          .map((s) => (/[.!?]$/.test(s) ? s : s + '.'))
          .join(' ')
      });
    }

    const rawDb = String(document.getElementById('inputThresholdDb')?.value || '-38').replace(
      ',',
      '.'
    );
    const rawSilence = String(document.getElementById('inputMinSilence')?.value || '0.30').replace(
      ',',
      '.'
    );
    const thresholdDb = parseFloat(rawDb) || -38;
    const minSilenceSec = parseFloat(rawSilence) || 0.30;
    const sampleRate = 24000;

    const rawPcmChunks = [];
    const trimmedPcmChunks = [];
    const batchAnchors = [];
    const allPauseValleys = [];

    const interBatchSilence = new Float32Array(Math.floor(sampleRate * 0.18));
    let runningTrimmedSec = 0;
    let runningRawSec = 0;

    for (let c = 0; c < batchDefs.length; c++) {
      const bDef = batchDefs[c];
      btn.textContent =
        batchDefs.length > 1
          ? `⏳ Memproses Suara Batch ${c + 1}/${batchDefs.length} (${selectedVoice})...`
          : `⏳ Memproses Suara (${selectedVoice})...`;
      setLog(`Membuat suara narasi via Gemini 3.8 Flash TTS (Voice: ${selectedVoice})...`);

      let cleanFloat32 = null;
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
              contents: [{ parts: [{ text: susunTeksTts(bDef.text) }] }],
              generationConfig: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: { prebuiltVoiceConfig: { voiceName: selectedVoice } }
                }
              }
            })
          });

          const data = await res.json();
          if (res.ok) {
            const b64 = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (b64) {
              cleanFloat32 = base64PcmToCleanFloat32(b64, sampleRate);
              break;
            } else {
              lastError = 'Respons API tidak berisi data audio.';
            }
          } else {
            lastError = data?.error?.message || `HTTP ${res.status}`;
            const isQuotaErr =
              res.status === 429 || /quota|rate|limit|exhausted/i.test(lastError);

            if (isQuotaErr && keys.length > 1) {
              state.activeApiKeyIndex = (state.activeApiKeyIndex + 1) % keys.length;
              updateApiBadge();
              setLog(
                `🔄 Kuota TTS Key sebelumnya penuh, otomatis beralih ke API Key #${state.activeApiKeyIndex + 1}...`
              );
              await new Promise((r) => setTimeout(r, 400));
              continue;
            }

            if (res.status === 503 || res.status === 429 || res.status >= 500) {
              const jeda = (attempt + 1) * 2000;
              setLog(`⚠️ Server TTS sibuk (${res.status}), mencoba ulang... (${jeda / 1000}s)`);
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

      if (!cleanFloat32) throw new Error(`Gemini 3.8 Flash TTS gagal: ${lastError}`);

      rawPcmChunks.push(cleanFloat32);
      runningRawSec += cleanFloat32.length / sampleRate;

      const trimmedBatch = potongJedaFloat32(cleanFloat32, sampleRate, thresholdDb, minSilenceSec);
      const batchStartSec = runningTrimmedSec;
      const batchEndSec = batchStartSec + trimmedBatch.duration;

      trimmedBatch.pauseValleys.forEach((pv) => {
        allPauseValleys.push({ time: batchStartSec + pv.time, duration: pv.duration });
      });

      batchAnchors.push({
        startSentenceIdx: bDef.startSentenceIdx,
        endSentenceIdx: bDef.endSentenceIdx,
        startSec: batchStartSec,
        endSec: batchEndSec
      });

      trimmedPcmChunks.push(trimmedBatch.samples);
      runningTrimmedSec = batchEndSec;

      if (c < batchDefs.length - 1) {
        rawPcmChunks.push(interBatchSilence);
        trimmedPcmChunks.push(interBatchSilence);
        const gapDur = interBatchSilence.length / sampleRate;
        allPauseValleys.push({ time: runningTrimmedSec + gapDur / 2, duration: gapDur });
        runningTrimmedSec += gapDur;
        runningRawSec += gapDur;
      }
    }

    const mergeArrays = (arrList) => {
      const total = arrList.reduce((acc, a) => acc + a.length, 0);
      const out = new Float32Array(total);
      let off = 0;
      for (const a of arrList) {
        out.set(a, off);
        off += a.length;
      }
      return out;
    };

    const masterRawSamples = mergeArrays(rawPcmChunks);
    const masterTrimmedSamples = mergeArrays(trimmedPcmChunks);

    tampilkanHasilAudio(masterRawSamples, masterTrimmedSamples, sampleRate, selectedVoice, runningRawSec);
    kalibrasiDariHasil(masterTrimmedSamples.length / sampleRate, barisKalimat);
    setLog(`✓ Suara (${selectedVoice}) selesai! Dengar di player, lalu unduh WAV + naskah.`);
  } catch (err) {
    setLog('⚠️ ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = '⚡ Buat Suara VO Instan';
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
