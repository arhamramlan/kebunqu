document.addEventListener("DOMContentLoaded", () => {
  const esc = KebunQu.esc;
  const Storage = KebunQu.Storage;
  const DEBUG = new URLSearchParams(window.location.search).get("debug") === "1";

  // state tidak pernah diganti objeknya, hanya diubah isinya (semua modul memegang referensi yang sama)
  const state = Storage.load();
  let activeTab = "kebun";

  const views = {
    kebun: document.getElementById("view-kebun"),
    game: document.getElementById("view-game"),
    hafalan: document.getElementById("view-hafalan"),
    kisah: document.getElementById("view-kisah"),
    ayah: document.getElementById("view-ayah")
  };

  const modalProfile = document.getElementById("modal-profile");
  const profileListEl = document.getElementById("profile-list");

  const PILL_BASE = "text-xs font-bold px-2.5 py-0.5 rounded-full ";

  /* ---------- Status sinkronisasi ---------- */

  /** synced | local | connecting | error | off */
  function getSyncState() {
    const s = Storage.status;
    if (s === "ready") return Storage.getFamilyCode() ? "synced" : "local";
    return s;
  }

  const SYNC_INFO = {
    synced: ["Terhubung", "bg-emerald-100 text-emerald-800", "Tersinkron antar perangkat"],
    local: ["Siap Disinkron", "bg-amber-100 text-amber-800", "Data hanya di perangkat ini"],
    connecting: ["Menghubungkan…", "bg-slate-200 text-slate-700", "Sedang menghubungkan ke server…"],
    error: ["Gagal Terhubung", "bg-rose-100 text-rose-700", "Sinkronisasi gagal, mode lokal aktif"],
    off: ["Firebase Belum Diisi", "bg-slate-200 text-slate-700", "Mode lokal (Firebase belum diisi)"]
  };

  function updateSyncBadge() {
    const pill = document.getElementById("cloud-status-pill");
    const connectBox = document.getElementById("family-connect-box");
    const actionsBox = document.getElementById("family-sync-actions");
    const codeLabel = document.getElementById("active-family-code-label");

    const sync = getSyncState();
    const info = SYNC_INFO[sync] || SYNC_INFO.off;
    pill.textContent = info[0];
    pill.className = PILL_BASE + info[1];

    const connected = sync === "synced";
    connectBox.classList.toggle("hidden", connected);
    actionsBox.classList.toggle("hidden", !connected);
    if (connected) codeLabel.textContent = Storage.getFamilyCode();

    const canSync = Storage.status === "ready";
    ["btn-create-family", "btn-join-family"].forEach((id) => {
      const el = document.getElementById(id);
      el.disabled = !canSync;
      el.classList.toggle("opacity-50", !canSync);
    });
  }

  /* ---------- Navigasi & render tab ---------- */

  function switchTab(tabName, opts) {
    opts = opts || {};
    KebunQu.API.stopAudio(); // audio tidak boleh terus berbunyi di tab lain
    KebunQu.Hafalan.cancelPending();
    activeTab = tabName;

    if (tabName === "hafalan") {
      if (!opts.keepSurah) KebunQu.Hafalan.selectedSurahNumber = null;
      if (opts.mode) KebunQu.Hafalan.listMode = opts.mode;
      else if (!opts.keepSurah) KebunQu.Hafalan.listMode = "all";
    }
    if (tabName === "game") {
      KebunQu.Games.activeGame = opts.game || null;
    }

    Object.entries(views).forEach(([key, el]) => {
      el.classList.toggle("hidden", key !== tabName);
    });

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle("text-emerald-600", isActive);
      btn.classList.toggle("font-bold", isActive);
      btn.classList.toggle("text-slate-400", !isActive);
      btn.classList.toggle("font-semibold", !isActive);
      if (isActive) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    renderCurrentTab();
    window.scrollTo(0, 0);
  }

  function renderOnboarding(container) {
    const options = Storage.AVATARS.map((a) => `<option value="${esc(a)}">${esc(a)}</option>`).join("");
    container.innerHTML = `
      <div class="bg-white rounded-3xl p-6 sm:p-8 text-center card-soft space-y-4 max-w-lg mx-auto">
        <div class="text-5xl">🌱</div>
        <h2 class="font-extrabold text-2xl text-ink">Selamat Datang di Kebun Qur'an</h2>
        <p class="text-sm text-slate-600">Mulai dengan membuat profil anak pertama. Setiap anak punya kebun hafalannya sendiri.</p>
        <form id="form-onboarding" class="flex gap-2">
          <select id="onboarding-avatar" aria-label="Pilih avatar" class="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-lg">${options}</select>
          <input id="onboarding-name" type="text" maxlength="30" required placeholder="Nama panggilan..." aria-label="Nama panggilan anak" class="flex-1 min-w-0 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-500" />
          <button type="submit" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-sm">Mulai</button>
        </form>
        <button id="btn-onboarding-sync" type="button" class="text-sm font-bold text-sky-700 hover:underline">
          Sudah punya Kode Keluarga? Hubungkan
        </button>
      </div>
    `;

    container.querySelector("#form-onboarding").addEventListener("submit", (e) => {
      e.preventDefault();
      createProfile(
        container.querySelector("#onboarding-name").value,
        container.querySelector("#onboarding-avatar").value
      );
    });
    container.querySelector("#btn-onboarding-sync").addEventListener("click", openProfileModal);
  }

  function renderParentTab(container) {
    const sync = getSyncState();
    const info = SYNC_INFO[sync] || SYNC_INFO.off;

    const cards = state.profiles.map((p) => {
      const s = KebunQu.Garden.getSummary(p);
      const isActive = p.id === state.activeProfileId;
      return `
        <div class="bg-white rounded-3xl p-4 card-soft flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-mint text-3xl flex items-center justify-center shrink-0">${esc(p.avatar)}</div>
          <div class="flex-1 min-w-0">
            <p class="font-extrabold text-lg text-ink truncate">${esc(p.name)}
              ${isActive ? '<span class="ml-1 text-xs font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full align-middle">Aktif</span>' : ''}
            </p>
            <p class="text-sm text-slate-500">${esc(s.rank.icon)} ${esc(s.rank.name)} • ${s.bloom} mekar • ${s.lancar} ayat lancar</p>
            <p class="text-xs text-slate-500">🔥 ${s.streak} hari beruntun${s.thirsty ? ` • 💧 ${s.thirsty} surah perlu diulang` : ''}</p>
          </div>
          <button data-id="${esc(p.id)}" class="btn-open-kebun shrink-0 bg-mint hover:bg-emerald-200 text-emerald-800 font-bold text-sm px-4 py-2 rounded-2xl transition">Buka</button>
        </div>`;
    }).join("");

    container.innerHTML = `
      <div>
        <h2 class="font-extrabold text-3xl text-ink">Ayah & Bunda</h2>
        <p class="text-sm text-slate-500">Pantau perkembangan si kecil dan atur profil serta sinkronisasi antar perangkat.</p>
      </div>

      <div class="space-y-3">
        ${cards || `<p class="bg-white rounded-3xl p-5 text-sm text-slate-500 card-soft">Belum ada profil anak. Tambahkan lewat tombol di bawah.</p>`}
      </div>

      <div class="bg-white rounded-3xl p-5 card-soft space-y-3">
        <div class="flex items-center justify-between gap-2">
          <p class="font-extrabold text-ink">☁️ Sinkronisasi</p>
          <span class="${PILL_BASE}${info[1]}">${esc(info[0])}</span>
        </div>
        <p class="text-sm text-slate-500">${esc(info[2])}.</p>
        <button id="btn-manage-profiles" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-2xl transition">
          Kelola Profil & Sinkronisasi
        </button>
      </div>

      <div class="bg-peach rounded-3xl p-5 space-y-2">
        <p class="font-extrabold text-ink">Cara menyetor hafalan</p>
        <ol class="text-sm text-slate-700 list-decimal pl-5 space-y-1">
          <li>Buka tab <strong>Belajar</strong>, pilih surah, dan dengarkan audionya bersama anak.</li>
          <li>Minta anak membaca per ayat, lalu tandai <strong>Lancar</strong>, <strong>Dibantu</strong>, atau <strong>Belum</strong>.</li>
          <li>Setelah mengulang hafalan, tekan <strong>Selesai Murajaah</strong> agar tanaman kembali segar.</li>
        </ol>
      </div>
    `;

    container.querySelectorAll(".btn-open-kebun").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeProfileId = btn.dataset.id;
        Storage.saveLocal(state);
        switchTab("kebun");
      });
    });
    container.querySelector("#btn-manage-profiles").addEventListener("click", openProfileModal);
  }

  function renderCurrentTab() {
    const needsProfile = activeTab === "kebun" || activeTab === "hafalan";
    if (needsProfile && !Storage.getActiveProfile(state)) {
      renderOnboarding(views[activeTab]);
      return;
    }

    if (activeTab === "kebun") {
      KebunQu.Garden.render(views.kebun, state, {
        syncState: getSyncState(),
        go: switchTab,
        openSurah: (surahNum) => {
          KebunQu.Hafalan.selectedSurahNumber = surahNum;
          switchTab("hafalan", { keepSurah: true });
        },
        openStory: (story) => KebunQu.Stories.openModal(story),
        openProfile: openProfileModal,
        simulateDays: DEBUG
          ? () => {
              // Hanya memajukan jam tampilan; tidak mengubah/menyimpan data apa pun.
              KebunQu.debugOffsetMs += 4 * 24 * 60 * 60 * 1000;
              renderCurrentTab();
              KebunQu.toast("Mode debug: waktu dimajukan 4 hari (hanya tampilan, data tidak diubah).", "info");
            }
          : null
      });
    } else if (activeTab === "hafalan") {
      KebunQu.Hafalan.render(views.hafalan, state);
    } else if (activeTab === "game") {
      KebunQu.Games.render(views.game, { state, goKebun: () => switchTab("kebun") });
    } else if (activeTab === "kisah") {
      KebunQu.Stories.render(views.kisah);
    } else if (activeTab === "ayah") {
      renderParentTab(views.ayah);
    }
  }

  /** Render ulang akibat perubahan data/status, tanpa menghilangkan posisi scroll/fokus. */
  function refreshKeepScroll() {
    if (activeTab !== "kebun" && activeTab !== "hafalan" && activeTab !== "ayah") return; // game & cerita tidak bergantung progres
    const y = window.scrollY;
    if (activeTab === "hafalan" && Storage.getActiveProfile(state)) {
      KebunQu.Hafalan.refresh(views.hafalan, state);
    } else {
      renderCurrentTab();
    }
    window.scrollTo(0, y);
  }

  /* ---------- Profil ---------- */

  function createProfile(name, avatar) {
    const profile = Storage.addProfile(state, { name, avatar });
    if (!profile) return false;
    updateSyncBadge();
    renderCurrentTab();
    KebunQu.toast(`Profil ${profile.name} dibuat. Selamat menanam! 🌱`, "success");
    return true;
  }

  function renderProfileModal() {
    profileListEl.innerHTML = state.profiles.length
      ? state.profiles.map((p) => {
          const isCurrent = p.id === state.activeProfileId;
          return `
            <div class="flex items-center gap-2">
              <button data-id="${esc(p.id)}" class="select-profile-btn flex-1 min-w-0 flex items-center justify-between p-3.5 rounded-2xl border-2 transition ${isCurrent ? 'border-emerald-500 bg-emerald-50' : 'border-slate-100 hover:bg-amber-50'}">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="text-2xl">${esc(p.avatar)}</span>
                  <span class="font-bold text-slate-800 truncate">${esc(p.name)}</span>
                </div>
                ${isCurrent ? '<span class="text-xs font-bold bg-emerald-600 text-white px-2.5 py-1 rounded-full shrink-0">Aktif</span>' : ''}
              </button>
              <button data-id="${esc(p.id)}" aria-label="Hapus profil ${esc(p.name)}" class="delete-profile-btn shrink-0 w-11 h-11 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-lg">🗑️</button>
            </div>
          `;
        }).join("")
      : `<p class="text-sm text-slate-500">Belum ada profil. Tambahkan di bawah.</p>`;

    profileListEl.querySelectorAll(".select-profile-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeProfileId = btn.dataset.id;
        Storage.saveLocal(state);
        KebunQu.Modal.close(modalProfile);
        renderCurrentTab();
      });
    });

    profileListEl.querySelectorAll(".delete-profile-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = state.profiles.find((p) => p.id === btn.dataset.id);
        if (!target) return;
        const shared = Storage.getFamilyCode() ? " dari semua perangkat yang terhubung" : "";
        if (!confirm(`Hapus profil "${target.name}" beserta seluruh hafalannya${shared}? Tindakan ini tidak bisa dibatalkan.`)) return;
        Storage.deleteProfile(state, target.id);
        renderProfileModal();
        renderCurrentTab();
      });
    });

    updateSyncBadge();
  }

  function openProfileModal() {
    renderProfileModal();
    KebunQu.Modal.open(modalProfile);
  }

  document.getElementById("btn-close-profile").addEventListener("click", () => KebunQu.Modal.close(modalProfile));

  document.getElementById("form-add-profile").addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("new-profile-name");
    const avatarInput = document.getElementById("new-profile-avatar");
    if (createProfile(nameInput.value, avatarInput.value)) {
      nameInput.value = "";
      KebunQu.Modal.close(modalProfile);
    }
  });

  /* ---------- Kode Keluarga (sinkronisasi cloud) ---------- */

  function refreshAfterSyncChange() {
    renderProfileModal();
    renderCurrentTab();
  }

  document.getElementById("btn-create-family").addEventListener("click", async (e) => {
    if (!state.profiles.length) {
      KebunQu.toast("Buat profil anak dulu sebelum membuat Kode Keluarga.", "error");
      return;
    }
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      const code = await Storage.createFamily(state);
      refreshAfterSyncChange();
      KebunQu.toast(`Kode Keluarga dibuat: ${code}. Salin dan masukkan di perangkat lain.`, "success");
    } catch (err) {
      KebunQu.toast(err.message, "error");
    } finally {
      btn.disabled = false;
      updateSyncBadge();
    }
  });

  document.getElementById("form-family-code").addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = document.getElementById("input-family-code");
    const code = input.value.trim();
    if (!code) return;

    const btn = document.getElementById("btn-join-family");
    btn.disabled = true;
    try {
      const result = await Storage.joinFamily(code, state, (cloudCount) =>
        confirm(`Kode ditemukan (${cloudCount} profil). Profil dan hafalan di perangkat ini akan DIGANTI dengan data keluarga tersebut. Lanjutkan?`)
      );
      if (!result) return; // dibatalkan pengguna
      input.value = "";
      refreshAfterSyncChange();
      KebunQu.toast("Berhasil terhubung. Progres kini tersinkron antar perangkat.", "success");
    } catch (err) {
      KebunQu.toast(err.message, "error");
    } finally {
      btn.disabled = false;
      updateSyncBadge();
    }
  });

  document.getElementById("btn-copy-family").addEventListener("click", () => {
    const code = Storage.getFamilyCode();
    if (!code) return;
    if (!navigator.clipboard) {
      KebunQu.toast("Salin manual dari kotak kode ya.", "error");
      return;
    }
    navigator.clipboard.writeText(code)
      .then(() => KebunQu.toast("Kode disalin ✅", "success"))
      .catch(() => KebunQu.toast("Gagal menyalin. Salin manual dari kotak kode.", "error"));
  });

  document.getElementById("btn-disconnect-family").addEventListener("click", () => {
    if (!confirm("Putuskan sinkronisasi? Data tetap tersimpan di perangkat ini, tetapi tidak lagi tersinkron.")) return;
    Storage.disconnectFamily();
    refreshAfterSyncChange();
    KebunQu.toast("Sinkronisasi diputuskan.", "info");
  });

  /* ---------- Navigasi bawah ---------- */

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  /* ---------- Mulai ---------- */

  Storage.init(
    (profiles, remoteChanged) => {
      state.profiles = profiles;
      if (!profiles.some((p) => p.id === state.activeProfileId)) {
        state.activeProfileId = profiles[0] ? profiles[0].id : null;
      }
      Storage.saveLocal(state);
      updateSyncBadge();
      if (!modalProfile.classList.contains("hidden")) renderProfileModal();
      if (remoteChanged) refreshKeepScroll();
    },
    () => {
      updateSyncBadge();
      if (!modalProfile.classList.contains("hidden")) renderProfileModal();
      refreshKeepScroll(); // titik status di beranda / kartu sinkronisasi ikut diperbarui
    }
  );

  updateSyncBadge();
  switchTab("kebun");
});
