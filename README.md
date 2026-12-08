# Kebun Qur'an (KebunQu)

Aplikasi web pendamping hafalan Juz Amma untuk anak usia 4–7 tahun bersama Ayah & Bunda.

## Struktur Folder Proyek

```text
kebunqu-app/
├── index.html        # Kerangka utama tampilan & modal aplikasi
├── css/
│   └── style.css     # Gaya kustom font Arab & animasi tanaman kebun
├── js/
│   ├── data.js       # Data master 37 surah Juz Amma & 27 kisah sebelum tidur
│   ├── storage.js    # Manajemen multi-profil anak & penyimpanan localStorage
│   ├── api.js        # Integrasi online API AlQuran Cloud & kontrol audio (Loop & 0.75x)
│   ├── garden.js     # Visualisasi kebun SVG & logika pengingat murajaah ("Tanaman Haus")
│   ├── hafalan.js    # Halaman daftar surah, bacaan per ayat, & setoran Ayah/Bunda
│   ├── games.js      # 5 permainan edukasi dengan 3 tingkat kesulitan
│   ├── stories.js    # Tampilan mode baca 27 kisah surah sebelum tidur
│   └── app.js        # Pengendali navigasi tab & inisialisasi aplikasi
└── README.md         # Dokumentasi struktur proyek
```

## Cara Menjalankan
1. Ekstrak seluruh isi folder ini.
2. Buka file `index.html` langsung di browser (Chrome, Edge, Safari, atau Firefox) atau unggah ke GitHub Pages / Vercel / Netlify.
3. Pastikan perangkat terhubung ke internet untuk memuat teks Arab dan audio bacaan dari `api.alquran.cloud`.
