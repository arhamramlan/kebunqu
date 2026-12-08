window.KebunQu = window.KebunQu || {};

KebunQu.API = {
  BASE_URL: "https://api.alquran.cloud/v1",
  TEXT_EDITION: "quran-uthmani",
  AUDIO_EDITION: "ar.alafasy",
  TIMEOUT_MS: 12000,
  MAX_ATTEMPTS: 3,

  sessionCache: {},
  pending: {},
  currentAudio: null,
  playingKey: null,
  queue: null,
  queueIndex: 0,
  isLooping: false,
  isSlow: false,

  /* ---------- Data surah ---------- */

  getCached(surahNumber) {
    return this.sessionCache[surahNumber] || null;
  },

  fetchSurah(surahNumber) {
    if (this.sessionCache[surahNumber]) return Promise.resolve(this.sessionCache[surahNumber]);
    if (this.pending[surahNumber]) return this.pending[surahNumber];
    const p = this._fetchWithRetry(surahNumber)
      .then((data) => {
        this.sessionCache[surahNumber] = data;
        return data;
      })
      .finally(() => {
        delete this.pending[surahNumber];
      });
    this.pending[surahNumber] = p;
    return p;
  },

  _error(message, retryable) {
    const err = new Error(message);
    err.retryable = Boolean(retryable);
    err.userFacing = true;
    return err;
  },

  async _fetchWithRetry(surahNumber) {
    let lastErr;
    for (let attempt = 1; attempt <= this.MAX_ATTEMPTS; attempt++) {
      try {
        return await this._fetchOnce(surahNumber);
      } catch (err) {
        lastErr = err;
        if (!err.retryable) break;
        if (attempt < this.MAX_ATTEMPTS) {
          await new Promise((resolve) => setTimeout(resolve, 700 * attempt));
        }
      }
    }
    throw lastErr;
  },

  async _fetchOnce(surahNumber) {
    // Satu permintaan, dua edisi: teks Uthmani + audio Alafasy.
    const url = `${this.BASE_URL}/surah/${surahNumber}/editions/${this.TEXT_EDITION},${this.AUDIO_EDITION}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.TIMEOUT_MS);
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) {
        throw this._error(
          `Server Al-Qur'an sedang bermasalah (kode ${response.status}).`,
          response.status >= 500 || response.status === 429
        );
      }
      const json = await response.json();
      return this._parse(json, surahNumber);
    } catch (err) {
      if (err.userFacing) throw err;
      if (err.name === "AbortError") {
        throw this._error("Server terlalu lama merespons. Coba lagi sebentar lagi.", true);
      }
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        throw this._error("Perangkat sedang tidak terhubung ke internet.", true);
      }
      throw this._error("Gagal terhubung ke server Al-Qur'an.", true);
    } finally {
      clearTimeout(timer);
    }
  },

  _parse(json, surahNumber) {
    if (!json || json.code !== 200 || !Array.isArray(json.data)) {
      throw this._error("Data surah tidak ditemukan.", false);
    }
    const byId = (id) => json.data.find((d) => d && d.edition && d.edition.identifier === id);
    const textEd = byId(this.TEXT_EDITION);
    const audioEd = byId(this.AUDIO_EDITION);
    const valid = textEd && audioEd &&
      Array.isArray(textEd.ayahs) && Array.isArray(audioEd.ayahs) &&
      textEd.ayahs.length > 0 && textEd.ayahs.length === audioEd.ayahs.length &&
      textEd.ayahs.every((a, i) => a.numberInSurah === audioEd.ayahs[i].numberInSurah && typeof audioEd.ayahs[i].audio === "string");
    if (!valid) {
      throw this._error("Data surah dari server tidak lengkap.", false);
    }
    const ayahs = textEd.ayahs.map((a, i) => ({
      number: a.number,
      numberInSurah: a.numberInSurah,
      text: this.cleanAyahText(a.text, surahNumber, a.numberInSurah),
      audio: audioEd.ayahs[i].audio.replace(/^http:\/\//, "https://")
    }));
    return { number: surahNumber, name: textEd.englishName || "", ayahs };
  },

  /**
   * Beberapa edisi menempelkan basmalah di depan ayat 1 setiap surah (kecuali Al-Fatihah & At-Taubah).
   * Untuk hafalan anak, basmalah dibuang dari ayat 1 (ditampilkan terpisah di layar).
   */
  cleanAyahText(text, surahNumber, numberInSurah) {
    const original = String(text || "");
    if (numberInSurah !== 1 || surahNumber === 1 || surahNumber === 9) return original;
    const words = original.trim().split(/\s+/);
    const bare = (w) => w.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "");
    if (words.length > 4 && bare(words[0]) === "بسم") {
      return words.slice(4).join(" ");
    }
    return original;
  },

  /* ---------- Audio ---------- */

  _halt() {
    if (this.currentAudio) {
      const a = this.currentAudio;
      a.onended = null;
      a.onerror = null;
      a.pause();
      this.currentAudio = null;
    }
    this.playingKey = null;
  },

  stopAudio() {
    this.queue = null;
    this.queueIndex = 0;
    this._halt();
  },

  _start(url, key, onStateChange) {
    this._halt();
    const audio = new Audio(url);
    audio.loop = this.isLooping && !this.queue;
    audio.playbackRate = this.isSlow ? 0.75 : 1.0;

    this.currentAudio = audio;
    this.playingKey = key;
    if (onStateChange) onStateChange(key);

    audio.onended = () => {
      if (this.currentAudio !== audio) return;
      if (this.queue) {
        this._next(onStateChange);
        return;
      }
      this._halt();
      if (onStateChange) onStateChange(null);
    };

    audio.onerror = () => {
      if (this.currentAudio !== audio) return;
      this.stopAudio();
      if (onStateChange) onStateChange(null);
      KebunQu.toast("Audio gagal dimuat. Periksa koneksi internet ya.", "error");
    };

    audio.play().catch((err) => {
      if (this.currentAudio !== audio) return; // dihentikan sengaja / diganti audio lain
      console.error("Audio playback error:", err);
      this.stopAudio();
      if (onStateChange) onStateChange(null);
      KebunQu.toast(
        err && err.name === "NotAllowedError"
          ? "Ketuk tombol putar sekali lagi ya."
          : "Audio gagal diputar. Periksa koneksi internet ya.",
        "error"
      );
    });
  },

  playAyah(audioUrl, key, onStateChange) {
    if (this.playingKey === key && this.currentAudio && !this.currentAudio.paused) {
      this.stopAudio();
      if (onStateChange) onStateChange(null);
      return;
    }
    this.queue = null;
    this._start(audioUrl, key, onStateChange);
  },

  /** Putar beberapa ayat berurutan. items: [{ url, key }]. Tekan lagi untuk berhenti. */
  playQueue(items, onStateChange) {
    if (this.queue) {
      this.stopAudio();
      if (onStateChange) onStateChange(null);
      return;
    }
    if (!items.length) return;
    this.queue = items.slice();
    this.queueIndex = 0;
    this._start(items[0].url, items[0].key, onStateChange);
  },

  _next(onStateChange) {
    this.queueIndex++;
    if (!this.queue || this.queueIndex >= this.queue.length) {
      this.stopAudio();
      if (onStateChange) onStateChange(null);
      return;
    }
    const item = this.queue[this.queueIndex];
    this._start(item.url, item.key, onStateChange);
  },

  toggleLoop() {
    this.isLooping = !this.isLooping;
    if (this.currentAudio) {
      this.currentAudio.loop = this.isLooping && !this.queue;
    }
    return this.isLooping;
  },

  toggleSlow() {
    this.isSlow = !this.isSlow;
    if (this.currentAudio) {
      this.currentAudio.playbackRate = this.isSlow ? 0.75 : 1.0;
    }
    return this.isSlow;
  }
};
