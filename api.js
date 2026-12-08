window.KebunQu = window.KebunQu || {};

KebunQu.API = {
  sessionCache: {},
  currentAudio: null,
  playingKey: null,
  isLooping: false,
  isSlow: false,

  async fetchSurah(surahNumber) {
    if (this.sessionCache[surahNumber]) {
      return this.sessionCache[surahNumber];
    }
    const url = `https://api.alquran.cloud/v1/surah/${surahNumber}/ar.alafasy`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Gagal terhubung ke server Al-Qur'an online.");
    }
    const json = await response.json();
    if (json.code !== 200 || !json.data) {
      throw new Error("Data surah tidak ditemukan.");
    }
    this.sessionCache[surahNumber] = json.data;
    return json.data;
  },

  stopAudio() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    this.playingKey = null;
  },

  playAyah(audioUrl, key, onStateChange) {
    if (this.playingKey === key && this.currentAudio && !this.currentAudio.paused) {
      this.stopAudio();
      if (onStateChange) onStateChange(null);
      return;
    }

    this.stopAudio();
    const audio = new Audio(audioUrl);
    audio.loop = this.isLooping;
    audio.playbackRate = this.isSlow ? 0.75 : 1.0;

    this.currentAudio = audio;
    this.playingKey = key;
    if (onStateChange) onStateChange(key);

    audio.play().catch(err => {
      console.error("Audio playback error:", err);
      this.stopAudio();
      if (onStateChange) onStateChange(null);
    });

    audio.onended = () => {
      if (!this.isLooping) {
        this.playingKey = null;
        if (onStateChange) onStateChange(null);
      }
    };
  },

  toggleLoop() {
    this.isLooping = !this.isLooping;
    if (this.currentAudio) {
      this.currentAudio.loop = this.isLooping;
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
