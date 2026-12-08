window.KebunQu = window.KebunQu || {};

KebunQu.Garden = {
  THIRSTY_THRESHOLD_MS: 3 * 24 * 60 * 60 * 1000, // 3 hari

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

  /** onSimulateDays hanya diberikan pada mode debug (?debug=1); bila kosong tombolnya tidak tampil. */
  render(container, state, onOpenSurah, onSimulateDays) {
    const esc = KebunQu.esc;
    const profile = KebunQu.Storage.getActiveProfile(state);
    const totalSurahs = KebunQu.SURAHS.length;
    const totalAyahs = KebunQu.SURAHS.reduce((sum, s) => sum + s.ayahs, 0);
    let totalBloom = 0;
    let totalLancarAyahs = 0;
    const thirstySurahs = [];

    const cardsHtml = KebunQu.SURAHS.map((surah, idx) => {
      const stats = this.getSurahStats(profile, surah);
      if (stats.isComplete) totalBloom++;
      totalLancarAyahs += stats.lancar;
      if (stats.isThirsty) thirstySurahs.push(surah);

      return `
        <button data-surah="${surah.number}" class="garden-card relative bg-white hover:bg-emerald-50/70 border ${stats.isThirsty ? 'border-amber-400 ring-2 ring-amber-200' : 'border-emerald-100'} rounded-2xl p-3 text-center shadow-sm transition flex flex-col justify-between">
          ${stats.isThirsty ? `<span class="water-badge absolute -top-2 -right-2 bg-sky-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow">💧 Haus</span>` : ''}
          <div class="text-xs font-bold text-slate-400">#${surah.number}</div>
          ${this.renderPlantSVG(stats.stage, stats.isThirsty, idx)}
          <div class="mt-1">
            <p class="font-bold text-xs sm:text-sm text-slate-800 truncate">${esc(surah.name)}</p>
            <p class="text-xs text-emerald-700 font-semibold">${stats.lancar}/${surah.ayahs} ayat</p>
          </div>
        </button>
      `;
    }).join("");

    container.innerHTML = `
      <!-- Banner Ringkasan -->
      <div class="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-3xl p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span class="bg-white/20 text-xs font-bold px-3 py-1 rounded-full">Kebun ${esc(profile.name)}</span>
          <h2 class="font-display font-bold text-2xl mt-2">Assalamu'alaikum, ${esc(profile.name)}! ${esc(profile.avatar)}</h2>
          <p class="text-sm text-emerald-100 mt-0.5">Ayo siram tanaman hafalanmu dengan murajaah hari ini.</p>
        </div>
        <div class="flex gap-3">
          <div class="bg-white/15 backdrop-blur-sm rounded-2xl px-4 py-2.5 text-center">
            <div class="font-display font-bold text-2xl">${totalBloom}<span class="text-sm font-normal">/${totalSurahs}</span></div>
            <div class="text-xs text-emerald-100">Tanaman Mekar</div>
          </div>
          <div class="bg-white/15 backdrop-blur-sm rounded-2xl px-4 py-2.5 text-center">
            <div class="font-display font-bold text-2xl">${totalLancarAyahs}<span class="text-sm font-normal">/${totalAyahs}</span></div>
            <div class="text-xs text-emerald-100">Ayat Lancar</div>
          </div>
        </div>
      </div>

      <!-- Pengingat Murajaah (Tanaman Haus) -->
      ${thirstySurahs.length > 0 ? `
        <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-start gap-3">
            <span class="text-2xl">💧</span>
            <div>
              <h3 class="font-bold text-sky-900 text-sm sm:text-base">Ada ${thirstySurahs.length} Tanaman Haus Butuh Murajaah!</h3>
              <p class="text-xs sm:text-sm text-sky-700">Surah <strong>${thirstySurahs.map(s => esc(s.name)).join(", ")}</strong> sudah lebih dari 3 hari belum diulang.</p>
            </div>
          </div>
          <button data-surah="${thirstySurahs[0].number}" class="garden-card bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs sm:text-sm px-4 py-2 rounded-xl shadow-sm shrink-0">
            Siram Sekarang
          </button>
        </div>
      ` : ''}

      <div class="flex items-center justify-between gap-2">
        <h3 class="font-display font-bold text-lg text-emerald-900">Koleksi ${totalSurahs} Tanaman Juz Amma</h3>
        ${onSimulateDays ? `
          <button id="btn-simulate-days" class="text-xs bg-amber-200 hover:bg-amber-300 text-amber-900 font-bold px-3 py-1.5 rounded-xl transition">
            ⏩ (Debug) Majukan Waktu 4 Hari
          </button>` : ''}
      </div>

      <!-- Grid Tanaman -->
      <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
        ${cardsHtml}
      </div>
    `;

    container.querySelectorAll(".garden-card").forEach(btn => {
      btn.addEventListener("click", () => {
        onOpenSurah(parseInt(btn.dataset.surah, 10));
      });
    });

    const simBtn = container.querySelector("#btn-simulate-days");
    if (simBtn && onSimulateDays) {
      simBtn.addEventListener("click", onSimulateDays);
    }
  }
};
