window.KebunQu = window.KebunQu || {};

/** Escape teks sebelum disisipkan ke innerHTML / atribut HTML. */
KebunQu.esc = function (value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
};

/** Hanya dipakai mode debug (?debug=1) untuk memajukan jam tampilan tanpa mengubah data. */
KebunQu.debugOffsetMs = 0;

/** Notifikasi ringan pengganti alert(). */
KebunQu.toast = function (message, type) {
  let box = document.getElementById("toast-box");
  if (!box) {
    box = document.createElement("div");
    box.id = "toast-box";
    box.setAttribute("aria-live", "polite");
    box.className = "fixed bottom-20 inset-x-0 z-[60] flex flex-col items-center gap-2 px-4 pointer-events-none";
    document.body.appendChild(box);
  }
  const colors = {
    success: "bg-emerald-600 text-white",
    error: "bg-rose-600 text-white",
    info: "bg-slate-800 text-white"
  };
  const el = document.createElement("div");
  el.className = "pointer-events-auto max-w-sm w-full text-sm font-bold rounded-2xl px-4 py-3 shadow-lg " + (colors[type] || colors.info);
  el.textContent = message;
  box.appendChild(el);
  setTimeout(() => {
    el.style.transition = "opacity .3s";
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 300);
  }, 3500);
};

/** Modal: tutup dengan Escape / klik latar, fokus terkunci di dalam modal, fokus kembali saat ditutup. */
KebunQu.Modal = {
  active: null,
  lastFocus: null,

  focusables(modal) {
    return Array.from(modal.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter((el) => el.offsetParent !== null);
  },

  open(modal) {
    this.lastFocus = document.activeElement;
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    this.active = modal;
    modal.onclick = (e) => {
      if (e.target === modal) this.close(modal);
    };
    const first = this.focusables(modal)[0];
    if (first) first.focus();
  },

  close(modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    if (this.active === modal) this.active = null;
    if (this.lastFocus && document.contains(this.lastFocus)) this.lastFocus.focus();
  }
};

document.addEventListener("keydown", (e) => {
  const modal = KebunQu.Modal.active;
  if (!modal) return;
  if (e.key === "Escape") {
    KebunQu.Modal.close(modal);
    return;
  }
  if (e.key === "Tab") {
    const items = KebunQu.Modal.focusables(modal);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

/** Kunci tanggal lokal "YYYY-MM-DD". */
KebunQu.dateKey = function (date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

KebunQu.greeting = function () {
  const h = new Date().getHours();
  if (h >= 4 && h < 11) return "Selamat pagi";
  if (h >= 11 && h < 15) return "Selamat siang";
  if (h >= 15 && h < 18) return "Selamat sore";
  return "Selamat malam";
};

KebunQu.relativeDays = function (ts) {
  if (!ts) return "belum pernah";
  const days = Math.floor((Date.now() - ts) / 86400000);
  if (days <= 0) return "hari ini";
  if (days === 1) return "kemarin";
  return days + " hari lalu";
};
