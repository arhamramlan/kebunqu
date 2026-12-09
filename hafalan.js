window.KebunQu = window.KebunQu || {};

KebunQu.Hafalan = {
  BASMALAH: "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ",
  selectedSurahNumber: null,
  searchQuery: "",
  listMode: "all", // all = Belajar, murajaah = Murajaah
  _req: 0, // token permintaan: respons lama yang terlambat diabaikan

  /** Batalkan pemuatan surah yang masih berjalan (dipanggil saat pindah tab). */
  cancelPending() {
    this._req++;
  },

  render(container, state) {
    if (this.selectedSurahNumber) {
      this.renderDetail(container, state);
    } else {
      this.renderList(container, state);
    }
  },

  /** Dipanggil saat data berubah dari perangkat lain: tidak mengganggu input pencarian / audio. */
  refresh(container, state) {
    if (this.selectedSurahNumber) {
      this.renderDetail(container, state);
    } else if (container.querySelector("#surah-list")) {
      this.updateList(container, state);
    } else {
      this.renderList(container, state);
    }
  },

  /* ---------- Daftar surah ---------- */

  renderList(container, state) {
    const esc = KebunQu.esc;
    KebunQu.API.stopAudio();
    this.cancelPending();

    const isMurajaah = this.listMode === "murajaah";
    const segBtn = (mode, label) => `<button data-mode="${mode}" class="seg-btn flex-1 px-4 py-2 rounded-xl text-sm font-bold transition ${this.listMode === mode ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}">${label}</button>`;

    container.innerHTML = `
      <div class="space-y-3">
        <div>
          <h2 class="font-extrabold text-3xl text-ink">${isMurajaah ? 'Murajaah' : 'Belajar'}</h2>
          <p class="text-sm text-slate-500">${isMurajaah ? 'Ulangi hafalanmu supaya tanaman tetap segar 💧' : 'Pilih surah untuk mendengarkan audio dan setor hafalan ke Ayah & Bunda.'}</p>
        </div>
        <div class="flex p-1 bg-slate-100 rounded-2xl">${segBtn("all", "🌱 Belajar")}${segBtn("murajaah", "💧 Murajaah")}</div>
        <input id="search-surah" type="text" value="${esc(this.searchQuery)}" aria-label="Cari surah" placeholder="Cari surah (mis. An-Nas)..." class="w-full bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500" />
      </div>
      <div id="surah-list" class="grid grid-cols-1 md:grid-cols-2 gap-3"></div>
    `;

    this.updateList(container, state);

    container.querySelectorAll(".seg-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        this.listMode = btn.dataset.mode;
        this.renderList(container, state);
      });
    });

    // Hanya isi daftar yang dirender ulang, sehingga kolom pencarian tidak kehilangan fokus.
    container.querySelector("#search-surah").addEventListener("input", (e) => {
      this.searchQuery = e.target.value;
      this.updateList(container, state);
    });
  },

  updateList(container, state) {
    const esc = KebunQu.esc;
    const listEl = container.querySelector("#surah-list");
    if (!listEl) return;
    const profile = KebunQu.Storage.getActiveProfile(state);
    const q = this.searchQuery.trim().toLowerCase();
    const isMurajaah = this.listMode === "murajaah";
    let filtered = KebunQu.SURAHS_DISPLAY.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.meaning.toLowerCase().includes(q) ||
      String(s.number).includes(q)
    );

    if (isMurajaah) {
      // Hanya surah yang sudah mulai dihafal; yang haus dan paling lama tak diulang di paling atas.
      filtered = filtered
        .map(s => ({ s, st: KebunQu.Garden.getSurahStats(profile, s), rec: profile.progress[s.number] }))
        .filter(x => x.st.lancar + x.st.dibantu > 0)
        .sort((a, b) =>
          (Number(b.st.isThirsty) - Number(a.st.isThirsty)) ||
          (((a.rec && a.rec.lastReviewed) || 0) - ((b.rec && b.rec.lastReviewed) || 0)))
        .map(x => x.s);
    }

    if (!filtered.length) {
      listEl.innerHTML = `<p class="col-span-full text-center text-sm text-slate-500 py-6">${isMurajaah && !q ? 'Belum ada surah untuk diulang. Mulai belajar dulu ya! 🌱' : 'Surah tidak ditemukan.'}</p>`;
      return;
    }

    listEl.innerHTML = filtered.map(surah => {
      const stats = KebunQu.Garden.getSurahStats(profile, surah);
      const pct = Math.round((stats.lancar / surah.ayahs) * 100);
      const rec = profile.progress[surah.number];
      const sub = isMurajaah
        ? `Terakhir diulang: ${KebunQu.relativeDays(rec && rec.lastReviewed)}`
        : `${surah.meaning} • ${surah.ayahs} Ayat`;
      return `
        <button data-surah="${surah.number}" class="surah-item bg-white hover:bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-sm transition text-left">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm shrink-0">
              ${surah.number}
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h4 class="font-bold text-slate-800">${esc(surah.name)}</h4>
                ${stats.isThirsty ? `<span class="text-xs bg-sky-100 text-sky-700 font-bold px-2 py-0.5 rounded-full">💧 Haus</span>` : ''}
                ${stats.isComplete && !stats.isThirsty ? `<span class="text-xs bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full">🌻 Mekar</span>` : ''}
              </div>
              <p class="text-xs text-slate-500">${esc(sub)}</p>
            </div>
          </div>
          <div class="text-right shrink-0">
            <p class="font-quran text-xl text-emerald-900">${esc(surah.arabic)}</p>
            <div class="w-24 bg-slate-100 h-2 rounded-full overflow-hidden mt-1">
              <div class="bg-emerald-500 h-full" style="width: ${pct}%"></div>
            </div>
          </div>
        </button>
      `;
    }).join("");

    listEl.querySelectorAll(".surah-item").forEach(btn => {
      btn.addEventListener("click", () => {
        this.selectedSurahNumber = parseInt(btn.dataset.surah, 10);
        this.renderDetail(container, state);
      });
    });
  },

  /* ---------- Detail surah ---------- */

  async renderDetail(container, state) {
    const esc = KebunQu.esc;
    const surahNumber = this.selectedSurahNumber;
    const surahMeta = KebunQu.SURAHS.find(s => s.number === surahNumber);
    if (!surahMeta) {
      this.selectedSurahNumber = null;
      this.renderList(container, state);
      return;
    }

    const token = ++this._req;

    // Data sudah ada di cache: tampilkan langsung tanpa layar "Memuat..." (posisi scroll terjaga).
    const cached = KebunQu.API.getCached(surahNumber);
    if (cached) {
      this.drawDetail(container, state, surahMeta, cached);
      return;
    }

    container.innerHTML = `
      <div class="bg-white rounded-3xl p-8 text-center border border-emerald-100 shadow-sm space-y-3">
        <div class="text-4xl animate-bounce">🌱</div>
        <p class="font-bold text-emerald-800">Memuat ayat & audio Surah ${esc(surahMeta.name)}...</p>
        <p class="text-xs text-slate-500">Mengambil teks Uthmani & suara Syekh Alafasy secara online</p>
      </div>
    `;

    try {
      const apiData = await KebunQu.API.fetchSurah(surahNumber);
      if (token !== this._req) return; // pengguna sudah pindah surah / tab
      this.drawDetail(container, state, surahMeta, apiData);
    } catch (err) {
      if (token !== this._req) return;
      container.innerHTML = `
        <div class="bg-rose-50 border border-rose-200 rounded-3xl p-6 text-center space-y-3">
          <p class="text-2xl">📡</p>
          <h3 class="font-bold text-rose-900">Surah Belum Bisa Dimuat</h3>
          <p class="text-sm text-rose-700">${esc(err.message)}</p>
          <div class="flex flex-wrap justify-center gap-2">
            <button id="btn-retry-surah" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-sm">🔄 Coba Lagi</button>
            <button id="btn-back-list" class="bg-white border border-emerald-200 text-emerald-700 font-bold px-4 py-2 rounded-xl text-sm">← Daftar Surah</button>
          </div>
        </div>
      `;
      container.querySelector("#btn-retry-surah").addEventListener("click", () => {
        this.renderDetail(container, state);
      });
      container.querySelector("#btn-back-list").addEventListener("click", () => {
        this.selectedSurahNumber = null;
        this.renderList(container, state);
      });
    }
  },

  drawDetail(container, state, surahMeta, apiData) {
    const esc = KebunQu.esc;
    const getProfile = () => KebunQu.Storage.getActiveProfile(state);

    const onAudioState = (key) => {
      renderAyahs();
      if (key && KebunQu.API.queue) {
        const card = container.querySelector(`[data-card="${key}"]`);
        if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };

    const renderAyahs = () => {
      // Abaikan callback audio lama bila layar sudah berpindah.
      if (this.selectedSurahNumber !== surahMeta.number || container.classList.contains("hidden")) return;
      const profile = getProfile(); // selalu ambil ulang: state bisa diganti oleh sinkronisasi
      if (!profile) return;

      const record = profile.progress[surahMeta.number] || { ayahs: {} };
      const stats = KebunQu.Garden.getSurahStats(profile, surahMeta);
      const queueActive = Boolean(KebunQu.API.queue);

      const ayahsHtml = apiData.ayahs.map(ayah => {
        const numInSurah = ayah.numberInSurah;
        const status = record.ayahs[numInSurah] || "belum";
        const audioKey = `${surahMeta.number}:${numInSurah}`;
        const isPlaying = KebunQu.API.playingKey === audioKey;

        return `
          <div data-card="${audioKey}" class="bg-white border ${status === 'lancar' ? 'border-emerald-300 bg-emerald-50/20' : status === 'dibantu' ? 'border-amber-300 bg-amber-50/20' : 'border-slate-200'} ${isPlaying ? 'ring-2 ring-amber-300' : ''} rounded-2xl p-4 sm:p-5 space-y-4 shadow-sm">
            <div class="flex items-center justify-between gap-2">
              <span class="bg-emerald-100 text-emerald-800 font-bold text-xs px-3 py-1 rounded-full">Ayat ${numInSurah}</span>
              <button data-audio="${esc(ayah.audio)}" data-key="${audioKey}" class="btn-play-ayah flex items-center gap-1.5 ${isPlaying ? 'bg-amber-500 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white'} text-xs font-bold px-3.5 py-1.5 rounded-full transition shadow-sm">
                <span>${isPlaying ? '⏹️ Berhenti' : '🔊 Dengarkan'}</span>
              </button>
            </div>

            <p class="font-quran text-2xl sm:text-3xl text-right text-slate-900 leading-loose py-1">
              ${esc(ayah.text)}
            </p>

            <!-- Setoran Ayah & Bunda -->
            <div class="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <span class="text-xs font-bold text-slate-500">Setoran Ayah & Bunda:</span>
              <div class="flex gap-1.5">
                <button data-ayah="${numInSurah}" data-status="lancar" class="btn-status px-3 py-1 rounded-xl text-xs font-bold transition ${status === 'lancar' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-100 text-slate-600 hover:bg-emerald-100'}">
                  ✅ Lancar
                </button>
                <button data-ayah="${numInSurah}" data-status="dibantu" class="btn-status px-3 py-1 rounded-xl text-xs font-bold transition ${status === 'dibantu' ? 'bg-amber-500 text-white shadow' : 'bg-slate-100 text-slate-600 hover:bg-amber-100'}">
                  🤝 Dibantu
                </button>
                <button data-ayah="${numInSurah}" data-status="belum" class="btn-status px-3 py-1 rounded-xl text-xs font-bold transition ${status === 'belum' ? 'bg-slate-600 text-white shadow' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">
                  ⏳ Belum
                </button>
              </div>
            </div>
          </div>
        `;
      }).join("");

      container.innerHTML = `
        <!-- Top Bar Surah -->
        <div class="bg-white border border-emerald-100 rounded-3xl p-4 sm:p-5 shadow-sm space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <button id="btn-back-surah" class="text-sm font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1">
              ← Daftar Surah
            </button>
            <div class="flex flex-wrap items-center gap-2">
              <button id="btn-toggle-loop" class="text-xs font-bold px-3 py-1.5 rounded-xl border transition ${KebunQu.API.isLooping ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-amber-50 text-slate-700 border-amber-200'}">
                🔁 Ulang Ayat: ${KebunQu.API.isLooping ? 'ON' : 'OFF'}
              </button>
              <button id="btn-toggle-slow" class="text-xs font-bold px-3 py-1.5 rounded-xl border transition ${KebunQu.API.isSlow ? 'bg-sky-600 text-white border-sky-600' : 'bg-amber-50 text-slate-700 border-amber-200'}">
                🐢 Perlambat (0.75x): ${KebunQu.API.isSlow ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div>
              <h2 class="font-display font-bold text-2xl text-emerald-900">${surahMeta.number}. ${esc(surahMeta.name)} <span class="font-quran text-2xl text-emerald-700">(${esc(surahMeta.arabic)})</span></h2>
              <p class="text-xs text-slate-500">${esc(surahMeta.meaning)} • Lancar: <strong>${stats.lancar}/${surahMeta.ayahs} ayat</strong></p>
            </div>
            <div class="flex flex-wrap gap-2">
              <button id="btn-play-all" class="${queueActive ? 'bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-700'} text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-2xl shadow-sm transition">
                ${queueActive ? '⏹️ Berhenti' : '▶️ Putar Semua Ayat'}
              </button>
              <button id="btn-siram-murajaah" class="bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-2xl shadow-sm transition">
                💧 Selesai Murajaah (Siram Tanaman)
              </button>
            </div>
          </div>
        </div>

        <p class="font-quran text-2xl sm:text-3xl text-center text-emerald-900 py-1">${this.BASMALAH}</p>

        <div class="space-y-3">
          ${ayahsHtml}
        </div>
      `;

      container.querySelector("#btn-back-surah").addEventListener("click", () => {
        KebunQu.API.stopAudio();
        this.selectedSurahNumber = null;
        this.renderList(container, state);
      });

      container.querySelector("#btn-toggle-loop").addEventListener("click", () => {
        KebunQu.API.toggleLoop();
        renderAyahs();
      });

      container.querySelector("#btn-toggle-slow").addEventListener("click", () => {
        KebunQu.API.toggleSlow();
        renderAyahs();
      });

      container.querySelector("#btn-play-all").addEventListener("click", () => {
        KebunQu.API.playQueue(
          apiData.ayahs.map(a => ({ url: a.audio, key: `${surahMeta.number}:${a.numberInSurah}` })),
          onAudioState
        );
      });

      container.querySelector("#btn-siram-murajaah").addEventListener("click", () => {
        const current = getProfile();
        if (!current) return;
        KebunQu.Storage.markReviewed(state, current, surahMeta.number);
        KebunQu.toast(`💧 Alhamdulillah! Tanaman Surah ${surahMeta.name} milik ${current.name} sudah disiram dan segar kembali 🌱`, "success");
        renderAyahs();
      });

      container.querySelectorAll(".btn-play-ayah").forEach(btn => {
        btn.addEventListener("click", () => {
          KebunQu.API.playAyah(btn.dataset.audio, btn.dataset.key, onAudioState);
        });
      });

      container.querySelectorAll(".btn-status").forEach(btn => {
        btn.addEventListener("click", () => {
          const current = getProfile();
          if (!current) return;
          const ayahNum = parseInt(btn.dataset.ayah, 10);
          KebunQu.Storage.setAyahStatus(state, current, surahMeta.number, ayahNum, btn.dataset.status);
          renderAyahs();
        });
      });
    };

    renderAyahs();
  }
};
