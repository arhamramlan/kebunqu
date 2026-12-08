document.addEventListener("DOMContentLoaded", () => {
  const esc = KebunQu.esc;
  const Storage = KebunQu.Storage;
  const DEBUG = new URLSearchParams(window.location.search).get("debug") === "1";

  // state tidak pernah diganti objeknya, hanya diubah isinya (semua modul memegang referensi yang sama)
  const state = Storage.load();
  let activeTab = "kebun";

  const views = {
    kebun: document.getElementById("view-kebun"),
    hafalan: document.getElementById("view-hafalan"),
    game: document.getElementById("view-game"),
    kisah: document.getElementById("view-kisah")
  };

  const modalProfile = document.getElementById("modal-profile");
  const profileListEl = document.getElementById("profile-list");

  const BADGE_BASE = "text-xs font-bold px-2 py-0.5 rounded-full ";
  const PILL_BASE = "text-xs font-bold px-2.5 py-0.5 rounded-full ";

  /* ---------- Header & status sinkronisasi ---------- */

  function updateSyncBadge() {
    const badge = document.getElementById("sync-badge");
    const pill = document.getElementById("cloud-status-pill");
    const connectBox = document.getElementById("family-connect-box");
    const actionsBox = document.getElementById("family-sync-actions");
    const codeLabel = document.getElementById("active-family-code-label");

    const status = Storage.status;
    const familyCode = Storage.getFamilyCode();
    const connected = status === "ready" && Boolean(familyCode);

    let cfg;
    if (connected) {
      cfg = ["☁️ Tersinkron", "bg-amber-300 text-emerald-950", "Terhubung", "bg-emerald-100 text-emerald-800"];
    } else if (status === "ready") {
      cfg = ["Lokal", "bg-emerald-800 text-emerald-200", "Siap Disinkron", "bg-amber-100 text-amber-800"];
    } else if (status === "connecting") {
      cfg = ["Menghubungkan…", "bg-emerald-800 text-emerald-200", "Menghubungkan…", "bg-slate-200 text-slate-700"];
    } else if (status === "error") {
      cfg = ["Mode Lokal", "bg-emerald-800 text-emerald-200", "Gagal Terhubung", "bg-rose-100 text-rose-700"];
    } else {
      cfg = ["Mode Lokal", "bg-emerald-800 text-emerald-200", "Firebase Belum Diisi", "bg-slate-200 text-slate-700"];
    }

    badge.textContent = cfg[0];
    badge.className = BADGE_BASE + cfg[1];
    pill.textContent = cfg[2];
    pill.className = PILL_BASE + cfg[3];

    connectBox.classList.toggle("hidden", connected);
    actionsBox.classList.toggle("hidden", !connected);
    if (connected) codeLabel.textContent = familyCode;

    const canSync = status === "ready";
    ["btn-create-family", "btn-join-family"].forEach((id) => {
      const el = document.getElementById(id);
      el.disabled = !canSync;
      el.classList.toggle("opacity-50", !canSync);
    });
  }

  function updateHeaderProfile() {
    const profile = Storage.getActiveProfile(state);
    document.getElementById("current-avatar").textContent = profile ? profile.avatar : "👤";
    document.getElementById("current-profile-name").textContent = profile ? profile.name : "Belum ada profil";
    updateSyncBadge();
  }

  /* ---------- Navigasi & render tab ---------- */

  function switchTab(tabName) {
    KebunQu.API.stopAudio(); // audio tidak boleh terus berbunyi di tab lain
    KebunQu.Hafalan.cancelPending();
    activeTab = tabName;

    Object.entries(views).forEach(([key, el]) => {
      el.classList.toggle("hidden", key !== tabName);
    });

    document.querySelectorAll(".nav-btn").forEach(btn => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle("text-emerald-600", isActive);
      btn.classList.toggle("font-bold", isActive);
      btn.classList.toggle("text-slate-500", !isActive);
      btn.classList.toggle("font-semibold", !isActive);
    });

    renderCurrentTab();
  }

  function renderOnboarding(container) {
    const options = Storage.AVATARS.map(a => `<option value="${esc(a)}">${esc(a)}</option>`).join("");
    container.innerHTML = `
      <div class="bg-white border border-emerald-100 rounded-3xl p-6 sm:p-8 text-center shadow-sm space-y-4 max-w-lg mx-auto">
        <div class="text-5xl">🌱</div>
        <h2 class="font-display font-bold text-2xl text-emerald-900">Selamat Datang di Kebun Qur'an</h2>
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

  function renderCurrentTab() {
    const needsProfile = activeTab === "kebun" || activeTab === "hafalan";
    if (needsProfile && !Storage.getActiveProfile(state)) {
      renderOnboarding(views[activeTab]);
      return;
    }

    if (activeTab === "kebun") {
      KebunQu.Garden.render(
        views.kebun,
        state,
        (surahNum) => {
          KebunQu.Hafalan.selectedSurahNumber = surahNum;
          switchTab("hafalan");
        },
        DEBUG
          ? () => {
              // Hanya memajukan jam tampilan; tidak mengubah/menyimpan data apa pun.
              KebunQu.debugOffsetMs += 4 * 24 * 60 * 60 * 1000;
              renderCurrentTab();
              KebunQu.toast("Mode debug: waktu dimajukan 4 hari (hanya tampilan, data tidak diubah).", "info");
            }
          : null
      );
    } else if (activeTab === "hafalan") {
      KebunQu.Hafalan.render(views.hafalan, state);
    } else if (activeTab === "game") {
      KebunQu.Games.render(views.game);
    } else if (activeTab === "kisah") {
      KebunQu.Stories.render(views.kisah);
    }
  }

  /** Render ulang akibat perubahan dari perangkat lain, tanpa menghilangkan posisi scroll/fokus. */
  function refreshFromRemote() {
    if (activeTab !== "kebun" && activeTab !== "hafalan") return; // game & kisah tidak bergantung progres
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
    updateHeaderProfile();
    renderCurrentTab();
    KebunQu.toast(`Profil ${profile.name} dibuat. Selamat menanam! 🌱`, "success");
    return true;
  }

  function renderProfileModal() {
    profileListEl.innerHTML = state.profiles.length
      ? state.profiles.map(p => {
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

    profileListEl.querySelectorAll(".select-profile-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.activeProfileId = btn.dataset.id;
        Storage.saveLocal(state);
        updateHeaderProfile();
        KebunQu.Modal.close(modalProfile);
        renderCurrentTab();
      });
    });

    profileListEl.querySelectorAll(".delete-profile-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = state.profiles.find(p => p.id === btn.dataset.id);
        if (!target) return;
        const shared = Storage.getFamilyCode() ? " dari semua perangkat yang terhubung" : "";
        if (!confirm(`Hapus profil "${target.name}" beserta seluruh hafalannya${shared}? Tindakan ini tidak bisa dibatalkan.`)) return;
        Storage.deleteProfile(state, target.id);
        updateHeaderProfile();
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

  document.getElementById("btn-open-profile").addEventListener("click", openProfileModal);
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
    updateHeaderProfile();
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

  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.dataset.tab === "hafalan") {
        KebunQu.Hafalan.selectedSurahNumber = null;
      }
      if (btn.dataset.tab === "game") {
        KebunQu.Games.activeGame = null;
      }
      switchTab(btn.dataset.tab);
    });
  });

  /* ---------- Mulai ---------- */

  Storage.init(
    (profiles, remoteChanged) => {
      state.profiles = profiles;
      if (!profiles.some(p => p.id === state.activeProfileId)) {
        state.activeProfileId = profiles[0] ? profiles[0].id : null;
      }
      Storage.saveLocal(state);
      updateHeaderProfile();
      if (!modalProfile.classList.contains("hidden")) renderProfileModal();
      if (remoteChanged) refreshFromRemote();
    },
    () => {
      updateHeaderProfile();
      if (!modalProfile.classList.contains("hidden")) renderProfileModal();
    }
  );

  updateHeaderProfile();
  switchTab("kebun");
});
