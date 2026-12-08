document.addEventListener("DOMContentLoaded", () => {
  let state = KebunQu.Storage.load();
  let activeTab = "kebun";

  const views = {
    kebun: document.getElementById("view-kebun"),
    hafalan: document.getElementById("view-hafalan"),
    game: document.getElementById("view-game"),
    kisah: document.getElementById("view-kisah")
  };

  function updateSyncBadge() {
    const badge = document.getElementById("sync-badge");
    const statusPill = document.getElementById("cloud-status-pill");
    const actionsBox = document.getElementById("family-sync-actions");
    const codeLabel = document.getElementById("active-family-code-label");
    const inputCode = document.getElementById("input-family-code");

    const familyCode = KebunQu.Storage.getFamilyCode();
    const cloudReady = KebunQu.Storage.isCloudReady();

    if (cloudReady && familyCode) {
      badge.textContent = "☁️ Tersinkron";
      badge.className = "text-[10px] font-bold bg-amber-300 text-emerald-950 px-2 py-0.5 rounded-full";
      if (statusPill) {
        statusPill.textContent = "Terhubung";
        statusPill.className = "text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800";
      }
      if (actionsBox) actionsBox.classList.remove("hidden");
      if (codeLabel) codeLabel.textContent = familyCode;
      if (inputCode) inputCode.value = familyCode;
    } else if (cloudReady) {
      badge.textContent = "Lokal";
      badge.className = "text-[10px] font-bold bg-emerald-800 text-emerald-200 px-2 py-0.5 rounded-full";
      if (statusPill) {
        statusPill.textContent = "Siap Disinkron";
        statusPill.className = "text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800";
      }
      if (actionsBox) actionsBox.classList.add("hidden");
    } else {
      badge.textContent = "Mode Lokal";
      badge.className = "text-[10px] font-bold bg-emerald-800 text-emerald-200 px-2 py-0.5 rounded-full";
      if (statusPill) {
        statusPill.textContent = "Firebase Belum Diisi";
        statusPill.className = "text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700";
      }
      if (actionsBox) actionsBox.classList.add("hidden");
    }
  }

  function saveState() {
    KebunQu.Storage.save(state);
    updateHeaderProfile();
  }

  function updateHeaderProfile() {
    const profile = KebunQu.Storage.getActiveProfile(state);
    document.getElementById("current-avatar").textContent = profile.avatar;
    document.getElementById("current-profile-name").textContent = profile.name;
    updateSyncBadge();
  }

  function switchTab(tabName) {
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

  function renderCurrentTab() {
    if (activeTab === "kebun") {
      KebunQu.Garden.render(
        views.kebun,
        state,
        (surahNum) => {
          KebunQu.Hafalan.selectedSurahNumber = surahNum;
          switchTab("hafalan");
        },
        () => {
          const profile = KebunQu.Storage.getActiveProfile(state);
          const fourDaysAgo = Date.now() - (4 * 24 * 60 * 60 * 1000);
          Object.values(profile.progress).forEach(rec => {
            rec.lastReviewed = fourDaysAgo;
          });
          saveState();
          renderCurrentTab();
        }
      );
    } else if (activeTab === "hafalan") {
      KebunQu.Hafalan.render(views.hafalan, state, saveState);
    } else if (activeTab === "game") {
      KebunQu.Games.render(views.game);
    } else if (activeTab === "kisah") {
      KebunQu.Stories.render(views.kisah);
    }
  }

  // Initialize Storage + Cloud Listener
  KebunQu.Storage.init((updatedCloudState) => {
    state = updatedCloudState;
    updateHeaderProfile();
    renderCurrentTab();
  });

  // Navigation listeners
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

  // Profile & Family Sync Modal Logic
  const modalProfile = document.getElementById("modal-profile");
  const profileListEl = document.getElementById("profile-list");

  function renderProfileModal() {
    profileListEl.innerHTML = state.profiles.map(p => {
      const isCurrent = p.id === state.activeProfileId;
      return `
        <button data-id="${p.id}" class="select-profile-btn w-full flex items-center justify-between p-3.5 rounded-2xl border-2 transition ${isCurrent ? 'border-emerald-500 bg-emerald-50' : 'border-slate-100 hover:bg-amber-50'}">
          <div class="flex items-center gap-3">
            <span class="text-2xl">${p.avatar}</span>
            <span class="font-bold text-slate-800">${p.name}</span>
          </div>
          ${isCurrent ? '<span class="text-xs font-bold bg-emerald-600 text-white px-2.5 py-1 rounded-full">Aktif</span>' : ''}
        </button>
      `;
    }).join("");

    profileListEl.querySelectorAll(".select-profile-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.activeProfileId = btn.dataset.id;
        KebunQu.Storage.saveLocal(state);
        updateHeaderProfile();
        modalProfile.classList.add("hidden");
        modalProfile.classList.remove("flex");
        renderCurrentTab();
      });
    });

    updateSyncBadge();
  }

  document.getElementById("btn-open-profile").addEventListener("click", () => {
    renderProfileModal();
    modalProfile.classList.remove("hidden");
    modalProfile.classList.add("flex");
  });

  document.getElementById("btn-close-profile").addEventListener("click", () => {
    modalProfile.classList.add("hidden");
    modalProfile.classList.remove("flex");
  });

  document.getElementById("form-add-profile").addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("new-profile-name");
    const avatarInput = document.getElementById("new-profile-avatar");
    const name = nameInput.value.trim();
    if (!name) return;

    const newProfile = {
      id: "p_" + Date.now(),
      name,
      avatar: avatarInput.value,
      progress: {}
    };
    state.profiles.push(newProfile);
    state.activeProfileId = newProfile.id;
    nameInput.value = "";
    saveState();
    modalProfile.classList.add("hidden");
    modalProfile.classList.remove("flex");
    renderCurrentTab();
  });

  // Form Kode Keluarga (Cloud Sync)
  document.getElementById("form-family-code").addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = document.getElementById("input-family-code");
    const code = input.value.trim();
    if (!code) return;

    try {
      state = await KebunQu.Storage.connectFamilyCode(code, state);
      updateHeaderProfile();
      renderProfileModal();
      renderCurrentTab();
      alert(`Berhasil terhubung ke Kode Keluarga: ${KebunQu.Storage.getFamilyCode()}! Progres kini tersinkron antar perangkat.`);
    } catch (err) {
      alert(err.message);
    }
  });

  document.getElementById("btn-disconnect-family").addEventListener("click", () => {
    KebunQu.Storage.disconnectFamily();
    document.getElementById("input-family-code").value = "";
    updateHeaderProfile();
    renderProfileModal();
  });

  // Init
  updateHeaderProfile();
  switchTab("kebun");
});
