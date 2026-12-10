window.KebunQu = window.KebunQu || {};

KebunQu.Garden = {
  THIRSTY_THRESHOLD_MS: 3 * 24 * 60 * 60 * 1000, // 3 hari
  STAR_EVERY_AYAHS: 3, // 1 bintang untuk setiap 3 ayat lancar

  RANKS: [
    { min: 0, name: "Benih Cilik", icon: "🌰" },
    { min: 1, name: "Tunas Kecil", icon: "🌱" },
    { min: 3, name: "Tunas Hijau", icon: "🌿" },
    { min: 7, name: "Pohon Muda", icon: "🪴" },
    { min: 15, name: "Pohon Rindang", icon: "🌳" },
    { min: 25, name: "Penjaga Kebun", icon: "🌻" },
    { all: true, name: "Juara Kebun", icon: "🏆" } // semua surah mekar
  ],

  DAILY_GAMES: [
    { id: "guess_surah", title: "Tebak Nama Surah", icon: "🎧" },
    { id: "continue_ayah", title: "Sambung Ayat", icon: "🔗" },
    { id: "order_ayah", title: "Susun Urutan Ayat", icon: "🧩" },
    { id: "count_ayah", title: "Hitung Jumlah Ayat", icon: "🔢" },
    { id: "memory_match", title: "Kartu Kembar Surah", icon: "🃏" }
  ],

  /* ---------- Ilustrasi ---------- */

  ART: {
    belajar: `
      <svg viewBox="0 0 64 64" class="w-14 h-14" aria-hidden="true">
        <path d="M18 38h24l-3 16a3 3 0 0 1-3 2.5H24A3 3 0 0 1 21 54z" fill="#E8805F"/>
        <rect x="16" y="34" width="28" height="7" rx="3.5" fill="#F09A7C"/>
        <path d="M30 34V18" stroke="#5E9A5A" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path d="M30 25C22 25 16 21 17 13c8 0 13 4 13 12z" fill="#79B36F"/>
        <path d="M30 21c8 0 14-5 13-12-8 0-13 4-13 12z" fill="#8CC47F"/>
        <path d="M47 15q4 4 0 8" stroke="#E7B24A" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M52 12q6 7 0 14" stroke="#E7B24A" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </svg>`,
    murajaah: `
      <svg viewBox="0 0 64 64" class="w-14 h-14" aria-hidden="true">
        <rect x="16" y="20" width="28" height="22" rx="6" fill="#8FB8D8"/>
        <path d="M44 28 56 18l2 4-12 14z" fill="#7BA7C9"/>
        <path d="M54 15l6 4" stroke="#7BA7C9" stroke-width="3" stroke-linecap="round"/>
        <path d="M16 26C6 26 6 40 16 38" stroke="#7BA7C9" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <path d="M22 20c0-8 16-8 16 0" stroke="#7BA7C9" stroke-width="3" fill="none"/>
        <circle cx="58" cy="30" r="1.8" fill="#8FC3E6"/><circle cx="55" cy="36" r="1.8" fill="#8FC3E6"/>
        <path d="M50 56v-9" stroke="#5E9A5A" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M50 49c-6 0-7-5-7-5 6 0 7 5 7 5z" fill="#79B36F"/>
        <path d="M50 47c6 0 7-5 7-5-6 0-7 5-7 5z" fill="#8CC47F"/>
        <ellipse cx="50" cy="57" rx="8" ry="2" fill="#B98A5E" opacity=".5"/>
      </svg>`,
    bermain: `
      <svg viewBox="0 0 64 64" class="w-14 h-14" aria-hidden="true">
        <path d="M32 6l16 20-16 18L16 26z" fill="#9C8FE0"/>
        <path d="M32 6l16 20H32z" fill="#B7ACEE"/>
        <path d="M16 26h16v18z" fill="#8579D2"/>
        <path d="M32 6v38M16 26h32" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>
        <path d="M32 44q-6 6 0 10t4 8" stroke="#8D88A8" stroke-width="1.5" fill="none"/>
        <circle cx="31" cy="52" r="2" fill="#F08CA8"/>
      </svg>`,
    cerita: `
      <svg viewBox="0 0 64 64" class="w-14 h-14" aria-hidden="true">
        <path d="M8 18Q22 12 32 20v32Q22 45 8 50z" fill="#F4A494"/>
        <path d="M56 18Q42 12 32 20v32Q42 45 56 50z" fill="#F7B5A7"/>
        <path d="M12 22Q22 18 29 24v22Q22 41 12 44z" fill="#FFF3EA"/>
        <path d="M52 22Q42 18 35 24v22Q42 41 52 44z" fill="#FFF8F2"/>
        <path d="M32 20v32" stroke="#D98776" stroke-width="2"/>
        <path d="m44 8 1.8 4 4.2.6-3.1 2.9.8 4.2L44 17.600l-3.700 2.100.8-4.200-3.100-2.900 4.200-.6z" fill="#F2C14E"/>
      </svg>`,
    focus: `
      <svg viewBox="0 0 90 110" class="w-24 h-28 shrink-0" aria-hidden="true">
        <rect x="42" y="30" width="5" height="76" rx="2.5" fill="#6B9E66"/>
        <path d="M44 30C30 28 26 14 34 4c12 4 14 16 10 26z" fill="#8DB887"/>
        <path d="M44 62C28 66 14 58 12 46c16-4 30 4 32 16z" fill="#9CC596"/>
        <path d="M45 50c15 0 29-8 31-20-16-2-30 6-31 20z" fill="#7FAF7A"/>
        <path d="M80 24C72 18 74 10 80 13c6-3 8 5 0 11z" fill="#F28B82"/>
      </svg>`
  },

  /* ---------- Statistik ---------- */

  getSurahStats(profile, surah) {
    const record = profile.progress[surah.number];
    if (!record || !record.ayahs) {
      return { lancar: 0, dibantu: 0, total: surah.ayahs, stage: "seed", isComplete: false, isThirsty: false };
    }
    let lancar = 0;
    let dibantu = 0;
    for (let i = 1; i <= surah.ayahs; i++) {
      if (record.ayahs[i] === "lancar") lancar++;
      else if (record.ayahs[i] === "dibantu") dibantu++;
    }
    const isComplete = lancar === surah.ayahs;
    const progressRatio = (lancar + dibantu * 0.5) / surah.ayahs;

    let stage = "seed";
    if (isComplete) stage = "bloom";
    else if (progressRatio >= 0.5) stage = "growing";
    else if (progressRatio > 0) stage = "sprout";

    const now = Date.now() + (KebunQu.debugOffsetMs || 0);
    const elapsed = now - (record.lastReviewed || now);
    const isThirsty = isComplete && elapsed > this.THIRSTY_THRESHOLD_MS;

    return { lancar, dibantu, total: surah.ayahs, stage, isComplete, isThirsty };
  },

  /** Hari beruntun: jumlah hari aktif berurutan sampai hari ini (atau kemarin bila hari ini belum aktif). */
  getStreak(profile) {
    const days = profile.activeDays || {};
    const cursor = new Date();
    if (!days[KebunQu.dateKey(cursor)]) cursor.setDate(cursor.getDate() - 1);
    let count = 0;
    while (days[KebunQu.dateKey(cursor)]) {
      count++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  },

  getRank(bloom) {
    const all = KebunQu.SURAHS.length;
    let rank = this.RANKS[0];
    this.RANKS.forEach((r) => {
      if (bloom >= (r.all ? all : r.min)) rank = r;
    });
    return rank;
  },

  getSummary(profile) {
    let bloom = 0;
    let planted = 0;
    let lancar = 0;
    let thirsty = 0;
    KebunQu.SURAHS.forEach((s) => {
      const st = this.getSurahStats(profile, s);
      if (st.isComplete) bloom++;
      if (st.stage !== "seed") planted++;
      if (st.isThirsty) thirsty++;
      lancar += st.lancar;
    });
    return {
      bloom,
      planted,
      lancar,
      thirsty,
      stars: Math.floor(lancar / this.STAR_EVERY_AYAHS) + (profile.gameStars || 0),
      streak: this.getStreak(profile),
      rank: this.getRank(bloom),
      totalSurahs: KebunQu.SURAHS.length,
      totalAyahs: KebunQu.SURAHS.reduce((sum, s) => sum + s.ayahs, 0)
    };
  },

  /** Saran satu langkah untuk hari ini: siram yang haus > lanjutkan > tanam baru (mulai An-Nas) > ulangi. */
  pickFocus(profile) {
    const items = KebunQu.SURAHS.map((s) => ({
      surah: s,
      stats: this.getSurahStats(profile, s),
      rec: profile.progress[s.number]
    }));
    const last = (it) => (it.rec && it.rec.lastReviewed) || 0;

    const thirsty = items.filter((i) => i.stats.isThirsty).sort((a, b) => last(a) - last(b));
    if (thirsty.length) {
      const s = thirsty[0].surah;
      return { surah: s, title: `Siram ${s.name}`, sub: `Murajaah dulu, mulai dari ${s.name}` };
    }

    const going = items.filter((i) => i.stats.stage === "sprout" || i.stats.stage === "growing").sort((a, b) => last(b) - last(a));
    if (going.length) {
      const s = going[0].surah;
      return { surah: s, title: `Lanjutkan ${s.name}`, sub: `Sudah ${going[0].stats.lancar} dari ${s.ayahs} ayat lancar. Ayo lanjutkan!` };
    }

    const fresh = items.slice().reverse().find((i) => i.stats.stage === "seed"); // urutan An-Nas dulu
    if (fresh) {
      const s = fresh.surah;
      return { surah: s, title: `Tanam ${s.name}`, sub: `Surah baru untuk ditanam (${s.ayahs} ayat)` };
    }

    const oldest = items.slice().sort((a, b) => last(a) - last(b))[0];
    return { surah: oldest.surah, title: `Ulangi ${oldest.surah.name}`, sub: "Semua tanamanmu sudah mekar! Ulangi supaya tetap segar." };
  },

  pickStory(focus) {
    const stories = KebunQu.STORIES;
    if (focus && focus.surah) {
      const match = stories.find((st) => {
        const m = /\((\d+)\)/.exec(st.surah);
        return m && Number(m[1]) === focus.surah.number;
      });
      if (match) return match;
    }
    return stories[Math.floor(Date.now() / 86400000) % stories.length];
  },

  /* ---------- Tanaman SVG ---------- */

  renderPlantSVG(stage, isThirsty, index) {
    const colors = ["#ec4899", "#f59e0b", "#8b5cf6", "#ef4444", "#06b6d4", "#f97316"];
    const flowerColor = colors[index % colors.length];
    const animClass = isThirsty ? "plant-thirsty" : (stage !== "seed" ? "plant-healthy" : "");

    if (stage === "seed") {
      return `
        <svg viewBox="0 0 80 80" class="w-16 h-16 mx-auto" aria-hidden="true">
          <ellipse cx="40" cy="66" rx="26" ry="7" fill="#92400e" opacity="0.35"/>
          <circle cx="40" cy="60" r="6" fill="#78350f"/>
          <path d="M38 56 Q40 52 42 56" stroke="#a16207" stroke-width="2" fill="none"/>
        </svg>`;
    }
    if (stage === "sprout") {
      return `
        <svg viewBox="0 0 80 80" class="w-16 h-16 mx-auto ${animClass}" aria-hidden="true">
          <ellipse cx="40" cy="68" rx="26" ry="7" fill="#92400e" opacity="0.35"/>
          <path d="M40 66 Q40 50 40 44" stroke="#16a34a" stroke-width="4" stroke-linecap="round"/>
          <path d="M40 50 Q28 42 26 50 Q32 56 40 52" fill="#22c55e"/>
          <path d="M40 46 Q52 38 54 46 Q48 52 40 48" fill="#4ade80"/>
        </svg>`;
    }
    if (stage === "growing") {
      return `
        <svg viewBox="0 0 80 80" class="w-16 h-16 mx-auto ${animClass}" aria-hidden="true">
          <ellipse cx="40" cy="68" rx="26" ry="7" fill="#92400e" opacity="0.35"/>
          <path d="M40 66 Q38 44 40 28" stroke="#15803d" stroke-width="5" stroke-linecap="round"/>
          <path d="M40 52 Q24 44 22 52 Q30 60 40 54" fill="#16a34a"/>
          <path d="M40 42 Q56 34 58 42 Q50 50 40 44" fill="#22c55e"/>
          <circle cx="40" cy="25" r="7" fill="#86efac"/>
        </svg>`;
    }
    return `
      <svg viewBox="0 0 80 80" class="w-16 h-16 mx-auto ${animClass}" aria-hidden="true">
        <ellipse cx="40" cy="68" rx="26" ry="7" fill="#92400e" opacity="0.35"/>
        <path d="M40 66 Q39 42 40 26" stroke="#15803d" stroke-width="5" stroke-linecap="round"/>
        <path d="M40 52 Q23 43 21 52 Q29 60 40 54" fill="#16a34a"/>
        <path d="M40 44 Q57 35 59 44 Q51 52 40 46" fill="#22c55e"/>
        <circle cx="40" cy="16" r="7" fill="${flowerColor}"/>
        <circle cx="31" cy="23" r="7" fill="${flowerColor}"/>
        <circle cx="49" cy="23" r="7" fill="${flowerColor}"/>
        <circle cx="34" cy="32" r="7" fill="${flowerColor}"/>
        <circle cx="46" cy="32" r="7" fill="${flowerColor}"/>
        <circle cx="40" cy="24" r="6" fill="#fde047"/>
      </svg>`;
  },

  /* ---------- Beranda ---------- */

  /**
   * actions: { syncState, go(tab, opts), openSurah(n), openStory(story), openProfile(), simulateDays? }
   * syncState: synced | local | connecting | error | off
   */
  render(container, state, actions) {
    const esc = KebunQu.esc;
    const profile = KebunQu.Storage.getActiveProfile(state);
    const sum = this.getSummary(profile);
    const focus = this.pickFocus(profile);
    const story = this.pickStory(focus);
    const game = this.DAILY_GAMES[Math.floor(Date.now() / 86400000) % this.DAILY_GAMES.length];

    const dotColor = { synced: "bg-emerald-500", local: "bg-amber-400", connecting: "bg-slate-300", error: "bg-rose-500" }[actions.syncState];

    const tile = (go, mode, label, bg, art) => `
      <button data-go="${go}" ${mode ? `data-mode="${mode}"` : ""} class="home-tile tile flex flex-col items-center gap-2">
        <span class="w-full aspect-square rounded-3xl ${bg} flex items-center justify-center card-soft">${art}</span>
        <span class="text-sm font-bold text-ink">${label}</span>
      </button>`;

    const stat = (chipClass, icon, valueHtml, label) => `
      <div class="bg-white rounded-3xl py-3 px-1.5 text-center card-soft flex flex-col items-center">
        <span class="w-11 h-11 rounded-full ${chipClass} flex items-center justify-center text-xl">${icon}</span>
        <span class="font-extrabold text-xl text-ink leading-tight mt-1.5">${valueHtml}</span>
        <span class="text-xs text-slate-500 leading-tight">${label}</span>
      </div>`;

    const cardsHtml = KebunQu.SURAHS_DISPLAY.map((surah, idx) => {
      const stats = this.getSurahStats(profile, surah);
      return `
        <button data-surah="${surah.number}" class="garden-card tile relative bg-white rounded-3xl p-3 text-center card-soft ${stats.isThirsty ? 'ring-2 ring-sky-300' : ''} flex flex-col justify-between">
          ${stats.isThirsty ? `<span class="water-badge absolute -top-2 -right-2 bg-sky-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow">💧 Haus</span>` : ''}
          <div class="text-xs font-bold text-slate-400">#${surah.number}</div>
          ${this.renderPlantSVG(stats.stage, stats.isThirsty, idx)}
          <div class="mt-1">
            <p class="font-bold text-xs sm:text-sm text-ink truncate">${esc(surah.name)}</p>
            <p class="text-xs text-emerald-700 font-semibold">${stats.lancar}/${surah.ayahs} ayat</p>
          </div>
        </button>`;
    }).join("");

    container.innerHTML = `
      <!-- Sapaan + tombol bulat -->
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <p class="text-lg font-semibold text-slate-500">${esc(KebunQu.greeting())},</p>
          <h1 class="font-extrabold text-3xl sm:text-4xl leading-tight text-ink break-words">${esc(profile.name)}, kamu hebat <span aria-hidden="true">🌱</span></h1>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button id="btn-home-garden" aria-label="Lihat kebun tanamanku" class="round-btn">
            <svg viewBox="0 0 24 24" class="w-6 h-6" fill="none" stroke="#5E9A5A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17C5 9 10 5 19 5c0 9-4 14-12 14"/><path d="M5 19c2-4 5-7 9-9"/></svg>
          </button>
          <button id="btn-home-sync" aria-label="Status sinkronisasi" class="round-btn relative">
            <svg viewBox="0 0 24 24" class="w-6 h-6" fill="none" stroke="#6B8FB5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.200 9.600 4.200 4.200 0 0 0 7 18z"/></svg>
            ${dotColor ? `<span class="absolute top-2 right-2 w-2.5 h-2.5 rounded-full ring-2 ring-white ${dotColor}"></span>` : ''}
          </button>
          <button id="btn-home-profile" aria-label="Ganti profil anak" class="w-14 h-14 rounded-full bg-mint text-3xl flex items-center justify-center card-soft">${esc(profile.avatar)}</button>
        </div>
      </div>

      <!-- 4 tombol utama -->
      <div class="grid grid-cols-4 gap-3">
        ${tile("hafalan", "all", "Belajar", "bg-mint", this.ART.belajar)}
        ${tile("hafalan", "murajaah", "Murajaah", "bg-blush", this.ART.murajaah)}
        ${tile("game", "", "Bermain", "bg-lavender", this.ART.bermain)}
        ${tile("kisah", "", "Cerita", "bg-peach", this.ART.cerita)}
      </div>

      <!-- Fokus hari ini -->
      <button id="btn-focus" class="tile w-full text-left bg-mint rounded-[28px] p-5 sm:p-6 card-soft flex items-center justify-between gap-3">
        <span class="block min-w-0">
          <span class="block text-sm font-semibold text-slate-500">Fokus hari ini</span>
          <span class="block font-extrabold text-2xl sm:text-3xl text-ink mt-1">${esc(focus.title)}</span>
          <span class="block text-sm text-slate-500 mt-1">${esc(focus.sub)}</span>
          <span class="mt-4 inline-flex w-12 h-12 rounded-full bg-white items-center justify-center shadow-sm" aria-hidden="true">
            <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="#3A3A2E" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>
          </span>
        </span>
        ${this.ART.focus}
      </button>

      <!-- Statistik -->
      <div class="grid grid-cols-4 gap-3">
        ${stat("chip-yellow", "⭐", sum.stars, "bintang")}
        ${stat("chip-red", "🔥", sum.streak, "hari beruntun")}
        ${stat("chip-green", "🌱", `${sum.planted}<span class="text-sm font-semibold text-slate-400">/${sum.totalSurahs}</span>`, "surah ditanam")}
        ${stat("chip-violet", esc(sum.rank.icon), `<span class="text-base">${esc(sum.rank.name)}</span>`, "pangkat")}
      </div>

      <!-- Untukmu -->
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="font-extrabold text-xl text-ink">Untukmu</h2>
          <button data-go="kisah" class="home-tile text-sm font-semibold text-slate-500">Lihat semua</button>
        </div>
        <button id="btn-story-card" class="tile w-full text-left bg-blush rounded-3xl p-4 flex items-center gap-4 card-soft">
          <span class="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-3xl shrink-0">${story.icon}</span>
          <span class="flex-1 min-w-0">
            <span class="block font-extrabold text-ink leading-snug">${story.title}</span>
            <span class="block text-sm text-slate-500">Cerita · ${story.surah}</span>
          </span>
          <span class="w-11 h-11 rounded-full bg-white flex items-center justify-center shrink-0" aria-hidden="true">
            <svg viewBox="0 0 24 24" class="w-4 h-4" fill="#D96A5A"><path d="M7 4.500v15l12-7.500z"/></svg>
          </span>
        </button>
        <button data-go="game" data-game="${game.id}" class="home-tile tile w-full text-left bg-lavender rounded-3xl p-4 flex items-center gap-4 card-soft">
          <span class="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-3xl shrink-0">${game.icon}</span>
          <span class="flex-1 min-w-0">
            <span class="block font-extrabold text-ink leading-snug">${game.title}</span>
            <span class="block text-sm text-slate-500">Permainan · tanpa waktu, tanpa kalah</span>
          </span>
          <span class="w-11 h-11 rounded-full bg-white flex items-center justify-center shrink-0" aria-hidden="true">
            <svg viewBox="0 0 24 24" class="w-4 h-4" fill="#7A6FD0"><path d="M7 4.500v15l12-7.500z"/></svg>
          </span>
        </button>
      </div>

      <!-- Kebun tanaman -->
      <div id="garden-grid" class="space-y-3 scroll-mt-4">
        <div class="flex items-end justify-between gap-2">
          <h2 class="font-extrabold text-xl text-ink">Kebun Tanamanku</h2>
          <span class="text-sm text-slate-500">${sum.planted} ditanam • ${sum.bloom} mekar</span>
        </div>
        <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
          ${cardsHtml}
        </div>
      </div>

      ${actions.simulateDays ? `
        <button id="btn-simulate-days" class="text-xs bg-amber-200 hover:bg-amber-300 text-amber-900 font-bold px-3 py-1.5 rounded-xl transition">
          ⏩ (Debug) Majukan Waktu 4 Hari
        </button>` : ''}
    `;

    container.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => {
        actions.go(btn.dataset.go, { mode: btn.dataset.mode || undefined, game: btn.dataset.game || undefined });
      });
    });
    container.querySelectorAll(".garden-card").forEach((btn) => {
      btn.addEventListener("click", () => actions.openSurah(parseInt(btn.dataset.surah, 10)));
    });
    container.querySelector("#btn-focus").addEventListener("click", () => actions.openSurah(focus.surah.number));
    container.querySelector("#btn-story-card").addEventListener("click", () => actions.openStory(story));
    container.querySelector("#btn-home-garden").addEventListener("click", () => {
      container.querySelector("#garden-grid").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    container.querySelector("#btn-home-sync").addEventListener("click", () => actions.go("ayah", {}));
    container.querySelector("#btn-home-profile").addEventListener("click", () => actions.openProfile());

    const simBtn = container.querySelector("#btn-simulate-days");
    if (simBtn) simBtn.addEventListener("click", actions.simulateDays);
  }
};
