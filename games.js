window.KebunQu = window.KebunQu || {};

KebunQu.Games = {
  ROUND_LENGTH: 5,
  SIMPLE_KEY: "kebunqu_games_simple",
  LEVEL_LABEL: { easy: "Mudah", medium: "Sedang", hard: "Sulit" },

  GAMES: [
    { id: "guess_surah", title: "1. Tebak Nama Surah", desc: "Dengarkan ayat pilihan lalu tebak nama surahnya.", icon: "🎧" },
    { id: "continue_ayah", title: "2. Sambung Ayat", desc: "Dengarkan potongan ayat dan pilih ayat kelanjutannya.", icon: "🔗" },
    { id: "order_ayah", title: "3. Susun Urutan Ayat", desc: "Urutkan potongan ayat acak menjadi susunan yang benar.", icon: "🧩" },
    { id: "count_ayah", title: "4. Hitung Jumlah Ayat", desc: "Tebak berapa jumlah ayat pada surah yang muncul.", icon: "🔢" },
    { id: "memory_match", title: "5. Kartu Kembar Surah", desc: "Cocokkan nama surah dengan arti atau gambarnya.", icon: "🃏" }
  ],

  activeGame: null,
  difficulty: "easy",
  simple: false, // Mode Si Kecil (usia 4-5 tahun)
  round: null,
  ctx: null, // { state, goKebun } dari app.js, dipakai untuk memberi bintang
  _simpleLoaded: false,

  /* ---------- Pengaturan & daftar surah ---------- */

  /** Daftar surah menurut tingkat (aturan tingkat tidak diubah). */
  getPool() {
    if (this.difficulty === "easy") return KebunQu.SURAHS.filter(s => s.difficulty === "easy");
    if (this.difficulty === "medium") return KebunQu.SURAHS.filter(s => s.difficulty !== "hard");
    return KebunQu.SURAHS;
  },

  /** Mode Si Kecil selalu memakai surah pendek (maks. 10 ayat), apa pun tingkatnya. */
  getGamePool() {
    return this.simple ? KebunQu.SURAHS.filter(s => s.ayahs <= 10) : this.getPool();
  },

  shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },

  _loadSimple() {
    this._simpleLoaded = true;
    try {
      this.simple = localStorage.getItem(this.SIMPLE_KEY) === "1";
    } catch (e) { /* abaikan */ }
  },

  _saveSimple() {
    try {
      localStorage.setItem(this.SIMPLE_KEY, this.simple ? "1" : "0");
    } catch (e) { /* abaikan */ }
  },

  /** Surah yang sudah mulai dihafal anak aktif. */
  getLearnedSet() {
    const set = new Set();
    const profile = this.ctx && this.ctx.state ? KebunQu.Storage.getActiveProfile(this.ctx.state) : null;
    if (!profile) return set;
    KebunQu.SURAHS.forEach(s => {
      const st = KebunQu.Garden.getSurahStats(profile, s);
      if (st.lancar + st.dibantu > 0) set.add(s.number);
    });
    return set;
  },

  /** Pilih surah soal: sebagian besar dari surah yang sedang dihafal anak, tanpa mengulang dalam satu ronde. */
  pickTarget(pool) {
    const used = this.round.used;
    let fresh = pool.filter(s => !used.includes(s.number));
    if (!fresh.length) {
      used.length = 0;
      fresh = pool.slice();
    }
    const learned = this.getLearnedSet();
    const mine = fresh.filter(s => learned.has(s.number));
    const list = mine.length > 0 && Math.random() < 0.7 ? mine : fresh;
    const target = list[Math.floor(Math.random() * list.length)];
    used.push(target.number);
    return target;
  },

  startRound() {
    this.round = { game: this.activeGame, index: 0, firstTry: 0, mistakes: 0, used: [], rewarded: false, memoryStars: 0 };
  },

  /* ---------- Menu ---------- */

  render(container, ctx) {
    if (ctx) this.ctx = ctx;
    if (!this._simpleLoaded) this._loadSimple();
    if (!this.activeGame) {
      this.round = null;
      this.renderMenu(container);
    } else {
      this.renderActiveGame(container);
    }
  },

  renderMenu(container) {
    const diffBtn = (id, label) => `<button data-diff="${id}" ${this.simple ? "disabled" : ""} class="diff-btn px-3 py-1.5 rounded-xl text-xs font-bold ${this.difficulty === id && !this.simple ? 'bg-emerald-600 text-white shadow' : 'text-amber-900'}">${label}</button>`;

    container.innerHTML = `
      <div class="bg-white rounded-3xl p-5 card-soft space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="font-extrabold text-2xl text-emerald-900">Taman Bermain Juz Amma</h2>
            <p class="text-xs sm:text-sm text-slate-600">Tanpa waktu dan tanpa kalah. Selesaikan 5 soal untuk mendapat bintang ⭐ bagi kebunmu.</p>
          </div>
          <div class="flex items-center gap-1.5 bg-amber-100 p-1.5 rounded-2xl ${this.simple ? 'opacity-50' : ''}">
            ${diffBtn("easy", "🌱 Mudah")}${diffBtn("medium", "🌿 Sedang")}${diffBtn("hard", "🌳 Sulit")}
          </div>
        </div>
        <button id="btn-simple" role="switch" aria-checked="${this.simple}" class="w-full flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left transition ${this.simple ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-white'}">
          <span>
            <span class="block font-bold text-slate-800">👶 Mode Si Kecil (usia 4–5 tahun)</span>
            <span class="block text-xs text-slate-500">Surah pendek, hanya 2 pilihan, dan bisa dijawab dengan mendengar dan melihat gambar. Tingkat Mudah/Sedang/Sulit tidak dipakai.</span>
          </span>
          <span class="shrink-0 text-xs font-bold px-3 py-1 rounded-full ${this.simple ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'}">${this.simple ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        ${this.GAMES.map(g => `
          <button data-game="${g.id}" class="game-card bg-white hover:bg-emerald-50 rounded-3xl p-5 text-left card-soft transition flex items-start gap-4">
            <div class="w-12 h-12 rounded-2xl bg-amber-100 text-2xl flex items-center justify-center shrink-0">${g.icon}</div>
            <div>
              <h3 class="font-extrabold text-lg text-emerald-900">${g.title}</h3>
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

    container.querySelector("#btn-simple").addEventListener("click", () => {
      this.simple = !this.simple;
      this._saveSimple();
      this.renderMenu(container);
    });

    container.querySelectorAll(".game-card").forEach(btn => {
      btn.addEventListener("click", () => {
        this.activeGame = btn.dataset.game;
        this.startRound();
        this.renderActiveGame(container);
      });
    });
  },

  /* ---------- Kerangka soal ---------- */

  headerHtml(showDots) {
    const r = this.round;
    const dots = showDots && r
      ? `<span class="flex items-center gap-1.5" role="img" aria-label="Soal ${Math.min(r.index + 1, this.ROUND_LENGTH)} dari ${this.ROUND_LENGTH}">${Array.from({ length: this.ROUND_LENGTH }, (_, i) =>
          `<span class="w-3 h-3 rounded-full ${i < r.index ? 'bg-amber-400' : i === r.index ? 'bg-emerald-500' : 'bg-slate-200'}"></span>`).join("")}</span>`
      : "";
    const label = this.simple ? "👶 Si Kecil" : this.LEVEL_LABEL[this.difficulty];
    return `
      <div class="flex items-center justify-between gap-2 bg-white rounded-2xl px-4 py-3 card-soft">
        <button id="btn-exit-game" class="text-sm font-bold text-emerald-700 hover:text-emerald-900">← Pilih Permainan</button>
        <div class="flex items-center gap-3">
          ${dots}
          <span class="text-xs font-bold bg-amber-100 text-amber-900 px-3 py-1 rounded-full">${label}</span>
        </div>
      </div>`;
  },

  exitToMenu(container) {
    KebunQu.API.stopAudio();
    this.activeGame = null;
    this.round = null;
    this.renderMenu(container);
  },

  bindExit(container) {
    const btn = container.querySelector("#btn-exit-game");
    if (btn) btn.addEventListener("click", () => this.exitToMenu(container));
  },

  bindAudioButtons(container) {
    container.querySelectorAll(".btn-audio").forEach(btn => {
      btn.addEventListener("click", () => {
        KebunQu.API.playAyah(btn.dataset.audio, btn.dataset.key);
      });
    });
  },

  setFeedback(container, html) {
    const fb = container.querySelector("#game-feedback");
    if (fb) fb.innerHTML = html;
  },

  lockOptions(container) {
    container.querySelectorAll(".opt-btn, .order-btn").forEach(b => { b.disabled = true; });
  },

  /** Jawaban salah: pesan lembut, pilihan itu dinonaktifkan supaya anak tidak menekan asal. */
  answerWrong(container, btn, message) {
    this.round.mistakes++;
    if (btn) {
      btn.disabled = true;
      btn.classList.add("opacity-40");
    }
    this.setFeedback(container, `<span class="text-amber-600">${message}</span>`);
  },

  /** Jawaban benar: catat, lanjut ke soal berikutnya atau ke layar perayaan. */
  answerCorrect(container, message) {
    const r = this.round;
    if (!r) return;
    this.setFeedback(container, `<span class="text-emerald-600">${message}</span>`);
    this.lockOptions(container);
    KebunQu.API.stopAudio();
    if (r.mistakes === 0) r.firstTry++;
    r.index++;
    r.mistakes = 0;
    setTimeout(() => {
      if (this.round !== r || container.classList.contains("hidden")) return;
      if (r.index >= this.ROUND_LENGTH) this.showCelebration(container);
      else this.renderActiveGame(container);
    }, 1300);
  },

  /* ---------- Perayaan & bintang ---------- */

  showCelebration(container) {
    const r = this.round;
    if (!r) return;
    const stars = r.game === "memory_match"
      ? (r.memoryStars || 1)
      : 1 + (r.firstTry >= 3 ? 1 : 0) + (r.firstTry === this.ROUND_LENGTH ? 1 : 0);
    const detail = r.game === "memory_match"
      ? "Kamu menemukan semua pasangan kartu!"
      : `Benar langsung ${r.firstTry} dari ${this.ROUND_LENGTH} soal.`;

    let total = null;
    if (!r.rewarded && this.ctx && this.ctx.state) {
      r.rewarded = true;
      const profile = KebunQu.Storage.getActiveProfile(this.ctx.state);
      if (profile) {
        KebunQu.Storage.addGameStars(this.ctx.state, profile, stars);
        total = KebunQu.Garden.getSummary(profile).stars;
      }
    }

    const starIcons = [0, 1, 2].map(i => i < stars
      ? `<span class="star-pop" style="animation-delay:${i * 0.25}s">⭐</span>`
      : `<span class="opacity-30 grayscale">⭐</span>`).join("");

    container.innerHTML = `
      ${this.headerHtml(false)}
      <div class="bg-white rounded-3xl p-8 text-center card-soft space-y-4">
        <div class="text-6xl" aria-hidden="true">🎉</div>
        <h3 class="font-extrabold text-2xl text-emerald-900">MasyaAllah, hebat!</h3>
        <p class="text-sm text-slate-600">${detail}</p>
        <div class="text-5xl flex justify-center gap-2" role="img" aria-label="${stars} dari 3 bintang">${starIcons}</div>
        <p class="font-bold text-emerald-700">${total !== null ? `+${stars} bintang masuk ke kebunmu! Total bintang: ${total}` : `Kamu mendapat ${stars} bintang!`}</p>
        <div class="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button id="btn-again" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-2xl">🔄 Main Lagi</button>
          ${this.ctx && this.ctx.goKebun ? `<button id="btn-garden" class="bg-mint hover:bg-emerald-200 text-emerald-800 font-bold px-6 py-3 rounded-2xl">🌱 Lihat Kebunku</button>` : ""}
          <button id="btn-menu" class="bg-white border-2 border-slate-200 text-slate-700 font-bold px-6 py-3 rounded-2xl">Pilih Permainan</button>
        </div>
      </div>
    `;

    this.bindExit(container);
    container.querySelector("#btn-again").addEventListener("click", () => {
      this.startRound();
      this.renderActiveGame(container);
    });
    container.querySelector("#btn-menu").addEventListener("click", () => this.exitToMenu(container));
    const gardenBtn = container.querySelector("#btn-garden");
    if (gardenBtn) gardenBtn.addEventListener("click", () => this.ctx.goKebun());
  },

  /* ---------- Soal ---------- */

  async renderActiveGame(container) {
    // Abaikan timer lama jika pemain sudah keluar dari permainan / pindah tab
    if (!this.activeGame || container.classList.contains("hidden")) return;
    KebunQu.API.stopAudio();
    if (!this.round || this.round.game !== this.activeGame) this.startRound();

    const pool = this.getGamePool();
    if (this.activeGame === "memory_match") {
      this.renderMemory(container, pool);
      return;
    }
    const target = this.pickTarget(pool);
    if (this.activeGame === "count_ayah") {
      this.renderCount(container, target);
      return;
    }
    await this.renderOnline(container, target, pool);
  },

  renderCount(container, target) {
    const esc = KebunQu.esc;
    const n = target.ayahs;
    const values = this.shuffle(
      (this.simple ? [n, n + 3] : [n, n + 2, Math.max(3, n - 1), n + 4]).filter((v, i, a) => a.indexOf(v) === i)
    );

    container.innerHTML = `
      ${this.headerHtml(true)}
      <div class="bg-white rounded-3xl p-6 text-center card-soft space-y-5">
        <p class="text-base font-bold text-emerald-700">Berapa jumlah ayat pada surah ini?</p>
        <div>
          <p class="text-5xl" aria-hidden="true">${KebunQu.plantEmoji(target.number)}</p>
          <p class="font-quran text-4xl text-emerald-900">${esc(target.arabic)}</p>
          <h3 class="font-extrabold text-2xl text-slate-800 mt-1">Surah ${esc(target.name)}</h3>
          <p class="text-xs text-slate-500">Artinya: ${esc(target.meaning)}</p>
        </div>
        <div id="game-feedback" class="min-h-[28px] text-sm font-bold" aria-live="polite"></div>
        <div class="grid grid-cols-2 gap-3 max-w-md mx-auto">
          ${values.map(v => `
            <button data-val="${v}" class="opt-btn bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 rounded-2xl py-4 font-extrabold text-2xl text-slate-800 transition">
              ${v}<span class="block text-xs font-semibold text-slate-500">ayat</span>
            </button>
          `).join("")}
        </div>
      </div>
    `;

    this.bindExit(container);
    container.querySelectorAll(".opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (parseInt(btn.dataset.val, 10) === n) {
          this.answerCorrect(container, `🎉 MasyaAllah Benar! Surah ${esc(target.name)} punya ${n} ayat.`);
        } else {
          this.answerWrong(container, btn, "🌟 Hampir tepat! Ayo coba pilih angka lainnya ya.");
        }
      });
    });
  },

  async renderOnline(container, target, pool) {
    const r = this.round;
    container.innerHTML = `${this.headerHtml(true)}<div class="bg-white rounded-3xl p-8 text-center card-soft"><p class="font-bold text-emerald-800">Menyiapkan soal dari Al-Qur'an...</p></div>`;
    this.bindExit(container);

    let apiData;
    try {
      apiData = await KebunQu.API.fetchSurah(target.number);
    } catch (err) {
      if (this.round !== r || !this.activeGame) return;
      container.innerHTML = `
        ${this.headerHtml(true)}
        <div class="bg-rose-50 p-6 rounded-2xl text-center text-rose-700 space-y-3">
          <p class="font-bold">Gagal memuat soal online. ${KebunQu.esc(err.message || "")}</p>
          <button id="btn-retry-game" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2 rounded-xl text-sm">🔄 Coba Lagi</button>
        </div>`;
      this.bindExit(container);
      container.querySelector("#btn-retry-game").addEventListener("click", () => this.renderActiveGame(container));
      return;
    }
    if (this.round !== r || !this.activeGame || container.classList.contains("hidden")) return;

    if (this.activeGame === "guess_surah") this.drawGuess(container, target, pool, apiData.ayahs);
    else if (this.activeGame === "continue_ayah") this.drawContinue(container, target, apiData.ayahs);
    else if (this.activeGame === "order_ayah") this.drawOrder(container, target, apiData.ayahs);
  },

  drawGuess(container, target, pool, ayahs) {
    const esc = KebunQu.esc;
    const sample = ayahs[Math.floor(Math.random() * Math.min(ayahs.length, 5))];
    const distractors = this.shuffle(pool.filter(s => s.number !== target.number)).slice(0, this.simple ? 1 : 3);
    const options = this.shuffle([target, ...distractors]);

    container.innerHTML = `
      ${this.headerHtml(true)}
      <div class="bg-white rounded-3xl p-6 text-center card-soft space-y-5">
        <p class="text-base font-bold text-emerald-700">Dengarkan bacaan ini. Surah apakah ini?</p>
        <button id="btn-game-audio" data-audio="${esc(sample.audio)}" data-key="game_sample" aria-label="Putar suara ayat" class="btn-audio pulse-soft w-24 h-24 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-4xl shadow-lg mx-auto flex items-center justify-center">🔊</button>
        <p class="font-quran text-2xl text-slate-800 bg-amber-50/70 p-4 rounded-2xl">${esc(sample.text)}</p>
        <div id="game-feedback" class="min-h-[28px] text-sm font-bold" aria-live="polite"></div>
        <div class="grid grid-cols-1 ${this.simple ? '' : 'sm:grid-cols-2'} gap-3 max-w-lg mx-auto">
          ${options.map(opt => `
            <button data-num="${opt.number}" class="opt-btn bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 rounded-2xl py-3 px-4 min-h-[72px] flex items-center gap-3 text-left transition">
              <span class="text-4xl shrink-0" aria-hidden="true">${KebunQu.plantEmoji(opt.number)}</span>
              <span class="flex-1 min-w-0">
                <span class="block font-bold text-slate-800">${esc(opt.name)}</span>
                <span class="block font-quran text-xl text-emerald-800 text-right">${esc(opt.arabic)}</span>
              </span>
            </button>
          `).join("")}
        </div>
      </div>
    `;

    this.bindExit(container);
    this.bindAudioButtons(container);
    container.querySelectorAll(".opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (parseInt(btn.dataset.num, 10) === target.number) {
          this.answerCorrect(container, `🎉 Hebat! Itu adalah Surah ${esc(target.name)}.`);
        } else {
          this.answerWrong(container, btn, "💛 Belum tepat, dengarkan lagi dan coba pilihan lain ya!");
        }
      });
    });
  },

  drawContinue(container, target, ayahs) {
    const esc = KebunQu.esc;
    const idx = Math.floor(Math.random() * (ayahs.length - 1));
    const prompt = ayahs[idx];
    const correct = ayahs[idx + 1];
    const wrong = this.shuffle(ayahs.filter((_, i) => i !== idx + 1)).slice(0, this.simple ? 1 : 2);
    const options = this.shuffle([correct, ...wrong]);

    container.innerHTML = `
      ${this.headerHtml(true)}
      <div class="bg-white rounded-3xl p-6 text-center card-soft space-y-4">
        <span class="text-xs font-bold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">${KebunQu.plantEmoji(target.number)} Surah ${esc(target.name)} • Ayat ${prompt.numberInSurah}</span>
        <p class="text-base font-bold text-slate-700">Dengarkan ayat ini, lalu pilih ayat kelanjutannya:</p>
        <div class="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
          <button data-audio="${esc(prompt.audio)}" data-key="gc:p" aria-label="Dengarkan ayat soal" class="btn-audio pulse-soft shrink-0 w-16 h-16 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-3xl shadow flex items-center justify-center">🔊</button>
          <p class="font-quran text-2xl sm:text-3xl text-slate-900 flex-1">${esc(prompt.text)}</p>
        </div>
        <div id="game-feedback" class="min-h-[28px] text-sm font-bold" aria-live="polite"></div>
        <div class="space-y-2.5 max-w-xl mx-auto">
          ${options.map(opt => `
            <div class="flex items-center gap-2">
              <button data-audio="${esc(opt.audio)}" data-key="gc:${opt.numberInSurah}" aria-label="Dengarkan pilihan ini" class="btn-audio shrink-0 w-12 h-12 rounded-full bg-emerald-100 hover:bg-emerald-200 text-xl flex items-center justify-center">🔊</button>
              <button data-num="${opt.numberInSurah}" class="opt-btn flex-1 bg-white hover:bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-4 font-quran text-xl sm:text-2xl text-right text-slate-800 transition">
                ${esc(opt.text)}
              </button>
            </div>
          `).join("")}
        </div>
      </div>
    `;

    this.bindExit(container);
    this.bindAudioButtons(container);
    container.querySelectorAll(".opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (parseInt(btn.dataset.num, 10) === correct.numberInSurah) {
          this.answerCorrect(container, "🎉 MasyaAllah! Sambungan ayatnya tepat sekali!");
        } else {
          this.answerWrong(container, btn, "🌱 Coba dengarkan pelan-pelan dan pilih kelanjutan lainnya ya!");
        }
      });
    });
  },

  drawOrder(container, target, ayahs) {
    const esc = KebunQu.esc;
    const sliceCount = Math.min(this.simple ? 2 : 3, ayahs.length);
    const slice = ayahs.slice(0, sliceCount);
    let scrambled = this.shuffle(slice);
    for (let tries = 0; tries < 5 && scrambled.every((a, i) => a.numberInSurah === slice[i].numberInSurah); tries++) {
      scrambled = this.shuffle(slice);
    }
    const picked = [];

    const draw = () => {
      container.innerHTML = `
        ${this.headerHtml(true)}
        <div class="bg-white rounded-3xl p-6 card-soft space-y-4">
          <div class="text-center">
            <h3 class="font-extrabold text-xl text-emerald-900">${KebunQu.plantEmoji(target.number)} Susun Urutan Ayat Surah ${esc(target.name)}</h3>
            <p class="text-xs text-slate-500">Ketuk 🔊 untuk mendengar, lalu pilih ayat dari ayat ke-1 sampai ke-${sliceCount}</p>
          </div>
          <div id="game-feedback" class="text-center min-h-[24px] text-sm font-bold" aria-live="polite"></div>
          <div class="space-y-2.5 max-w-xl mx-auto">
            ${scrambled.map(item => {
              const pos = picked.indexOf(item.numberInSurah);
              const isPicked = pos !== -1;
              return `
                <div class="flex items-center gap-2">
                  <button data-audio="${esc(item.audio)}" data-key="go:${item.numberInSurah}" aria-label="Dengarkan potongan ayat" class="btn-audio shrink-0 w-12 h-12 rounded-full bg-emerald-100 hover:bg-emerald-200 text-xl flex items-center justify-center">🔊</button>
                  <button data-num="${item.numberInSurah}" ${isPicked ? "disabled" : ""} class="order-btn flex-1 flex items-center justify-between gap-3 p-4 rounded-2xl border-2 transition ${isPicked ? 'bg-emerald-100 border-emerald-400 text-emerald-900' : 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-slate-800'}">
                    <span class="w-8 h-8 rounded-full font-bold text-sm flex items-center justify-center shrink-0 ${isPicked ? 'bg-emerald-600 text-white' : 'bg-white text-slate-400'}">${isPicked ? pos + 1 : "?"}</span>
                    <span class="font-quran text-xl sm:text-2xl text-right flex-1">${esc(item.text)}</span>
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;

      this.bindExit(container);
      this.bindAudioButtons(container);
      container.querySelectorAll(".order-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const num = parseInt(btn.dataset.num, 10);
          const expected = picked.length + 1;
          if (num === expected) {
            picked.push(num);
            draw();
            if (picked.length === sliceCount) {
              this.answerCorrect(container, "🎉 Luar Biasa! Urutan ayatnya sempurna!");
            }
          } else {
            this.round.mistakes++;
            this.setFeedback(container, `<span class="text-amber-600">🌟 Ayo cari ayat ke-${expected} dulu ya!</span>`);
          }
        });
      });
    };

    draw();
  },

  renderMemory(container, pool) {
    const esc = KebunQu.esc;
    const r = this.round;
    const pairCount = this.simple ? 2 : (this.difficulty === "easy" ? 3 : this.difficulty === "medium" ? 4 : 6);
    const chosen = this.shuffle(pool).slice(0, pairCount);
    const cards = this.shuffle([
      ...chosen.map(s => ({ id: s.number, text: s.name, type: "name" })),
      ...chosen.map(s => ({ id: s.number, text: this.simple ? KebunQu.plantEmoji(s.number) : s.meaning, type: "other" }))
    ]);

    let selected = [];
    let matchedIds = [];
    let wrongFlips = 0;
    let locked = false;

    const draw = () => {
      container.innerHTML = `
        ${this.headerHtml(false)}
        <div class="bg-white rounded-3xl p-5 card-soft space-y-4">
          <div class="text-center">
            <h3 class="font-extrabold text-xl text-emerald-900">${this.simple ? "Cocokkan Nama Surah & Gambarnya" : "Cocokkan Nama Surah & Artinya"}</h3>
            <p class="text-xs text-slate-500">Ketuk dua kartu yang berpasangan (${matchedIds.length}/${pairCount} cocok)</p>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            ${cards.map((c, idx) => {
              const isMatched = matchedIds.includes(c.id);
              const isSelected = selected.some(s => s.idx === idx);
              return `
                <button data-idx="${idx}" ${isMatched ? "disabled" : ""} class="mem-card ${this.simple ? 'h-28 text-4xl' : 'h-20 text-sm'} rounded-2xl p-3 font-bold border-2 transition flex items-center justify-center text-center ${
                  isMatched ? "bg-emerald-100 border-emerald-400 text-emerald-800 opacity-75" :
                  isSelected ? "bg-amber-200 border-amber-500 text-amber-950 scale-105" :
                  "bg-amber-50 hover:bg-amber-100 border-amber-200 text-slate-800"
                }">${esc(c.text)}</button>
              `;
            }).join("")}
          </div>
        </div>
      `;

      this.bindExit(container);
      container.querySelectorAll(".mem-card").forEach(btn => {
        btn.addEventListener("click", () => {
          if (locked) return;
          const idx = parseInt(btn.dataset.idx, 10);
          if (selected.some(s => s.idx === idx)) return;
          selected.push({ idx, card: cards[idx] });
          if (selected.length === 2) {
            const [a, b] = selected;
            if (a.card.id === b.card.id && a.card.type !== b.card.type) {
              matchedIds.push(a.card.id);
              selected = [];
              if (matchedIds.length === pairCount) {
                draw();
                r.memoryStars = wrongFlips <= 1 ? 3 : wrongFlips <= pairCount ? 2 : 1;
                setTimeout(() => {
                  if (this.round !== r || container.classList.contains("hidden")) return;
                  this.showCelebration(container);
                }, 900);
                return;
              }
            } else {
              wrongFlips++;
              locked = true;
              draw();
              setTimeout(() => {
                selected = [];
                locked = false;
                if (this.round === r && !container.classList.contains("hidden")) draw();
              }, 700);
              return;
            }
          }
          draw();
        });
      });
    };

    draw();
  }
};
