window.KebunQu = window.KebunQu || {};

KebunQu.SURAHS = [
  { number: 78, name: "An-Naba'", arabic: "النبإ", meaning: "Berita Besar", ayahs: 40, plant: "Pohon Kurma", difficulty: "hard" },
  { number: 79, name: "An-Nazi'at", arabic: "النازعات", meaning: "Malaikat Pencabut", ayahs: 46, plant: "Pohon Zaitun", difficulty: "hard" },
  { number: 80, name: "'Abasa", arabic: "عبس", meaning: "Ia Bermuka Masam", ayahs: 42, plant: "Pohon Tin", difficulty: "hard" },
  { number: 81, name: "At-Takwir", arabic: "التكوير", meaning: "Menggulung", ayahs: 29, plant: "Pohon Delima", difficulty: "hard" },
  { number: 82, name: "Al-Infitar", arabic: "الإنفطار", meaning: "Langit Pecah", ayahs: 19, plant: "Bunga Matahari", difficulty: "medium" },
  { number: 83, name: "Al-Mutaffifin", arabic: "المطففين", meaning: "Orang-Orang Curang", ayahs: 36, plant: "Pohon Anggur", difficulty: "hard" },
  { number: 84, name: "Al-Insyiqaq", arabic: "الإنشقاق", meaning: "Langit Terbelah", ayahs: 25, plant: "Pohon Bidara", difficulty: "hard" },
  { number: 85, name: "Al-Buruj", arabic: "البروج", meaning: "Gugusan Bintang", ayahs: 22, plant: "Bunga Melati", difficulty: "medium" },
  { number: 86, name: "At-Tariq", arabic: "الطارق", meaning: "Yang Datang Malam Hari", ayahs: 17, plant: "Bunga Bintang", difficulty: "medium" },
  { number: 87, name: "Al-A'la", arabic: "الأعلى", meaning: "Yang Paling Tinggi", ayahs: 19, plant: "Pohon Pisang", difficulty: "medium" },
  { number: 88, name: "Al-Ghasyiyah", arabic: "الغاشية", meaning: "Hari yang Menyelimuti", ayahs: 26, plant: "Pohon Kelapa", difficulty: "hard" },
  { number: 89, name: "Al-Fajr", arabic: "الفجر", meaning: "Fajar", ayahs: 30, plant: "Bunga Teratai", difficulty: "hard" },
  { number: 90, name: "Al-Balad", arabic: "البلد", meaning: "Negeri", ayahs: 20, plant: "Pohon Mangga", difficulty: "medium" },
  { number: 91, name: "Asy-Syams", arabic: "الشمس", meaning: "Matahari", ayahs: 15, plant: "Bunga Mentari", difficulty: "medium" },
  { number: 92, name: "Al-Lail", arabic: "الليل", meaning: "Malam", ayahs: 21, plant: "Bunga Wijayakusuma", difficulty: "medium" },
  { number: 93, name: "Ad-Duha", arabic: "الضحى", meaning: "Waktu Duha", ayahs: 11, plant: "Bunga Mawar", difficulty: "medium" },
  { number: 94, name: "Al-Insyirah", arabic: "الشرح", meaning: "Melapangkan", ayahs: 8, plant: "Bunga Tulip", difficulty: "easy" },
  { number: 95, name: "At-Tin", arabic: "التين", meaning: "Buah Tin", ayahs: 8, plant: "Buah Tin Manis", difficulty: "easy" },
  { number: 96, name: "Al-'Alaq", arabic: "العلق", meaning: "Segumpal Darah", ayahs: 19, plant: "Pohon Ilmu", difficulty: "medium" },
  { number: 97, name: "Al-Qadr", arabic: "القدر", meaning: "Kemuliaan", ayahs: 5, plant: "Bunga Seribu Bulan", difficulty: "easy" },
  { number: 98, name: "Al-Bayyinah", arabic: "البينة", meaning: "Bukti Nyata", ayahs: 8, plant: "Pohon Apel", difficulty: "easy" },
  { number: 99, name: "Az-Zalzalah", arabic: "الزلزلة", meaning: "Kegoncangan", ayahs: 8, plant: "Bunga Daisy", difficulty: "easy" },
  { number: 100, name: "Al-'Adiyat", arabic: "العاديات", meaning: "Kuda Perang", ayahs: 11, plant: "Bunga Sepatu", difficulty: "medium" },
  { number: 101, name: "Al-Qari'ah", arabic: "القارعة", meaning: "Hari Kiamat", ayahs: 11, plant: "Bunga Anggrek", difficulty: "medium" },
  { number: 102, name: "At-Takasur", arabic: "التكاثر", meaning: "Bermegah-Megahan", ayahs: 8, plant: "Pohon Jeruk", difficulty: "easy" },
  { number: 103, name: "Al-'Asr", arabic: "العصر", meaning: "Masa / Waktu", ayahs: 3, plant: "Bunga Lavender", difficulty: "easy" },
  { number: 104, name: "Al-Humazah", arabic: "الهمزة", meaning: "Pengumpat", ayahs: 9, plant: "Bunga Kamboja", difficulty: "easy" },
  { number: 105, name: "Al-Fil", arabic: "الفيل", meaning: "Gajah", ayahs: 5, plant: "Pohon Beringin", difficulty: "easy" },
  { number: 106, name: "Quraisy", arabic: "قريش", meaning: "Suku Quraisy", ayahs: 4, plant: "Bunga Yasmin", difficulty: "easy" },
  { number: 107, name: "Al-Ma'un", arabic: "الماعون", meaning: "Barang Berguna", ayahs: 7, plant: "Pohon Jambu", difficulty: "easy" },
  { number: 108, name: "Al-Kausar", arabic: "الكوثر", meaning: "Nikmat Berlimpah", ayahs: 3, plant: "Bunga Telaga", difficulty: "easy" },
  { number: 109, name: "Al-Kafirun", arabic: "الكافرون", meaning: "Orang-Orang Kafir", ayahs: 6, plant: "Bunga Kenanga", difficulty: "easy" },
  { number: 110, name: "An-Nasr", arabic: "النصر", meaning: "Pertolongan", ayahs: 3, plant: "Bunga Kemenangan", difficulty: "easy" },
  { number: 111, name: "Al-Lahab", arabic: "المسد", meaning: "Gejolak Api", ayahs: 5, plant: "Bunga Kaktus", difficulty: "easy" },
  { number: 112, name: "Al-Ikhlas", arabic: "الإخلاص", meaning: "Ikhlas", ayahs: 4, plant: "Bunga Cahaya", difficulty: "easy" },
  { number: 113, name: "Al-Falaq", arabic: "الفلق", meaning: "Waktu Subuh", ayahs: 5, plant: "Bunga Embun Pagi", difficulty: "easy" },
  { number: 114, name: "An-Nas", arabic: "الناس", meaning: "Manusia", ayahs: 6, plant: "Bunga Pelindung", difficulty: "easy" }
];

