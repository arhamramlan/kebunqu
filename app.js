document.addEventListener("DOMContentLoaded", () => {
  let state = KebunQu.Storage.load();
  let activeTab = "kebun";

  const views = {
    kebun: document.getElementById("view-kebun"),
    hafalan: document.getElementById("view-hafalan"),
    game: document.getElementById("view-game"),
    kisah: document.getElementById("view-kisah")
  };

  function saveState() {
    KebunQu.Storage.save(state);
    updateHeaderProfile();
  }

  function updateHeaderProfile() {
    const profile = KebunQu.Storage.getActiveProfile(state);
    document.getElementById("current-avatar").textContent = profile.avatar;
    document.getElementById("current-profile-name").textContent = profile.name;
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

  // Profile Modal Logic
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
        saveState();
        modalProfile.classList.add("hidden");
        modalProfile.classList.remove("flex");
        renderCurrentTab();
      });
    });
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

  // Init
  updateHeaderProfile();
  switchTab("kebun");
});
