window.KebunQu = window.KebunQu || {};

KebunQu.Games = {
  activeGame: null,
  difficulty: "easy",

  getPool() {
    if (this.difficulty === "easy") return KebunQu.SURAHS.filter(s => s.difficulty === "easy");
    if (this.difficulty === "medium") return KebunQu.SURAHS.filter(s => s.difficulty !== "hard");
    return KebunQu.SURAHS;
  },

  shuffle(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
  },

  render(container) {
    if (!this.activeGame) {
      this.renderMenu(container);
    } else {
      this.renderActiveGame(container);
    }
  },

  renderMenu(container) {
    const games = [
      { id: "guess_surah", title: "1. Tebak Nama Surah", desc: "Dengarkan ayat pilihan lalu tebak nama surahnya.", icon: "🎧" },
      { id: "continue_ayah", title: "2. Sambung Ayat", desc: "Baca potongan ayat dan pilih ayat kelanjutannya.", icon: "🔗" },
      { id: "order_ayah", title: "3. Susun Urutan Ayat", desc: "Urutkan potongan ayat acak menjadi susunan yang benar.", icon: "🧩" },
      { id: "count_ayah", title: "4. Hitung Jumlah Ayat", desc: "Tebak berapa jumlah ayat pada surah yang muncul.", icon: "🔢" },
      { id: "memory_match", title: "5. Kartu Kembar Surah", desc: "Cocokkan nama surah dengan arti bahasa Indonesianya.", icon: "🃏" }
    ];

    container.innerHTML = `
      <div class="bg-white border border-amber-200 rounded-3xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="font-display font-bold text-2xl text-emerald-900">Taman Bermain Juz Amma</h2>
          <p class="text-xs sm:text-sm text-slate-600">Bermain santai tanpa batas waktu dan tanpa kalah!</p>
        </div>
        <div class="flex items-center gap-1.5 bg-amber-100 p-1.5 rounded-2xl">
          <button data-diff="easy" class="diff-btn px-3 py-1.5 rounded-xl text-xs font-bold ${this.difficulty === 'easy' ? 'bg-emerald-600 text-white shadow' : 'text-amber-900'}">🌱 Mudah</button>
          <button data-diff="medium" class="diff-btn px-3 py-1.5 rounded-xl text-xs font-bold ${this.difficulty === 'medium' ? 'bg-emerald-600 text-white shadow' : 'text-amber-900'}">🌿 Sedang</button>
          <button data-diff="hard" class="diff-btn px-3 py-1.5 rounded-xl text-xs font-bold ${this.difficulty === 'hard' ? 'bg-emerald-600 text-white shadow' : 'text-amber-900'}">🌳 Sulit</button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        ${games.map(g => `
          <button data-game="${g.id}" class="game-card bg-white hover:bg-emerald-50 border border-emerald-100 rounded-3xl p-5 text-left shadow-sm transition flex items-start gap-4">
            <div class="w-12 h-12 rounded-2xl bg-amber-100 text-2xl flex items-center justify-center shrink-0">${g.icon}</div>
            <div>
              <h3 class="font-display font-bold text-lg text-emerald-900">${g.title}</h3>
              <p class="text-xs sm:text-sm text-slate-600 mt-1">${g.desc}</p>
            </div>
          </button>
        `).join("")}
      </div>
    `;

    container.querySelectorAll(".diff-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        this.difficulty = btn.dataset.diff;
        this.renderMenu(container);
      });
    });

    container.querySelectorAll(".game-card").forEach(btn => {
      btn.addEventListener("click", () => {
        this.activeGame = btn.dataset.game;
        this.renderActiveGame(container);
      });
    });
  },

  async renderActiveGame(container) {
    // Abaikan timer lama jika pemain sudah keluar dari permainan / pindah tab
    if (!this.activeGame || container.classList.contains("hidden")) return;
    KebunQu.API.stopAudio();
    const pool = this.getPool();
    const targetSurah = pool[Math.floor(Math.random() * pool.length)];

    const headerHtml = `
      <div class="flex items-center justify-between bg-white border border-emerald-100 rounded-2xl px-4 py-3 shadow-sm">
        <button id="btn-exit-game" class="text-sm font-bold text-emerald-700 hover:text-emerald-900">← Pilih Permainan</button>
        <span class="text-xs font-bold bg-amber-100 text-amber-900 px-3 py-1 rounded-full uppercase">Level: ${this.difficulty}</span>
      </div>
    `;

    if (this.activeGame === "count_ayah") {
      const options = this.shuffle([
        targetSurah.ayahs,
        targetSurah.ayahs + 2,
        Math.max(3, targetSurah.ayahs - 1),
        targetSurah.ayahs + 4
      ]).filter((v, i, a) => a.indexOf(v) === i);

      container.innerHTML = `
        ${headerHtml}
        <div class="bg-white rounded-3xl p-6 text-center border border-emerald-100 shadow-sm space-y-5">
          <p class="text-sm font-bold text-emerald-700">Berapa jumlah ayat pada surah berikut?</p>
          <div>
            <p class="font-quran text-4xl text-emerald-900">${targetSurah.arabic}</p>
            <h3 class="font-display font-bold text-2xl text-slate-800 mt-1">Surah ${targetSurah.name}</h3>
            <p class="text-xs text-slate-500">Artinya: ${targetSurah.meaning}</p>
          </div>
          <div id="game-feedback" class="min-h-[28px] text-sm font-bold"></div>
          <div class="grid grid-cols-2 gap-3 max-w-md mx-auto">
            ${options.map(opt => `
              <button data-val="${opt}" class="opt-btn bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 rounded-2xl py-3 font-display font-bold text-xl text-slate-800">
                ${opt} Ayat
              </button>
            `).join("")}
          </div>
        </div>
      `;

      container.querySelector("#btn-exit-game").addEventListener("click", () => {
        this.activeGame = null;
        this.renderMenu(container);
      });

      container.querySelectorAll(".opt-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const val = parseInt(btn.dataset.val, 10);
          const fb = container.querySelector("#game-feedback");
          if (val === targetSurah.ayahs) {
            fb.innerHTML = `<span class="text-emerald-600">🎉 MasyaAllah Benar! Surah ${targetSurah.name} punya ${targetSurah.ayahs} ayat.</span>`;
            setTimeout(() => this.renderActiveGame(container), 1400);
          } else {
            fb.innerHTML = `<span class="text-amber-600">🌟 Hampir tepat! Ayo coba pilih angka lainnya ya.</span>`;
          }
        });
      });
      return;
    }

    if (this.activeGame === "memory_match") {
      const pairCount = this.difficulty === "easy" ? 3 : this.difficulty === "medium" ? 4 : 6;
      const chosen = this.shuffle(pool).slice(0, pairCount);
      const cards = this.shuffle([
        ...chosen.map(s => ({ id: s.number, text: s.name, type: "name" })),
        ...chosen.map(s => ({ id: s.number, text: s.meaning, type: "meaning" }))
      ]);

      let selected = [];
      let matchedIds = [];

      const drawCards = () => {
        container.innerHTML = `
          ${headerHtml}
          <div class="bg-white rounded-3xl p-5 border border-emerald-100 shadow-sm space-y-4">
            <div class="text-center">
              <h3 class="font-display font-bold text-xl text-emerald-900">Cocokkan Nama Surah & Artinya</h3>
              <p class="text-xs text-slate-500">Klik dua kartu yang berpasangan (${matchedIds.length}/${pairCount} cocok)</p>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
              ${cards.map((c, idx) => {
                const isMatched = matchedIds.includes(c.id);
                const isSelected = selected.some(s => s.idx === idx);
                return `
                  <button data-idx="${idx}" ${isMatched ? "disabled" : ""} class="mem-card h-20 rounded-2xl p-3 font-bold text-sm border-2 transition flex items-center justify-center text-center ${
                    isMatched ? "bg-emerald-100 border-emerald-400 text-emerald-800 opacity-75" :
                    isSelected ? "bg-amber-200 border-amber-500 text-amber-950 scale-105" :
                    "bg-amber-50 hover:bg-amber-100 border-amber-200 text-slate-800"
                  }">
                    ${c.text}
                  </button>
                `;
              }).join("")}
            </div>
          </div>
        `;

        container.querySelector("#btn-exit-game").addEventListener("click", () => {
          this.activeGame = null;
          this.renderMenu(container);
        });

        container.querySelectorAll(".mem-card").forEach(btn => {
          btn.addEventListener("click", () => {
            const idx = parseInt(btn.dataset.idx, 10);
            if (selected.some(s => s.idx === idx)) return;
            selected.push({ idx, card: cards[idx] });
            if (selected.length === 2) {
              if (selected[0].card.id === selected[1].card.id && selected[0].card.type !== selected[1].card.type) {
                matchedIds.push(selected[0].card.id);
                selected = [];
                if (matchedIds.length === pairCount) {
                  setTimeout(() => this.renderActiveGame(container), 1000);
                }
              } else {
                drawCards();
                setTimeout(() => {
                  selected = [];
                  drawCards();
                }, 700);
                return;
              }
            }
            drawCards();
          });
        });
      };

      drawCards();
      return;
    }

    // Games requiring Online API Data (guess_surah, continue_ayah, order_ayah)
    container.innerHTML = `${headerHtml}<div class="bg-white rounded-3xl p-8 text-center"><p class="font-bold text-emerald-800">Menyiapkan soal dari Al-Qur'an...</p></div>`;
    try {
      const apiData = await KebunQu.API.fetchSurah(targetSurah.number);
      const ayahs = apiData.ayahs;

      if (this.activeGame === "guess_surah") {
        const sampleAyah = ayahs[Math.floor(Math.random() * Math.min(ayahs.length, 5))];
        const distractors = this.shuffle(pool.filter(s => s.number !== targetSurah.number)).slice(0, 3);
        const options = this.shuffle([targetSurah, ...distractors]);

        container.innerHTML = `
          ${headerHtml}
          <div class="bg-white rounded-3xl p-6 text-center border border-emerald-100 shadow-sm space-y-5">
            <p class="text-sm font-bold text-emerald-700">Dengarkan bacaan berikut, surah apakah ini?</p>
            <button id="btn-game-audio" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-full shadow-md">
              🔊 Putar Suara Ayat
            </button>
            <p class="font-quran text-2xl text-slate-800 bg-amber-50/70 p-4 rounded-2xl">${sampleAyah.text}</p>
            <div id="game-feedback" class="min-h-[28px] text-sm font-bold"></div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
              ${options.map(opt => `
                <button data-num="${opt.number}" class="opt-btn bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 rounded-2xl py-3 px-4 font-bold text-slate-800">
                  ${opt.name} (${opt.arabic})
                </button>
              `).join("")}
            </div>
          </div>
        `;

        container.querySelector("#btn-exit-game").addEventListener("click", () => {
          KebunQu.API.stopAudio();
          this.activeGame = null;
          this.renderMenu(container);
        });

        container.querySelector("#btn-game-audio").addEventListener("click", () => {
          KebunQu.API.playAyah(sampleAyah.audio, "game_sample");
        });

        container.querySelectorAll(".opt-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            const num = parseInt(btn.dataset.num, 10);
            const fb = container.querySelector("#game-feedback");
            if (num === targetSurah.number) {
              fb.innerHTML = `<span class="text-emerald-600">🎉 Hebat! Itu adalah Surah ${targetSurah.name}.</span>`;
              setTimeout(() => this.renderActiveGame(container), 1400);
            } else {
              fb.innerHTML = `<span class="text-amber-600">💛 Belum tepat, dengarkan lagi dan coba pilihan lain ya!</span>`;
            }
          });
        });
        return;
      }

      if (this.activeGame === "continue_ayah") {
        const idx = Math.floor(Math.random() * (ayahs.length - 1));
        const promptAyah = ayahs[idx];
        const correctNext = ayahs[idx + 1];
        const wrongAyahs = this.shuffle(ayahs.filter((_, i) => i !== idx + 1)).slice(0, 2);
        const options = this.shuffle([correctNext, ...wrongAyahs]);

        container.innerHTML = `
          ${headerHtml}
          <div class="bg-white rounded-3xl p-6 text-center border border-emerald-100 shadow-sm space-y-4">
            <span class="text-xs font-bold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">Surah ${targetSurah.name} • Ayat ${promptAyah.numberInSurah}</span>
            <p class="text-sm font-bold text-slate-700">Pilih ayat kelanjutan setelah ayat ini:</p>
            <div class="bg-amber-50 border border-amber-200 rounded-2xl p-4">
              <p class="font-quran text-2xl sm:text-3xl text-slate-900">${promptAyah.text}</p>
            </div>
            <div id="game-feedback" class="min-h-[28px] text-sm font-bold"></div>
            <div class="space-y-2.5 max-w-xl mx-auto">
              ${options.map(opt => `
                <button data-num="${opt.numberInSurah}" class="opt-btn w-full bg-white hover:bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-4 font-quran text-xl sm:text-2xl text-right text-slate-800 transition">
                  ${opt.text}
                </button>
              `).join("")}
            </div>
          </div>
        `;

        container.querySelector("#btn-exit-game").addEventListener("click", () => {
          this.activeGame = null;
          this.renderMenu(container);
        });

        container.querySelectorAll(".opt-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            const num = parseInt(btn.dataset.num, 10);
            const fb = container.querySelector("#game-feedback");
            if (num === correctNext.numberInSurah) {
              fb.innerHTML = `<span class="text-emerald-600">🎉 MasyaAllah! Sambungan ayatnya tepat sekali!</span>`;
              setTimeout(() => this.renderActiveGame(container), 1400);
            } else {
              fb.innerHTML = `<span class="text-amber-600">🌱 Coba baca perlahan dan pilih kelanjutan lainnya ya!</span>`;
            }
          });
        });
        return;
      }

      if (this.activeGame === "order_ayah") {
        const sliceCount = Math.min(3, ayahs.length);
        const targetSlice = ayahs.slice(0, sliceCount);
        let scrambled = this.shuffle(targetSlice);
        let picked = [];

        const drawOrder = () => {
          container.innerHTML = `
            ${headerHtml}
            <div class="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm space-y-4">
              <div class="text-center">
                <h3 class="font-display font-bold text-xl text-emerald-900">Susun Urutan Ayat Surah ${targetSurah.name}</h3>
                <p class="text-xs text-slate-500">Klik ayat mulai dari ayat ke-1 hingga ayat ke-${sliceCount}</p>
              </div>
              <div id="game-feedback" class="text-center min-h-[24px] text-sm font-bold"></div>
              <div class="space-y-2.5 max-w-xl mx-auto">
                ${scrambled.map(item => {
                  const orderPos = picked.indexOf(item.numberInSurah);
                  const isPicked = orderPos !== -1;
                  return `
                    <button data-num="${item.numberInSurah}" ${isPicked ? "disabled" : ""} class="order-btn w-full flex items-center justify-between gap-3 p-4 rounded-2xl border-2 transition ${isPicked ? 'bg-emerald-100 border-emerald-400 text-emerald-900' : 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-slate-800'}">
                      <span class="w-8 h-8 rounded-full font-bold text-sm flex items-center justify-center shrink-0 ${isPicked ? 'bg-emerald-600 text-white' : 'bg-white text-slate-400'}">
                        ${isPicked ? orderPos + 1 : "?"}
                      </span>
                      <span class="font-quran text-xl sm:text-2xl text-right flex-1">${item.text}</span>
                    </button>
                  `;
                }).join("")}
              </div>
            </div>
          `;

          container.querySelector("#btn-exit-game").addEventListener("click", () => {
            this.activeGame = null;
            this.renderMenu(container);
          });

          container.querySelectorAll(".order-btn").forEach(btn => {
            btn.addEventListener("click", () => {
              const num = parseInt(btn.dataset.num, 10);
              const expectedNum = picked.length + 1;
              if (num === expectedNum) {
                picked.push(num);
                drawOrder();
                if (picked.length === sliceCount) {
                  container.querySelector("#game-feedback").innerHTML = `<span class="text-emerald-600">🎉 Luar Biasa! Urutan ayatnya sempurna!</span>`;
                  setTimeout(() => this.renderActiveGame(container), 1400);
                }
              } else {
                container.querySelector("#game-feedback").innerHTML = `<span class="text-amber-600">🌟 Ayo cari ayat ke-${expectedNum} dulu ya!</span>`;
              }
            });
          });
        };

        drawOrder();
      }
    } catch (err) {
      container.innerHTML = `${headerHtml}<div class="bg-rose-50 p-6 rounded-2xl text-center text-rose-700 font-bold">Gagal memuat soal online. Periksa koneksi internetmu ya.</div>`;
    }
  }
};