KebunQu.STORIES = [
  { id: 1, surah: "Al-Fil (105)", title: "Pasukan Gajah Abrahah", icon: "🐘", theme: "#3b82f6", summary: "Raja Abrahah membawa pasukan gajah besar untuk merobohkan Ka'bah, namun Allah mengirim burung Ababil membawa batu kerikil panas untuk melindungi rumah-Nya.", moral: "Allah selalu menjaga rumah-Nya dan menolong orang yang beriman." },
  { id: 2, surah: "Quraisy (106)", title: "Perjalanan Dagang Suku Quraisy", icon: "🐪", theme: "#f59e0b", summary: "Allah memberi keamanan kepada penduduk Mekah saat berdagang ke Yaman di musim dingin dan ke Syam di musim panas, serta mencukupi makanan mereka.", moral: "Jangan lupa bersyukur dan beribadah kepada Allah atas rasa aman dan rezeki." },
  { id: 3, surah: "Al-Ma'un (107)", title: "Menyayangi Anak Yatim", icon: "🤝", theme: "#10b981", summary: "Surah ini mengingatkan kita agar tidak menghardik anak yatim, gemar memberi makan orang miskin, dan tidak pelit meminjamkan barang berguna.", moral: "Anak saleh suka berbagi dan menolong teman yang membutuhkan." },
  { id: 4, surah: "Al-Kausar (108)", title: "Telaga Surga yang Indah", icon: "⛲", theme: "#06b6d4", summary: "Allah menghibur Nabi Muhammad SAW dengan menganugerahkan telaga Al-Kausar di surga yang airnya lebih putih dari susu dan lebih manis dari madu.", moral: "Rajinlah salat dan berkurban sebagai tanda syukur atas nikmat Allah." },
  { id: 5, surah: "Al-Kafirun (109)", title: "Teguh Memegang Iman", icon: "🕌", theme: "#8b5cf6", summary: "Kaum musyrik mengajak Nabi bergantian menyembah berhala. Allah menurunkan surah ini untuk menegaskan bahwa ibadah hanya untuk Allah semata.", moral: "Kita menghormati sesama, namun tetap teguh beribadah hanya kepada Allah." },
  { id: 6, surah: "An-Nasr (110)", title: "Kemenangan Kota Mekah", icon: "🏳️", theme: "#22c55e", summary: "Ketika kota Mekah dibebaskan tanpa pertumpahan darah, berbondong-bondong manusia masuk Islam. Nabi diperintahkan memperbanyak tasbih dan istighfar.", moral: "Saat meraih keberhasilan, jangan sombong melainkan ucapkan Alhamdulillah dan Astaghfirullah." },
  { id: 7, surah: "Al-Lahab (111)", title: "Akibat Sifat Dengki Abu Lahab", icon: "🔥", theme: "#ef4444", summary: "Paman Nabi, Abu Lahab, selalu menghalangi dakwah dengan keji. Harta dan kedudukannya tidak mampu menolongnya dari balasan Allah.", moral: "Harta yang banyak tidak berguna jika dipakai untuk memusuhi kebaikan." },
  { id: 8, surah: "Al-Ikhlas (112)", title: "Mengenal Allah Yang Maha Esa", icon: "✨", theme: "#eab308", summary: "Para sahabat bertanya tentang sifat Allah, lalu turun surah Al-Ikhlas yang menjelaskan bahwa Allah Maha Esa, tempat bergantung segala sesuatu.", moral: "Membaca Al-Ikhlas setara dengan sepertiga Al-Qur'an. Hanya kepada Allah kita berdoa." },
  { id: 9, surah: "Al-Falaq (113)", title: "Doa Perlindungan di Waktu Subuh", icon: "🌅", theme: "#f97316", summary: "Allah mengajarkan Nabi dan umat Islam untuk berlindung kepada Tuhan penguasa waktu subuh dari kejahatan malam dan orang yang iri hati.", moral: "Biasakan membaca Al-Falaq sebelum tidur dan setelah salat agar dilindungi Allah." },
  { id: 10, surah: "An-Nas (114)", title: "Benteng dari Bisikan Jahat", icon: "🛡️", theme: "#14b8a6", summary: "Surah penutup Al-Qur'an ini mengajarkan kita memohon perlindungan kepada Raja seluruh manusia dari bisikan setan yang bersembunyi di dada.", moral: "Jika merasa takut atau ragu, bacalah surah An-Nas agar hati kembali tenang." },
  { id: 11, surah: "Ad-Duha (93)", title: "Allah Tidak Pernah Meninggalkanmu", icon: "☀️", theme: "#f59e0b", summary: "Wahyu sempat terhenti beberapa hari sehingga Nabi bersedih. Allah menurunkan surah Ad-Duha untuk menghibur beliau dan mengingatkan masa kecilnya.", moral: "Saat bersedih, ingatlah bahwa Allah selalu menyayangi dan menjaga kita." },
  { id: 12, surah: "Al-Insyirah (94)", title: "Setelah Kesulitan Ada Kemudahan", icon: "🌈", theme: "#38bdf8", summary: "Allah melapangkan dada Nabi Muhammad SAW dan menegaskan dua kali bahwa bersama setiap kesulitan pasti ada kemudahan yang menyertainya.", moral: "Jangan mudah menyerah saat belajar atau menghafal, karena Allah akan memudahkan." },
  { id: 13, surah: "At-Tin (95)", title: "Manusia Ciptaan Terbaik", icon: "🌿", theme: "#84cc16", summary: "Allah bersumpah demi buah Tin, Zaitun, Bukit Sinai, dan Kota Mekah bahwa manusia diciptakan dalam bentuk yang paling sempurna.", moral: "Jaga kemuliaan diri kita dengan rajin beriman dan beramal saleh." },
  { id: 14, surah: "Al-'Alaq (96)", title: "Wahyu Pertama di Gua Hira", icon: "📜", theme: "#6366f1", summary: "Malaikat Jibril memeluk Nabi di Gua Hira dan menyampaikan wahyu pertama: 'Iqra' (Bacalah!). Inilah awal turunnya Al-Qur'an.", moral: "Gemar membaca dan menuntut ilmu adalah perintah pertama dalam Islam." },
  { id: 15, surah: "Al-Qadr (97)", title: "Malam Lailatul Qadar", icon: "🌠", theme: "#4f46e5", summary: "Di bulan Ramadan ada satu malam yang lebih baik dari seribu bulan. Malaikat Jibril turun membawa kedamaian hingga terbit fajar.", moral: "Perbanyak doa dan membaca Al-Qur'an di sepuluh malam terakhir Ramadan." },
  { id: 16, surah: "Asy-Syams (91)", title: "Unta Betina Nabi Saleh", icon: "🐫", theme: "#d97706", summary: "Kaum Tsamud mendustakan Nabi Saleh AS dan menyembelih unta mukjizat dari Allah, sehingga mereka mendapat azab yang membinasakan.", moral: "Sayangi hewan ciptaan Allah dan patuhi nasihat kebaikan." },
  { id: 17, surah: "Al-Lail (92)", title: "Dermawan Seperti Abu Bakar", icon: "💝", theme: "#ec4899", summary: "Surah ini membandingkan orang yang suka bersedekah dan bertakwa dengan orang yang kikir. Allah memudahkan jalan kebahagiaan bagi si dermawan.", moral: "Sedekah tidak membuat miskin, justru membuka pintu kemudahan dari Allah." },
  { id: 18, surah: "Al-Balad (90)", title: "Jalan Mendaki Kebaikan", icon: "⛰️", theme: "#78716c", summary: "Allah menjelaskan dua jalan bagi manusia. Jalan kebaikan memang mendaki, seperti memberi makan anak yatim dan saling menasihati dalam kasih sayang.", moral: "Jadilah anak yang penyayang dan sabar dalam berbuat baik." },
  { id: 19, surah: "Al-Fajr (89)", title: "Kisah Kaum 'Ad dan Fir'aun", icon: "🏛️", theme: "#a855f7", summary: "Kaum 'Ad yang bertubuh kuat dan Fir'aun yang berkuasa berbuat semena-mena di bumi, namun akhirnya hancur karena kesombongan mereka.", moral: "Kekuatan dan jabatan adalah titipan Allah, jangan dipakai untuk berbuat zalim." },
  { id: 20, surah: "Al-Buruj (85)", title: "Kisah Ashabul Ukhdud", icon: "🕯️", theme: "#f43f5e", summary: "Sekelompok orang beriman tetap mempertahankan keimanannya kepada Allah meski diuji oleh raja yang kejam. Allah menjanjikan surga yang mengalir sungai-sungai.", moral: "Keberanian membela kebenaran sangat dicintai oleh Allah." },
  { id: 21, surah: "'Abasa (80)", title: "Memuliakan Sahabat Tunanetra", icon: "👁️", theme: "#0ea5e9", summary: "Sahabat Abdullah bin Ummi Maktum yang buta datang bertanya tentang Islam. Allah menegur Nabi agar selalu mendahulukan orang yang tulus belajar.", moral: "Jangan membeda-bedakan teman; siapa pun yang ingin belajar harus disambut ramah." },
  { id: 22, surah: "Al-Mutaffifin (83)", title: "Jujur dalam Timbangan", icon: "⚖️", theme: "#10b981", summary: "Allah memperingatkan pedagang yang curang mengurangi takaran saat menjual, tetapi minta dilebihkan saat membeli.", moral: "Kejujuran membawa berkah dan catatan amal yang mulia di sisi Allah." },
  { id: 23, surah: "Az-Zalzalah (99)", title: "Sekecil Apa Pun Amal Dicatat", icon: "🔍", theme: "#14b8a6", summary: "Pada hari kiamat bumi menceritakan semua yang terjadi di atasnya. Kebaikan sekecil biji sawi pun akan diperlihatkan balasannya oleh Allah.", moral: "Jangan meremehkan kebaikan kecil seperti tersenyum atau menyingkirkan duri di jalan." },
  { id: 24, surah: "Al-'Asr (103)", title: "Menghargai Waktu", icon: "⏳", theme: "#f59e0b", summary: "Allah bersumpah demi waktu bahwa manusia berada dalam kerugian kecuali orang yang beriman, beramal saleh, dan saling menasihati dalam kesabaran.", moral: "Gunakan waktu bermain, belajar, dan mengaji dengan seimbang." },
  { id: 25, surah: "At-Takasur (102)", title: "Syukur Lebih Baik dari Bermegah", icon: "🎁", theme: "#8b5cf6", summary: "Banyak orang lalai mengingat Allah karena sibuk berlomba memperbanyak harta. Padahal kelak semua nikmat itu akan ditanya.", moral: "Nikmati mainan dan rezeki secukupnya dengan rasa syukur." },
  { id: 26, surah: "An-Naba' (78)", title: "Tanda Kekuasaan Allah di Alam", icon: "🌍", theme: "#22c55e", summary: "Allah menjadikan bumi sebagai hamparan, gunung sebagai pasak, malam untuk istirahat, siang untuk bekerja, serta hujan yang menumbuhkan kebun-kebun lebat.", moral: "Alam semesta yang indah adalah bukti kasih sayang Allah kepada kita." },
  { id: 27, surah: "Al-A'la (87)", title: "Bertasbih Menyucikan Nama Allah", icon: "🌸", theme: "#ec4899", summary: "Allah menciptakan segala sesuatu dengan seimbang dan menumbuhkan padang rumput yang hijau. Orang yang menyucikan diri dan mengingat Allah akan beruntung.", moral: "Ucapkan 'Subhanallah' setiap kali melihat keindahan ciptaan Allah." }
];

// Urutan tampil di Kebun & daftar Belajar: dari An-Nas (114) sampai An-Naba' (78)
KebunQu.SURAHS_DISPLAY = KebunQu.SURAHS.slice().reverse();

// Gambar tanaman per surah (unik) untuk permainan; membantu anak yang belum lancar membaca
KebunQu.PLANT_EMOJI = {
  78: "🌴", 79: "🍃", 80: "🌿", 81: "🍎", 82: "🌻", 83: "🍇", 84: "🌳", 85: "🌼", 86: "⭐", 87: "🍌",
  88: "🥥", 89: "💮", 90: "🥭", 91: "☀️", 92: "🌙", 93: "🌹", 94: "🌷", 95: "🍑", 96: "🎋", 97: "🌕",
  98: "🍏", 99: "🌸", 100: "🌺", 101: "💐", 102: "🍊", 103: "🌾", 104: "🏵️", 105: "🌲", 106: "🍀", 107: "🍐",
  108: "💧", 109: "🍁", 110: "🏆", 111: "🌵", 112: "✨", 113: "🌅", 114: "🛡️"
};
KebunQu.plantEmoji = function (surahNumber) {
  return KebunQu.PLANT_EMOJI[surahNumber] || "🌱";
};
