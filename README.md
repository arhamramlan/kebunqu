# Kebun Qur'an (KebunQu)

Aplikasi web pendamping hafalan Juz Amma untuk anak usia 4–7 tahun bersama Ayah & Bunda.
Aplikasi ini **membutuhkan koneksi internet** (teks, audio, Tailwind CDN, dan sinkronisasi dimuat online). Tidak ada mode offline/PWA.

## Struktur Folder

```text
kebunqu-app/
├── index.html          # Kerangka tampilan & modal
├── style.css           # Font Arab & animasi tanaman
├── util.js             # Escape HTML, toast, modal aksesibel
├── firebase-config.js  # Konfigurasi Firebase
├── data.js             # Data 37 surah & 27 kisah
├── storage.js          # Multi-profil, localStorage, sinkronisasi Firestore per profil
├── api.js              # AlQuran Cloud (teks Uthmani + audio Alafasy) & kontrol audio
├── garden.js           # Kebun SVG & pengingat murajaah ("Tanaman Haus")
├── hafalan.js          # Daftar surah, bacaan per ayat, setoran Ayah/Bunda
├── games.js            # 5 permainan edukasi
├── stories.js          # 27 kisah sebelum tidur
├── app.js              # Navigasi, profil, sinkronisasi, onboarding
├── firestore.rules     # Security Rules (salin ke Firebase Console)
└── README.md
```

## Setup Firebase (wajib, sekali saja)

1. **Authentication → Sign-in method → Anonymous → Enable.**
2. **Firestore Database → Rules**: tempel isi `firestore.rules`, lalu **Publish**.
3. (Disarankan) Di Google Cloud Console → Credentials, batasi API key ke domain situs Anda.
4. Dokumen lama berformat `kebunqu_families/{kode}` dengan field `profiles` (array) tidak dipakai lagi dan boleh dihapus dari Console.

## Sinkronisasi antar perangkat

- Di menu **Profil**, tekan **Buat Kode Keluarga Baru**. Kode acak (mis. `KBQ-7H2K-9XMA-4TQW-PD6E`) dibuat otomatis.
- Masukkan kode yang sama di perangkat lain lewat **Hubungkan**.
- Kode adalah satu-satunya kunci: siapa pun yang memilikinya bisa melihat dan mengubah data keluarga tersebut. Jangan dibagikan di tempat umum.
- Kode lama yang pendek (mis. `KELUARGA-AISYAH`) tidak lagi berlaku.

## Mode debug

Tambahkan `?debug=1` pada URL untuk menampilkan tombol memajukan waktu 4 hari (menguji "Tanaman Haus"). Tombol ini hanya mengubah tampilan, tidak mengubah atau menyimpan data.

## Menjalankan

Buka `index.html` lewat server statis (GitHub Pages / Netlify / Vercel / `npx serve`). Pastikan perangkat terhubung ke internet.
