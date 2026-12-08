window.KebunQu = window.KebunQu || {};

KebunQu.Storage = {
  KEY: "kebunqu_app",
  FAMILY_KEY: "kebunqu_family",
  db: null,
  unsubscribeCloud: null,
  isSyncingFromCloud: false,
  onRemoteUpdateCallback: null,

  init(onRemoteUpdate) {
    this.onRemoteUpdateCallback = onRemoteUpdate;
    this.db = KebunQu.initFirebase();
    const savedCode = this.getFamilyCode();
    if (this.db && savedCode) {
      this.subscribeToFamily(savedCode);
    }
  },

  isCloudReady() {
    return Boolean(this.db);
  },

  getFamilyCode() {
    return localStorage.getItem(this.FAMILY_KEY) || "";
  },

  getDefaultState() {
    const now = Date.now();
    const fourDaysAgo = now - (4 * 24 * 60 * 60 * 1000);
    return {
      activeProfileId: "p1",
      updatedAt: now,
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
        this.saveLocal(def);
        return def;
      }
      return JSON.parse(raw);
    } catch (e) {
      return this.getDefaultState();
    }
  },

  saveLocal(state) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Gagal menyimpan ke localStorage:", e);
    }
  },

  async save(state) {
    state.updatedAt = Date.now();
    this.saveLocal(state);

    const familyCode = this.getFamilyCode();
    if (this.db && familyCode && !this.isSyncingFromCloud) {
      try {
        await this.db.collection("kebunqu_families").doc(familyCode).set({
          profiles: state.profiles,
          updatedAt: state.updatedAt
        }, { merge: true });
      } catch (err) {
        console.error("Gagal mengirim data ke cloud:", err);
      }
    }
  },

  async connectFamilyCode(rawCode, currentState) {
    const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9-_]/g, "");
    if (!code) throw new Error("Kode keluarga tidak valid.");
    if (!this.db) {
      throw new Error("Konfigurasi Firebase belum diisi di file js/firebase-config.js.");
    }

    const docRef = this.db.collection("kebunqu_families").doc(code);
    const snapshot = await docRef.get();

    if (snapshot.exists && snapshot.data().profiles) {
      // Ambil data keluarga yang sudah ada di cloud
      const cloudData = snapshot.data();
      currentState.profiles = cloudData.profiles;
      currentState.activeProfileId = cloudData.profiles[0]?.id || "p1";
      this.saveLocal(currentState);
    } else {
      // Buat ruang keluarga baru di cloud menggunakan data perangkat saat ini
      await docRef.set({
        profiles: currentState.profiles,
        updatedAt: Date.now()
      });
    }

    localStorage.setItem(this.FAMILY_KEY, code);
    this.subscribeToFamily(code);
    return currentState;
  },

  subscribeToFamily(code) {
    if (this.unsubscribeCloud) {
      this.unsubscribeCloud();
    }
    if (!this.db || !code) return;

    this.unsubscribeCloud = this.db
      .collection("kebunqu_families")
      .doc(code)
      .onSnapshot((doc) => {
        if (!doc.exists) return;
        const data = doc.data();
        if (!data || !data.profiles) return;

        const localState = this.load();
        if (data.updatedAt && data.updatedAt <= (localState.updatedAt || 0)) {
          return;
        }

        this.isSyncingFromCloud = true;
        localState.profiles = data.profiles;
        if (!localState.profiles.some(p => p.id === localState.activeProfileId)) {
          localState.activeProfileId = localState.profiles[0]?.id || "p1";
        }
        localState.updatedAt = data.updatedAt || Date.now();
        this.saveLocal(localState);

        if (this.onRemoteUpdateCallback) {
          this.onRemoteUpdateCallback(localState);
        }
        this.isSyncingFromCloud = false;
      }, (err) => {
        console.error("Listener cloud terputus:", err);
      });
  },

  disconnectFamily() {
    if (this.unsubscribeCloud) {
      this.unsubscribeCloud();
      this.unsubscribeCloud = null;
    }
    localStorage.removeItem(this.FAMILY_KEY);
  },

  getActiveProfile(state) {
    return state.profiles.find(p => p.id === state.activeProfileId) || state.profiles[0];
  }
};
