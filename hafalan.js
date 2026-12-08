window.KebunQu = window.KebunQu || {};

KebunQu.Hafalan = {
  selectedSurahNumber: null,
  searchQuery: "",

  render(container, state, onSaveState) {
    if (this.selectedSurahNumber) {
      this.renderDetail(container, state, onSaveState);
    } else {
      this.renderList(container, state, onSaveState);
    }
  },

  renderList(container, state, onSaveState) {
    KebunQu.API.stopAudio();
    const profile = KebunQu.Storage.getActiveProfile(state);
    const filtered = KebunQu.SURAHS.filter(s =>
      s.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
      s.meaning.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
      String(s.number).includes(this.searchQuery)
    );

    const listHtml = filtered.map(surah => {
      const stats = KebunQu.Garden.getSurahStats(profile, surah);
      const pct = Math.round((stats.lancar / surah.ayahs) * 100);
      return `
        <button data-surah="${surah.number}" class="surah-item bg-white hover:bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-sm transition text-left">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm shrink-0">
              ${surah.number}
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h4 class="font-bold text-slate-800">${surah.name}</h4>
                ${stats.isThirsty ? `<span class="text-xs bg-sky-100 text-sky-700 font-bold px-2 py-0.5 rounded-full">💧 Haus</span>` : ''}
                ${stats.isComplete && !stats.isThirsty ? `<span class="text-xs bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full">🌻 Mekar</span>` : ''}
              </div>
              <p class="text-xs text-slate-500">${surah.meaning} • ${surah.ayahs} Ayat</p>
            </div>
          </div>
          <div class="text-right shrink-0">
            <p class="font-quran text-xl text-emerald-900">${surah.arabic}</p>
            <div class="w-24 bg-slate-100 h-2 rounded-full overflow-hidden mt-1">
              <div class="bg-emerald-500 h-full" style="width: ${pct}%"></div>
            </div>
          </div>
        </button>
      `;
    }).join("");

    container.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 class="font-display font-bold text-2xl text-emerald-900">Daftar 37 Surah Juz Amma</h2>
          <p class="text-xs sm:text-sm text-slate-600">Pilih surah untuk mendengarkan audio dan setor hafalan ke Ayah & Bunda.</p>
        </div>
        <input id="search-surah" type="text" value="${this.searchQuery}" placeholder="Cari surah (mis. An-Nas)..." class="bg-white border border-emerald-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-emerald-500 sm:w-64" />
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        ${listHtml}
      </div>
    `;

    const searchInput = container.querySelector("#search-surah");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value;
        this.renderList(container, state, onSaveState);
      });
    }

    container.querySelectorAll(".surah-item").forEach(btn => {
      btn.addEventListener("click", () => {
        this.selectedSurahNumber = parseInt(btn.dataset.surah, 10);
        this.renderDetail(container, state, onSaveState);
      });
    });
  },

  async renderDetail(container, state, onSaveState) {
    const surahMeta = KebunQu.SURAHS.find(s => s.number === this.selectedSurahNumber);
    const profile = KebunQu.Storage.getActiveProfile(state);

    container.innerHTML = `
      <div class="bg-white rounded-3xl p-8 text-center border border-emerald-100 shadow-sm space-y-3">
        <div class="text-4xl animate-bounce">🌱</div>
        <p class="font-bold text-emerald-800">Memuat ayat & audio Surah ${surahMeta.name}...</p>
        <p class="text-xs text-slate-500">Mengambil teks Uthmani & suara Syekh Alafasy secara online</p>
      </div>
    `;

    try {
      const apiData = await KebunQu.API.fetchSurah(surahMeta.number);
      if (!profile.progress[surahMeta.number]) {
        profile.progress[surahMeta.number] = { ayahs: {}, lastReviewed: Date.now() };
      }
      const record = profile.progress[surahMeta.number];

      const renderAyahs = () => {
        const stats = KebunQu.Garden.getSurahStats(profile, surahMeta);
        const ayahsHtml = apiData.ayahs.map(ayah => {
          const numInSurah = ayah.numberInSurah;
          const status = record.ayahs[numInSurah] || "belum";
          const audioKey = `${surahMeta.number}:${numInSurah}`;
          const isPlaying = KebunQu.API.playingKey === audioKey;

          return `
            <div class="bg-white border ${status === 'lancar' ? 'border-emerald-300 bg-emerald-50/20' : status === 'dibantu' ? 'border-amber-300 bg-amber-50/20' : 'border-slate-200'} rounded-2xl p-4 sm:p-5 space-y-4 shadow-sm">
              <div class="flex items-center justify-between gap-2">
                <span class="bg-emerald-100 text-emerald-800 font-bold text-xs px-3 py-1 rounded-full">Ayat ${numInSurah}</span>
                <button data-audio="${ayah.audio}" data-key="${audioKey}" class="btn-play-ayah flex items-center gap-1.5 ${isPlaying ? 'bg-amber-500 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white'} text-xs font-bold px-3.5 py-1.5 rounded-full transition shadow-sm">
                  <span>${isPlaying ? '⏹️ Berhenti' : '🔊 Dengarkan'}</span>
                </button>
              </div>

              <p class="font-quran text-2xl sm:text-3xl text-right text-slate-900 leading-loose py-1">
                ${ayah.text}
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
              <div class="flex items-center gap-2">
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
                <h2 class="font-display font-bold text-2xl text-emerald-900">${surahMeta.number}. ${surahMeta.name} <span class="font-quran text-2xl text-emerald-700">(${surahMeta.arabic})</span></h2>
                <p class="text-xs text-slate-500">${surahMeta.meaning} • Lancar: <strong>${stats.lancar}/${surahMeta.ayahs} ayat</strong></p>
              </div>
              <button id="btn-siram-murajaah" class="bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-2xl shadow-sm transition">
                💧 Selesai Murajaah (Siram Tanaman)
              </button>
            </div>
          </div>

          <div class="space-y-3">
            ${ayahsHtml}
          </div>
        `;

        container.querySelector("#btn-back-surah").addEventListener("click", () => {
          KebunQu.API.stopAudio();
          this.selectedSurahNumber = null;
          this.renderList(container, state, onSaveState);
        });

        container.querySelector("#btn-toggle-loop").addEventListener("click", () => {
          KebunQu.API.toggleLoop();
          renderAyahs();
        });

        container.querySelector("#btn-toggle-slow").addEventListener("click", () => {
          KebunQu.API.toggleSlow();
          renderAyahs();
        });

        container.querySelector("#btn-siram-murajaah").addEventListener("click", () => {
          record.lastReviewed = Date.now();
          onSaveState();
          alert(`Alhamdulillah! Tanaman Surah ${surahMeta.name} milik ${profile.name} sudah disiram dan segar kembali 🌱💧`);
          renderAyahs();
        });

        container.querySelectorAll(".btn-play-ayah").forEach(btn => {
          btn.addEventListener("click", () => {
            KebunQu.API.playAyah(btn.dataset.audio, btn.dataset.key, () => renderAyahs());
          });
        });

        container.querySelectorAll(".btn-status").forEach(btn => {
          btn.addEventListener("click", () => {
            const ayahNum = parseInt(btn.dataset.ayah, 10);
            record.ayahs[ayahNum] = btn.dataset.status;
            record.lastReviewed = Date.now();
            onSaveState();
            renderAyahs();
          });
        });
      };

      renderAyahs();
    } catch (err) {
      container.innerHTML = `
        <div class="bg-rose-50 border border-rose-200 rounded-3xl p-6 text-center space-y-3">
          <p class="text-2xl">📡</p>
          <h3 class="font-bold text-rose-900">Koneksi Internet Diperlukan</h3>
          <p class="text-sm text-rose-700">${err.message}</p>
          <button id="btn-retry-surah" class="bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl text-sm">Kembali ke Daftar Surah</button>
        </div>
      `;
      container.querySelector("#btn-retry-surah").addEventListener("click", () => {
        this.selectedSurahNumber = null;
        this.renderList(container, state, onSaveState);
      });
    }
  }
};
