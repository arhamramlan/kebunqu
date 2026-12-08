window.KebunQu = window.KebunQu || {};

KebunQu.Storage = {
  KEY: "kebunqu_app_state_v1",

  getDefaultState() {
    const now = Date.now();
    const fourDaysAgo = now - (4 * 24 * 60 * 60 * 1000);
    return {
      activeProfileId: "p1",
      profiles: [
        {
          id: "p1",
          name: "Kakak Aisyah",
          avatar: "👧",
          progress: {
            112: { ayahs: { 1: "lancar", 2: "lancar", 3: "lancar", 4: "lancar" }, lastReviewed: now },
            113: { ayahs: { 1: "lancar", 2: "lancar", 3: "lancar", 4: "lancar", 5: "lancar" }, lastReviewed: fourDaysAgo },
            114: { ayahs: { 1: "lancar", 2: "lancar", 3: "dibantu", 4: "belum", 5: "belum", 6: "belum" }, lastReviewed: now }
          }
        },
        {
          id: "p2",
          name: "Adik Umar",
          avatar: "👦",
          progress: {
            108: { ayahs: { 1: "lancar", 2: "lancar", 3: "lancar" }, lastReviewed: now }
          }
        }
      ]
    };
  },

  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (!raw) {
        const def = this.getDefaultState();
        this.save(def);
        return def;
      }
      return JSON.parse(raw);
    } catch (e) {
      return this.getDefaultState();
    }
  },

  save(state) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Gagal menyimpan ke localStorage:", e);
    }
  },

  getActiveProfile(state) {
    return state.profiles.find(p => p.id === state.activeProfileId) || state.profiles[0];
  }
};
