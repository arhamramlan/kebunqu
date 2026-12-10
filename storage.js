window.KebunQu = window.KebunQu || {};

/**
 * Model data cloud:
 *   kebunqu_families/{kode}                  -> { createdAt }
 *   kebunqu_families/{kode}/profiles/{id}    -> { name, avatar, order, progress }
 * Setiap setoran ditulis sebagai patch (merge) pada satu profil saja, sehingga dua
 * perangkat yang menyetor bersamaan tidak saling menimpa seluruh data.
 */
KebunQu.Storage = {
  KEY: "kebunqu_app",
  FAMILY_KEY: "kebunqu_family",
  AVATARS: ["👧", "👦", "🧕", "🧒"],
  STATUSES: ["lancar", "dibantu", "belum"],
  MAX_NAME_LENGTH: 30,
  MIN_CODE_LENGTH: 16,
  MAX_CODE_LENGTH: 64,

  db: null,
  status: "off", // off | connecting | ready | error
  authPromise: null,
  unsubscribeCloud: null,
  onRemoteUpdate: null,
  onStatusChange: null,

  /* ---------- Inisialisasi ---------- */

  init(onRemoteUpdate, onStatusChange) {
    this.onRemoteUpdate = onRemoteUpdate;
    this.onStatusChange = onStatusChange;
    this.db = KebunQu.initFirebase();
    if (!this.db) {
      this.status = "off";
      return;
    }
    this.status = "connecting";
    this.authPromise = firebase.auth().signInAnonymously()
      .then(() => {
        this._setStatus("ready");
        const code = this.getFamilyCode();
        if (!code) return;
        if (!this.isValidCode(code)) {
          this.disconnectFamily();
          KebunQu.toast("Kode Keluarga lama tidak lagi didukung. Buat Kode Keluarga baru di menu Profil.", "error");
          this._setStatus("ready");
          return;
        }
        this.subscribeToFamily(code);
      })
      .catch((err) => {
        console.error("Gagal login anonim Firebase:", err);
        this._setStatus("error");
      });
  },

  _setStatus(status) {
    this.status = status;
    if (this.onStatusChange) this.onStatusChange(status);
  },

  async _ensureReady() {
    if (!this.db) throw new Error("Sinkronisasi belum dikonfigurasi.");
    await this.authPromise;
    if (this.status !== "ready") {
      throw new Error("Sinkronisasi belum siap. Periksa koneksi internet lalu muat ulang halaman.");
    }
  },

  _friendlyError(err) {
    const code = err && err.code;
    if (code === "permission-denied") {
      return "Akses ditolak server. Pastikan Security Rules sudah dipasang dan Anonymous Auth aktif.";
    }
    if (code === "unavailable" || code === "deadline-exceeded") {
      return "Tidak bisa terhubung ke server. Periksa koneksi internet.";
    }
    return (err && err.message) || "Terjadi kesalahan tak terduga.";
  },

  isCloudReady() {
    return this.status === "ready";
  },

  /* ---------- Kode keluarga ---------- */

  getFamilyCode() {
    try {
      return localStorage.getItem(this.FAMILY_KEY) || "";
    } catch (e) {
      return "";
    }
  },

  _setFamilyCode(code) {
    try {
      localStorage.setItem(this.FAMILY_KEY, code);
    } catch (e) {
      console.warn("Gagal menyimpan kode keluarga:", e);
    }
  },

  /** Kode acak 16 karakter (~80 bit), mis. KBQ-7H2K-9XMA-4TQW-PD6E. */
  generateCode() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 karakter, tanpa I/O/0/1
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    const chars = Array.from(bytes, (b) => alphabet[b % 32]); // 256 habis dibagi 32 -> tanpa bias
    return "KBQ-" + [0, 4, 8, 12].map((i) => chars.slice(i, i + 4).join("")).join("-");
  },

  normalizeCode(raw) {
    return String(raw || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
  },

  isValidCode(code) {
    return code.length >= this.MIN_CODE_LENGTH && code.length <= this.MAX_CODE_LENGTH && /^[A-Z0-9-]+$/.test(code);
  },

  _familyRef(code) {
    return this.db.collection("kebunqu_families").doc(code);
  },

  _profileRef(code, profileId) {
    return this._familyRef(code).collection("profiles").doc(profileId);
  },

  async createFamily(state) {
    try {
      await this._ensureReady();
      const code = this.generateCode();
      const famRef = this._familyRef(code);
      const batch = this.db.batch();
      batch.set(famRef, { createdAt: Date.now() });
      state.profiles.forEach((p) => {
        batch.set(famRef.collection("profiles").doc(p.id), this._profileToCloud(p));
      });
      await batch.commit();
      this._setFamilyCode(code);
      this.subscribeToFamily(code);
      return code;
    } catch (err) {
      throw new Error(this._friendlyError(err));
    }
  },

  /**
   * Hubungkan ke kode yang sudah ada. confirmReplace(jumlahProfilCloud) dipanggil bila
   * perangkat ini sudah punya profil dan akan diganti data cloud; kembalikan false untuk batal.
   * Hasil: state (diubah di tempat) atau null bila dibatalkan.
   */
  async joinFamily(rawCode, state, confirmReplace) {
    const code = this.normalizeCode(rawCode);
    if (!this.isValidCode(code)) {
      throw new Error("Kode Keluarga tidak valid. Kode dibuat otomatis oleh aplikasi dan berisi minimal 16 karakter.");
    }
    try {
      await this._ensureReady();
      const famRef = this._familyRef(code);
      const famSnap = await famRef.get();
      if (!famSnap.exists) {
        throw new Error("Kode Keluarga tidak ditemukan. Periksa kembali kodenya ya.");
      }
      const snap = await famRef.collection("profiles").get();
      const cloudProfiles = this._docsToProfiles(snap);

      if (cloudProfiles.length === 0) {
        // Ruang keluarga masih kosong: unggah profil perangkat ini.
        if (state.profiles.length) {
          const batch = this.db.batch();
          state.profiles.forEach((p) => {
            batch.set(famRef.collection("profiles").doc(p.id), this._profileToCloud(p));
          });
          await batch.commit();
        }
      } else {
        if (state.profiles.length && confirmReplace && !(await confirmReplace(cloudProfiles.length))) {
          return null;
        }
        state.profiles = cloudProfiles;
        if (!cloudProfiles.some((p) => p.id === state.activeProfileId)) {
          state.activeProfileId = cloudProfiles[0].id;
        }
      }

      this.saveLocal(state);
      this._setFamilyCode(code);
      this.subscribeToFamily(code);
      return state;
    } catch (err) {
      throw new Error(this._friendlyError(err));
    }
  },

  subscribeToFamily(code) {
    if (this.unsubscribeCloud) {
      this.unsubscribeCloud();
      this.unsubscribeCloud = null;
    }
    if (!this.db || !code) return;

    this.unsubscribeCloud = this._familyRef(code).collection("profiles").onSnapshot(
      (snap) => {
        if (snap.metadata.fromCache && snap.empty) return;
        // Perubahan dari perangkat ini (hasPendingWrites) tidak perlu merender ulang layar.
        const remoteChanged = snap.docChanges().some((c) => !c.doc.metadata.hasPendingWrites);
        if (this.onRemoteUpdate) this.onRemoteUpdate(this._docsToProfiles(snap), remoteChanged);
      },
      (err) => {
        console.error("Listener cloud terputus:", err);
        KebunQu.toast(this._friendlyError(err), "error");
      }
    );
  },

  disconnectFamily() {
    if (this.unsubscribeCloud) {
      this.unsubscribeCloud();
      this.unsubscribeCloud = null;
    }
    try {
      localStorage.removeItem(this.FAMILY_KEY);
    } catch (e) { /* abaikan */ }
  },

  /* ---------- Sanitasi data (lokal maupun dari cloud) ---------- */

  sanitizeProfile(id, data) {
    data = data || {};
    const name = typeof data.name === "string" ? data.name.trim().slice(0, this.MAX_NAME_LENGTH) : "";
    const avatar = this.AVATARS.includes(data.avatar) ? data.avatar : this.AVATARS[3];
    const progress = {};
    const src = data.progress && typeof data.progress === "object" ? data.progress : {};
    Object.keys(src).forEach((key) => {
      const surahNum = Number(key);
      const rec = src[key];
      if (!Number.isInteger(surahNum) || surahNum < 78 || surahNum > 114 || !rec || typeof rec !== "object") return;
      const ayahs = {};
      const rawAyahs = rec.ayahs && typeof rec.ayahs === "object" ? rec.ayahs : {};
      Object.keys(rawAyahs).forEach((a) => {
        if (Number.isInteger(Number(a)) && this.STATUSES.includes(rawAyahs[a])) ayahs[a] = rawAyahs[a];
      });
      progress[surahNum] = { ayahs, lastReviewed: Number(rec.lastReviewed) || 0 };
    });
    // Hari aktif (untuk "hari beruntun"): hanya format YYYY-MM-DD, simpan 60 hari terakhir.
    const activeDays = {};
    const rawDays = data.activeDays && typeof data.activeDays === "object" ? data.activeDays : {};
    Object.keys(rawDays)
      .filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && rawDays[k] === true)
      .sort()
      .slice(-60)
      .forEach((k) => { activeDays[k] = true; });
    const gameStars = Number.isInteger(data.gameStars) && data.gameStars > 0 && data.gameStars < 1000000 ? data.gameStars : 0;
    return { id: String(id), name: name || "Anak", avatar, order: Number(data.order) || 0, progress, activeDays, gameStars };
  },

  _docsToProfiles(snap) {
    return snap.docs
      .map((d) => this.sanitizeProfile(d.id, d.data()))
      .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
  },

  _profileToCloud(p) {
    return { name: p.name, avatar: p.avatar, order: p.order || 0, progress: p.progress || {}, activeDays: p.activeDays || {}, gameStars: p.gameStars || 0 };
  },

  /* ---------- Penyimpanan lokal ---------- */

  getDefaultState() {
    return { activeProfileId: null, profiles: [] };
  },

  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (!raw) return this.getDefaultState();
      const parsed = JSON.parse(raw);
      const profiles = Array.isArray(parsed.profiles)
        ? parsed.profiles.map((p, i) => {
            const clean = this.sanitizeProfile((p && p.id) || "p" + i, p);
            if (!clean.order) clean.order = i;
            return clean;
          })
        : [];
      const activeProfileId = profiles.some((p) => p.id === parsed.activeProfileId)
        ? parsed.activeProfileId
        : (profiles[0] ? profiles[0].id : null);
      return { activeProfileId, profiles };
    } catch (e) {
      return this.getDefaultState();
    }
  },

  saveLocal(state) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify({
        activeProfileId: state.activeProfileId,
        profiles: state.profiles
      }));
    } catch (e) {
      console.warn("Gagal menyimpan ke localStorage:", e);
    }
  },

  getActiveProfile(state) {
    return state.profiles.find((p) => p.id === state.activeProfileId) || state.profiles[0] || null;
  },

  /* ---------- Operasi data (lokal + cloud) ---------- */

  async _cloudWrite(profileId, data) {
    const code = this.getFamilyCode();
    if (!this.db || !code) return;
    await this.authPromise;
    if (this.status !== "ready") return;
    try {
      await this._profileRef(code, profileId).set(data, { merge: true });
    } catch (err) {
      console.error("Gagal mengirim data ke cloud:", err);
      KebunQu.toast("Gagal menyimpan ke cloud. Progres tetap tersimpan di perangkat ini.", "error");
    }
  },

  async _cloudDelete(profileId) {
    const code = this.getFamilyCode();
    if (!this.db || !code) return;
    await this.authPromise;
    if (this.status !== "ready") return;
    try {
      await this._profileRef(code, profileId).delete();
    } catch (err) {
      console.error("Gagal menghapus profil di cloud:", err);
      KebunQu.toast("Profil terhapus di perangkat ini, tetapi gagal dihapus di cloud.", "error");
    }
  },

  addProfile(state, { name, avatar }) {
    const cleanName = String(name || "").trim().slice(0, this.MAX_NAME_LENGTH);
    if (!cleanName) return null;
    const profile = {
      id: "p_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: cleanName,
      avatar: this.AVATARS.includes(avatar) ? avatar : this.AVATARS[3],
      order: Date.now(),
      progress: {},
      activeDays: {},
      gameStars: 0
    };
    state.profiles.push(profile);
    state.activeProfileId = profile.id;
    this.saveLocal(state);
    this._cloudWrite(profile.id, this._profileToCloud(profile));
    return profile;
  },

  deleteProfile(state, profileId) {
    state.profiles = state.profiles.filter((p) => p.id !== profileId);
    if (!state.profiles.some((p) => p.id === state.activeProfileId)) {
      state.activeProfileId = state.profiles[0] ? state.profiles[0].id : null;
    }
    this.saveLocal(state);
    this._cloudDelete(profileId);
  },

  /** Catat status satu ayat. Hanya status "lancar" yang memperbarui waktu murajaah. */
  setAyahStatus(state, profile, surahNumber, ayahNumber, status) {
    if (!profile || !this.STATUSES.includes(status)) return;
    const rec = profile.progress[surahNumber] || (profile.progress[surahNumber] = { ayahs: {}, lastReviewed: 0 });
    rec.ayahs[ayahNumber] = status;
    const patch = { ayahs: { [ayahNumber]: status } };
    if (status === "lancar") {
      rec.lastReviewed = Date.now();
      patch.lastReviewed = rec.lastReviewed;
    }
    const write = { progress: { [surahNumber]: patch } };
    if (status !== "belum") this._markActiveToday(profile, write);
    this.saveLocal(state);
    this._cloudWrite(profile.id, write);
  },

  /** "Siram tanaman": tandai murajaah selesai. */
  markReviewed(state, profile, surahNumber) {
    if (!profile) return;
    const rec = profile.progress[surahNumber] || (profile.progress[surahNumber] = { ayahs: {}, lastReviewed: 0 });
    rec.lastReviewed = Date.now();
    const write = { progress: { [surahNumber]: { lastReviewed: rec.lastReviewed } } };
    this._markActiveToday(profile, write);
    this.saveLocal(state);
    this._cloudWrite(profile.id, write);
  },

  /** Tambah bintang hasil bermain. Di cloud memakai increment agar dua perangkat tidak saling menimpa. */
  addGameStars(state, profile, count) {
    const n = Math.max(0, Math.min(3, Math.floor(count)));
    if (!profile || !n) return;
    profile.gameStars = (profile.gameStars || 0) + n;
    this.saveLocal(state);
    if (typeof firebase !== "undefined" && firebase.firestore && firebase.firestore.FieldValue) {
      this._cloudWrite(profile.id, { gameStars: firebase.firestore.FieldValue.increment(n) });
    }
  },

  /** Catat hari ini sebagai hari aktif (setoran lancar/dibantu atau menyiram tanaman). */
  _markActiveToday(profile, write) {
    const key = KebunQu.dateKey(new Date());
    profile.activeDays = profile.activeDays || {};
    profile.activeDays[key] = true;
    write.activeDays = { [key]: true };
  }
};
