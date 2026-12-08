# Product Requirements Document (PRD): Kebun Qur'an (KebunQu)

## 1. Ringkasan Produk (Product Overview)
**Kebun Qur'an (KebunQu)** adalah aplikasi web progresif (*Progressive Web App* / PWA) edukatif yang dirancang untuk membantu anak usia 4–7 tahun menghafal Juz Amma (37 surah, 564 ayat) bersama orang tua (Ayah/Bunda). Aplikasi ini menggabungkan metode setoran tradisional dengan gamifikasi berkebun yang ramah anak, cerita pengantar tidur, serta permainan interaktif tanpa tekanan (*stress-free*).

### Tujuan Utama
* Menyediakan media bantu hafalan Al-Qur'an yang interaktif, bebas iklan, dan ramah untuk anak usia dini.
* Membangun kebiasaan *murajaah* (mengulang hafalan) melalui mekanisme visual yang mudah dipahami anak (tanaman yang "haus").
* Memastikan aksesibilitas penuh lintas perangkat (HP, tablet, laptop) serta kemampuan berjalan 100% *offline*.

### Target Pengguna
* **Pengguna Utama (Anak):** Usia 4–7 tahun (pra-sekolah hingga SD awal). Membutuhkan antarmuka visual yang besar, penuh warna, navigasi berbasis ikon/suara, serta bebas dari teks instruksi yang rumit.
* **Pengguna Pendamping (Orang Tua):** Ayah atau Bunda yang bertugas menyimak hafalan, memberikan penilaian setoran, dan membacakan kisah sebelum tidur.

---

## 2. Fitur Utama & Spesifikasi Fungsional

### 2.1. Manajemen Multi-Profil (Kakak & Adik)
* **Deskripsi:** Satu aplikasi dapat menampung beberapa profil anak secara terpisah.
* **Spesifikasi:**
  * Pembuatan profil sederhana (Nama panggilan, pemilihan avatar karakter).
  * Setiap profil memiliki penyimpanan progres hafalan, status kebun, dan riwayat permainan yang terisolasi.
  * Tombol ganti profil yang mudah diakses di halaman utama.

