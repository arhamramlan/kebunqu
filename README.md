# Kebun Qur'an (KebunQu)
PWA hafalan Juz Amma untuk anak 4–7 tahun. HTML/CSS/JS murni, tanpa build step.

## Jalankan / deploy
- Lokal: `python3 -m http.server` lalu buka `http://localhost:8000`
- GitHub Pages: push repo ini, Settings → Pages → Deploy from branch (`main`, root).

## Audio (564 file, format `audio/078_001.mp3`)
Aplikasi mencoba `audio/` lebih dulu, lalu cadangan online (everyayah.com, Alafasy). Untuk offline penuh, unduh audio:
```bash
c=(40 46 42 29 19 36 25 22 17 19 26 30 20 15 21 11 8 8 19 5 8 8 11 11 8 3 9 5 4 7 3 6 3 5 4 5 6); n=78
for k in "${c[@]}"; do for i in $(seq 1 $k); do f=$(printf %03d $n)_$(printf %03d $i).mp3
curl -sfo audio/$f https://everyayah.com/data/Alafasy_128kbps/$(printf %03d $n)$(printf %03d $i).mp3; done; n=$((n+1)); done
```
Ganti dengan murottal suara anak berlisensi jika ada. Periksa hak cipta sebelum mendistribusikan audio.

## Teks Arab
Diambil sekali dari api.alquran.cloud (Uthmani), lalu disimpan di IndexedDB. Menu Atur → "Unduh Aset Offline" menyimpan semua surah.

## Belum ada
- 24 kisah surah lagi (tambah di `data.js` → `STORIES`), ilustrasi gambar (kini emoji)
- Ikon PNG 192/512 (iOS membutuhkannya), perlu diuji di Safari
