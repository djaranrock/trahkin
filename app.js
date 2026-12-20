/* =========================================================
   TrahKin — app.js
   Pengendali utama Tahap 1 (data lokal + localStorage)
   ========================================================= */

(function () {
  const STORAGE_KEY = "trahkin_members_v1";

  const SAMPLE_MEMBERS = [
    { id: "m_1", nama: "Tan Hwie Liang", panggilan: "Kongco", generasi: 1, tahunLahir: "1938" },
    { id: "m_2", nama: "Siti Aminah", panggilan: "Nyangti", generasi: 1, tahunLahir: "1942" },
    { id: "m_3", nama: "Hendra Wijaya", panggilan: "Papa / Ko", generasi: 2, tahunLahir: "1968" },
    { id: "m_4", nama: "Dewi Lestari", panggilan: "Mama / Tante", generasi: 2, tahunLahir: "1971" },
    { id: "m_5", nama: "Budi Santoso", panggilan: "Om Budi", generasi: 2, tahunLahir: "1974" },
    { id: "m_6", nama: "Dimas Reza Wijaya", panggilan: "Dimas", generasi: 3, tahunLahir: "1996" },
    { id: "m_7", nama: "Nadia Putri", panggilan: "Nadia", generasi: 3, tahunLahir: "1999" },
  ];

  let members = [];

  function loadMembers() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return SAMPLE_MEMBERS.slice();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : SAMPLE_MEMBERS.slice();
    } catch (err) {
      if (window.Galat) window.Galat.error(err, "Gagal baca data lokal");
      return SAMPLE_MEMBERS.slice();
    }
  }

  function saveMembers() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
    } catch (err) {
      if (window.Galat) window.Galat.error(err, "Gagal simpan data lokal");
    }
  }

  function refreshTree() {
    if (!window.TreeView) return;
    window.TreeView.render(members, (selected) => {
      openEditor(selected);
    });
  }

  function openEditor(member) {
    if (!window.EditorSheet) return;
    window.EditorSheet.open(member, {
      onSave(data, isEdit) {
        if (isEdit) {
          const idx = members.findIndex((m) => m.id === data.id);
          if (idx !== -1) members[idx] = data;
          if (window.Galat) window.Galat.info(`${data.nama} diperbarui`);
        } else {
          members.push(data);
          if (window.Galat) window.Galat.info(`${data.nama} ditambahkan`);
        }
        saveMembers();
        refreshTree();
      },
      onDelete(target) {
        members = members.filter((m) => m.id !== target.id);
        saveMembers();
        refreshTree();
        if (window.Galat) window.Galat.info(`${target.nama} dihapus`);
      },
    });
  }

  function init() {
    if (window.EditorSheet) window.EditorSheet.init();

    const btnAdd = document.getElementById("btnAddMember");
    if (btnAdd) {
      btnAdd.addEventListener("click", () => openEditor(null));
    }

    const btnReset = document.getElementById("btnResetView");
    if (btnReset) {
      btnReset.addEventListener("click", () => {
        if (window.TreeView) window.TreeView.resetView();
      });
    }

    members = loadMembers();
    refreshTree();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
