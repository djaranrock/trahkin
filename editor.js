/* =========================================================
   TrahKin — editor.js
   Mengatur bottom sheet editor untuk tambah / edit / hapus anggota
   ========================================================= */

(function (global) {
  let backdrop, sheet, titleEl, bodyEl, btnClose;

  function init() {
    backdrop = document.getElementById("sheetBackdrop");
    sheet = document.getElementById("editorSheet");
    titleEl = document.getElementById("sheetTitle");
    bodyEl = document.getElementById("sheetBody");
    btnClose = document.getElementById("btnCloseSheet");

    if (backdrop) backdrop.addEventListener("click", close);
    if (btnClose) btnClose.addEventListener("click", close);
  }

  function open(member, callbacks = {}) {
    if (!sheet || !backdrop || !bodyEl) init();

    const isEdit = Boolean(member && member.id);
    titleEl.textContent = isEdit ? "Edit Anggota" : "Tambah Anggota";

    const nama = (member && member.nama) || "";
    const panggilan = (member && member.panggilan) || "";
    const generasi = (member && member.generasi) || 1;
    const tahunLahir = (member && member.tahunLahir) || "";

    bodyEl.innerHTML = `
      <form id="memberForm">
        <div class="form-group">
          <label for="fNama">Nama Lengkap</label>
          <input id="fNama" type="text" required placeholder="Contoh: Hendra Wijaya" value="${escapeAttr(nama)}">
        </div>
        <div class="form-group">
          <label for="fPanggilan">Sapaan / Panggilan</label>
          <input id="fPanggilan" type="text" placeholder="Contoh: Kongco / Om / Mbah" value="${escapeAttr(panggilan)}">
        </div>
        <div class="form-group">
          <label for="fGenerasi">Generasi ke-</label>
          <select id="fGenerasi">
            ${[1, 2, 3, 4, 5].map(g => `<option value="${g}" ${Number(generasi) === g ? "selected" : ""}>Generasi ${g}</option>`).join("")}
          </select>
        </div>
        <div class="form-group">
          <label for="fTahun">Tahun Lahir (opsional)</label>
          <input id="fTahun" type="number" inputmode="numeric" placeholder="Contoh: 1965" value="${escapeAttr(tahunLahir)}">
        </div>
        <div class="btn-row">
          ${isEdit ? `<button type="button" id="btnDeleteMember" class="btn btn-danger">Hapus</button>` : ""}
          <button type="submit" class="btn btn-primary">Simpan</button>
        </div>
      </form>
    `;

    const form = document.getElementById("memberForm");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = {
        id: isEdit ? member.id : "m_" + Date.now(),
        nama: document.getElementById("fNama").value.trim(),
        panggilan: document.getElementById("fPanggilan").value.trim(),
        generasi: Number(document.getElementById("fGenerasi").value) || 1,
        tahunLahir: document.getElementById("fTahun").value.trim(),
      };
      if (!data.nama) {
        if (global.Galat) global.Galat.info("Nama lengkap wajib diisi");
        return;
      }
      if (typeof callbacks.onSave === "function") callbacks.onSave(data, isEdit);
      close();
    });

    if (isEdit) {
      const btnDel = document.getElementById("btnDeleteMember");
      if (btnDel) {
        btnDel.addEventListener("click", () => {
          if (typeof callbacks.onDelete === "function") callbacks.onDelete(member);
          close();
        });
      }
    }

    backdrop.hidden = false;
    sheet.hidden = false;
    void sheet.offsetWidth;
    backdrop.classList.add("show");
    sheet.classList.add("show");
  }

  function close() {
    if (!sheet || !backdrop) return;
    backdrop.classList.remove("show");
    sheet.classList.remove("show");
    setTimeout(() => {
      if (!sheet.classList.contains("show")) {
        sheet.hidden = true;
        backdrop.hidden = true;
      }
    }, 280);
  }

  function escapeAttr(val) {
    return String(val)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  global.EditorSheet = {
    init,
    open,
    close,
  };
})(window);
