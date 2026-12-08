window.KebunQu = window.KebunQu || {};

KebunQu.Stories = {
  render(container) {
    const cardsHtml = KebunQu.STORIES.map(story => `
      <button data-id="${story.id}" class="story-card bg-slate-800 hover:bg-slate-700 text-amber-50 border border-slate-700 rounded-3xl p-4 text-left shadow-md transition flex items-start gap-3.5">
        <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0" style="background-color: ${story.theme}33">
          ${story.icon}
        </div>
        <div>
          <span class="text-[11px] font-bold text-amber-300">${story.surah}</span>
          <h3 class="font-display font-bold text-base text-white leading-snug">${story.title}</h3>
          <p class="text-xs text-slate-300 line-clamp-2 mt-1">${story.summary}</p>
        </div>
      </button>
    `).join("");

    container.innerHTML = `
      <div class="bg-gradient-to-r from-slate-800 to-indigo-950 text-amber-50 rounded-3xl p-5 shadow-md flex items-center justify-between gap-4">
        <div>
          <span class="bg-amber-400/20 text-amber-300 text-xs font-bold px-3 py-1 rounded-full">🌙 Mode Baca Sebelum Tidur</span>
          <h2 class="font-display font-bold text-2xl text-white mt-2">27 Kisah Surah Juz Amma</h2>
          <p class="text-xs sm:text-sm text-slate-300 mt-0.5">Bacakan kisah hikmah bersama Ayah & Bunda sebelum terlelap.</p>
        </div>
        <div class="text-4xl hidden sm:block">✨📖</div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        ${cardsHtml}
      </div>
    `;

    container.querySelectorAll(".story-card").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.dataset.id, 10);
        const story = KebunQu.STORIES.find(s => s.id === id);
        if (story) this.openModal(story);
      });
    });
  },

  openModal(story) {
    const modal = document.getElementById("modal-story");
    const content = document.getElementById("modal-story-content");

    content.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="bg-amber-400/20 text-amber-300 text-xs font-bold px-3 py-1 rounded-full">${story.surah}</span>
        <button id="btn-close-story" class="text-slate-400 hover:text-white text-2xl leading-none">&times;</button>
      </div>

      <!-- Night Illustration SVG -->
      <div class="rounded-2xl overflow-hidden bg-slate-900 border border-slate-700 p-4 text-center relative">
        <svg viewBox="0 0 300 110" class="w-full h-28 mx-auto">
          <circle cx="40" cy="25" r="2" fill="#fde047"/>
          <circle cx="95" cy="18" r="1.5" fill="#fde047"/>
          <circle cx="240" cy="22" r="2" fill="#fde047"/>
          <circle cx="270" cy="40" r="1.5" fill="#fde047"/>
          <path d="M255 15 A14 14 0 1 0 272 32 A11 11 0 1 1 255 15 Z" fill="#fef08a"/>
          <ellipse cx="150" cy="105" rx="140" ry="22" fill="${story.theme}" opacity="0.25"/>
        </svg>
        <div class="text-5xl -mt-20 mb-2">${story.icon}</div>
      </div>

      <h3 class="font-display font-bold text-2xl text-amber-200">${story.title}</h3>
      <p class="text-sm sm:text-base text-slate-200 leading-relaxed">${story.summary}</p>

      <div class="bg-amber-400/10 border border-amber-400/30 rounded-2xl p-4">
        <p class="text-xs font-bold text-amber-300 uppercase tracking-wide">🌟 Hikmah Untuk Si Kecil</p>
        <p class="text-sm text-amber-100 mt-1">${story.moral}</p>
      </div>

      <button id="btn-done-story" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-2xl transition">
        Tutup & Selamat Tidur 🌙
      </button>
    `;

    modal.classList.remove("hidden");
    modal.classList.add("flex");

    const close = () => {
      modal.classList.add("hidden");
      modal.classList.remove("flex");
    };

    content.querySelector("#btn-close-story").addEventListener("click", close);
    content.querySelector("#btn-done-story").addEventListener("click", close);
  }
};