### 2.2. Modul Hafalan & Audio Per Ayat
* **Deskripsi:** Pemutar audio murottal suara anak-anak untuk 37 surah (An-Naba' hingga An-Nas).
* **Spesifikasi:**
  * Tampilan teks Arab per ayat dengan harakat yang jelas dan ukuran font besar.
  * Audio per ayat yang dapat diputar satuan atau berurutan.
  * **Fitur Ulang (*Loop*):** Mengulang 1 ayat tertentu secara terus-menerus hingga anak hafal.
  * **Fitur Perlambat (*Slow Down*):** Tombol untuk memperlambat tempo bacaan (misal: `0.75x` atau `0.8x`) dengan tetap menjaga kejernihan (*pitch preservation*) suara anak.

### 2.3. Sistem Setoran ke Ayah & Bunda
* **Deskripsi:** Fitur pencatatan evaluasi hafalan yang dilakukan oleh orang tua.
* **Spesifikasi:**
  * Terintegrasi di halaman masing-masing surah pada setiap ayat.
  * Tiga status penilaian per ayat dengan kode warna intuitif:
    * 🟢 **Lancar:** Anak sudah hafal mandiri tanpa bantuan.
    * 🟡 **Dibantu:** Anak hafal namun masih butuh pancingan/koreksi.
    * ⚪ **Belum:** Ayat belum dihafal.
  * Kalkulasi otomatis persentase ketuntasan surah berdasarkan jumlah ayat berstatus "Lancar".

### 2.4. Gamifikasi "Kebun Hafalan" & Pengingat Murajaah
* **Deskripsi:** Visualisasi progres hafalan dalam bentuk kebun virtual.
* **Spesifikasi:**
  * **Pertumbuhan Tanaman:** Setiap surah yang mencapai 100% "Lancar" akan menumbuhkan satu jenis tanaman/bunga spesifik di kebun anak (total 37 tanaman untuk 37 surah).
  * **Mekanisme "Tanaman Haus" (Pengingat Murajaah):**
    * Sistem mencatat tanggal terakhir kali sebuah surah disetorkan/diulang (`last_reviewed_at`).
    * Jika selisih hari melewati batas waktu tertentu (misal: > 3 hari untuk hafalan baru, > 7 hari untuk hafalan lama), status tanaman berubah menjadi **"Haus"** (visual daun layu + ikon tetesan air).
    * Tanaman kembali segar setelah anak dan orang tua melakukan sesi *murajaah* pada surah tersebut.

### 2.5. 5 Permainan Edukasi (*Stress-Free Mini Games*)
* **Deskripsi:** Permainan interaktif untuk menguji ingatan hafalan dengan cara menyenangkan.
* **Spesifikasi:**
  * **Aturan Utama:** Tanpa batas waktu (*no timer*), tanpa sistem nyawa/kalah (*no game over*), dan memberikan umpan balik positif.
  * **3 Tingkat Kesulitan:** Mudah (surah-surah pendek di akhir Juz 30), Sedang (surah menengah), Sulit (surah panjang di awal Juz 30).
  * **Jenis Permainan:**
    1. *Sambung Ayat Audio:* Mendengarkan potongan ayat, lalu memilih audio kelanjutannya.
    2. *Tebak Nama Surah:* Mendengarkan 1 ayat acak dan menebak dari surah mana ayat tersebut berasal.
    3. *Susun Urutan Ayat:* Mengurutkan 3–4 potongan kartu ayat menjadi urutan yang benar.
    4. *Lengkapi Kata yang Hilang:* Memilih potongan kata/bunyi akhir yang tepat untuk melengkapi satu ayat.
    5. *Tebak Jumlah Ayat / Karakteristik Surah:* Kuis ringan seputar surah yang sudah dihafal.

### 2.6. 27 Kisah Surah Bergambar (Pengantar Tidur)
* **Deskripsi:** Konten bacaan asbabun nuzul atau hikmah di balik surah-surah pilihan dalam Juz Amma.
* **Spesifikasi:**
  * Disajikan dalam format *storybook* digital (ilustrasi di bagian atas, teks cerita singkat dengan bahasa ramah anak di bagian bawah).
  * Dilengkapi mode baca malam (*Warm/Dark Mode*) agar nyaman dibacakan orang tua sebelum tidur.

---

## 3. Persyaratan Non-Fungsional & Teknis (PWA)

* **Cross-Platform & Responsif:** Tampilan menyesuaikan otomatis untuk layar *smartphone* (portrait), tablet, dan laptop/desktop (landscape).
* **Installable (Add to Home Screen):** Dilengkapi file `manifest.json` dan ikon aplikasi resolusi tinggi agar bisa dipasang langsung ke layar utama tanpa melalui Play Store/App Store.
* **100% Offline-First:**
  * Menggunakan **Service Worker** untuk melakukan *caching* seluruh aset statis (HTML, CSS, JS, ilustrasi, dan 564 file audio MP3/OGG).
  * Tersedia menu "Unduh Aset Offline" dengan indikator progres bar saat aplikasi pertama kali dibuka agar orang tua tahu seluruh audio sudah tersimpan di perangkat.
* **Penyimpanan Lokal (Local-First Storage):** Menggunakan **IndexedDB** untuk menyimpan data profil, status setoran 564 ayat, dan stempel waktu *murajaah* secara permanen di perangkat pengguna tanpa memerlukan server/login akun.
* **Bebas Iklan & Aman untuk Anak:** Tidak ada skrip pelacak pihak ketiga, tidak ada iklan, dan tombol pengaturan/reset data dilindungi oleh *Parental Gate* (misal: soal matematika sederhana sebelum menghapus profil).

---

## 4. Rekomendasi Arsitektur & Struktur Repositori GitHub

Untuk memudahkan pengembangan dan kolaborasi di GitHub, berikut adalah rekomendasi *tech stack* dan struktur direktori proyek:

### Tech Stack yang Disarankan
* **Framework Frontend:** React (Vite) atau Next.js (Static Export) / Vue 3.
* **Styling:** Tailwind CSS (memudahkan desain responsif dan komponen ramah anak).
* **State & Storage:** Zustand + `idb` (wrapper ringan untuk IndexedDB).
* **PWA Plugin:** `vite-plugin-pwa` (otomatis menghasilkan Service Worker dan Manifest).
* **Audio Engine:** HTML5 `<audio>` API atau `Howler.js` (mendukung kontrol kecepatan pemutaran `playbackRate` dengan stabil).

### Struktur Direktori GitHub
```text
kebun-hafalan/
├── public/
│   ├── icons/                  # Ikon PWA (192x192, 512x512, maskable)
│   ├── audio/                  # Folder 564 file audio (format: 078_001.mp3)
│   ├── images/
│   │   ├── plants/             # Ilustrasi 37 tanaman (state: tumbuh, mekar, haus)
│   │   └── stories/            # Ilustrasi 27 kisah surah
│   └── manifest.json           # Konfigurasi PWA
├── src/
│   ├── components/
│   │   ├── common/             # Tombol besar, modal, ParentalGate
│   │   ├── garden/             # Komponen visual kebun & logika tanaman haus
│   │   ├── hafalan/            # AudioPlayer, AyatCard, SetoranSelector
│   │   └── games/              # 5 komponen mini-games
│   ├── data/
│   │   ├── juzAmma.json        # Metadata 37 surah & teks 564 ayat
│   │   └── stories.json        # Konten teks 27 kisah surah
│   ├── hooks/
│   │   ├── useAudioPlayer.js   # Logika loop & playbackRate (perlambat)
│   │   └── useMurajaah.js      # Logika perhitungan selisih hari tanaman haus
│   ├── store/
│   │   └── useProfileStore.js  # Manajemen state multi-profil & IndexedDB
│   ├── App.jsx
│   └── main.jsx
├── .gitignore
├── package.json
├── README.md
└── PRD.md                      # Dokumen ini
```

---

## 5. Rancangan Skema Data Lokal (JSON / IndexedDB)

Contoh struktur data penyimpanan progres untuk setiap profil anak di browser:

```json
{
  "profiles": [
    {
      "id": "profile_1",
      "name": "Kakak Aisyah",
      "avatar": "girl_hijab_1",
      "createdAt": "2026-12-08T07:00:00Z",
      "surahProgress": {
        "114": {
          "status": "completed",
          "plantType": "sunflower",
          "lastReviewedAt": "2026-12-01T18:30:00Z",
          "verses": {
            "1": "lancar",
            "2": "lancar",
            "3": "lancar",
            "4": "lancar",
            "5": "lancar",
            "6": "lancar"
          }
        },
        "113": {
          "status": "in_progress",
          "plantType": "tulip",
          "lastReviewedAt": "2026-12-07T19:00:00Z",
          "verses": {
            "1": "lancar",
            "2": "dibantu",
            "3": "belum",
            "4": "belum",
            "5": "belum"
          }
        }
      }
    }
  ]
}
```

---

## 6. Tahapan Pengembangan (Roadmap / Milestones GitHub)

* **Milestone 1: Setup & Core Hafalan (MVP)**
  * Inisialisasi repositori Vite + Tailwind + PWA.
  * Pembuatan struktur data JSON untuk 37 surah & 564 ayat.
  * Implementasi pemutar audio per ayat dengan fitur *loop* dan perlambat tempo.
  * Implementasi sistem penilaian setoran (Lancar, Dibantu, Belum) dan penyimpanan lokal.
* **Milestone 2: Multi-Profil & Gamifikasi Kebun**
  * Fitur tambah/ganti profil (Kakak & Adik).
  * Halaman utama Kebun Virtual yang merender tanaman berdasarkan surah yang tuntas.
  * Implementasi algoritma pengingat *murajaah* (status "Tanaman Haus").
* **Milestone 3: Konten Cerita & Mini Games**
  * Pembuatan halaman baca 27 kisah surah bergambar + mode malam.
  * Pengembangan 5 permainan edukasi dengan 3 tingkat kesulitan.
* **Milestone 4: Optimasi Offline & Packaging**
  * Konfigurasi Service Worker untuk *caching* audio secara bertahap agar ukuran aplikasi tetap ringan saat pertama kali diakses.
  * Pengujian instalasi PWA di Android, iOS (Safari), dan Desktop.