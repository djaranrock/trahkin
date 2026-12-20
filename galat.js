/* =========================================================
   TrahKin — galat.js
   Penangkap error ringan & notifikasi toast untuk mobile
   ========================================================= */

(function (global) {
  let toastTimer = null;

  function showToast(message, isError = false, duration = 2600) {
    const el = document.getElementById("toastBox");
    if (!el) return;

    el.textContent = message;
    el.classList.toggle("error", Boolean(isError));
    el.hidden = false;

    // Paksa reflow biar transisi CSS tetap jalan
    void el.offsetWidth;
    el.classList.add("show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => {
        if (!el.classList.contains("show")) el.hidden = true;
      }, 240);
    }, duration);
  }

  function lapor(err, konteks = "") {
    const pesan = err && err.message ? err.message : String(err || "Terjadi kesalahan");
    console.error(`[TrahKin${konteks ? " - " + konteks : ""}]`, err);
    showToast(konteks ? `${konteks}: ${pesan}` : pesan, true, 3600);
  }

  // Tangkap error global biar gampang dilacak dari HP
  window.addEventListener("error", (e) => {
    lapor(e.error || e.message, "Galat");
  });

  window.addEventListener("unhandledrejection", (e) => {
    lapor(e.reason, "Proses gagal");
  });

  global.Galat = {
    info: (msg, ms) => showToast(msg, false, ms),
    error: (err, konteks) => lapor(err, konteks),
  };
})(window);
