/* =========================================================
   TrahKin — app.js
   Pengendali utama Tahap 3 (Supabase + PWA + Backup JSON)
   ========================================================= */

(function () {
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

  function saveLocalBackup() {
    if (window.DataStore) window.DataStore.writeLocal(members);
  }

  function refreshTree() {
    if (!window.TreeView) return;
    window.TreeView.render(members, (selected) => {
      openEditor(selected);
    });
  }

  async function loadInitialMembers() {
    try {
      if (window.DataStore && window.DataStore.isConfigured()) {
        const remote = await window.DataStore.loadAll();
        members = remote.length > 0 ? remote : [];
        refreshTree();
        if (window.Galat) {
          window.Galat.info(
            members.length > 0
              ? `Terhubung ke Supabase (${members.length} anggota)`
              : "Terhubung ke Supabase. Ketuk + untuk menambah anggota."
          );
        }
        return;
      }
    } catch (err) {
      if (window.Galat) window.Galat.error(err, "Mode offline");
    }

    const local = window.DataStore ? window.DataStore.readLocal() : [];
    members = local.length > 0 ? local : SAMPLE_MEMBERS.slice();
    refreshTree();
  }

  function openEditor(member) {
    if (!window.EditorSheet) return;
    window.EditorSheet.open(member, {
      async onSave(data, isEdit) {
        if (isEdit) {
          const idx = members.findIndex((m) => m.id === data.id);
          if (idx !== -1) members[idx] = data;
        } else {
          members.push(data);
        }
        saveLocalBackup();
        refreshTree();

        try {
          if (window.DataStore && window.DataStore.isConfigured()) {
            await window.DataStore.upsert(data);
          }
          if (window.Galat) {
            window.Galat.info(isEdit ? `${data.nama} diperbarui` : `${data.nama} ditambahkan`);
          }
        } catch (err) {
          if (window.Galat) window.Galat.error(err, "Gagal sinkron ke Supabase");
        }
      },
      async onDelete(target) {
        members = members.filter((m) => m.id !== target.id);
        saveLocalBackup();
        refreshTree();

        try {
          if (window.DataStore && window.DataStore.isConfigured()) {
            await window.DataStore.remove(target.id);
          }
          if (window.Galat) window.Galat.info(`${target.nama} dihapus`);
        } catch (err) {
          if (window.Galat) window.Galat.error(err, "Gagal hapus di Supabase");
        }
      },
    });
  }

  async function handleImport(importedList) {
    for (const item of importedList) {
      const idx = members.findIndex((m) => m.id === item.id);
      if (idx !== -1) {
        members[idx] = item;
      } else {
        members.push(item);
      }
      if (window.DataStore && window.DataStore.isConfigured()) {
        try {
          await window.DataStore.upsert(item);
        } catch (err) {
          if (window.Galat) window.Galat.error(err, `Gagal sinkron ${item.nama}`);
        }
      }
    }
    saveLocalBackup();
    refreshTree();
    if (window.Galat) {
      window.Galat.info(`${importedList.length} anggota berhasil diimpor`);
    }
  }

  function registerServiceWorker() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {
        // Abaikan jika registrasi gagal di lingkungan lokal
      });
    }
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

    const btnExport = document.getElementById("btnExportBackup");
    if (btnExport && window.BackupTool) {
      btnExport.addEventListener("click", () => window.BackupTool.exportJSON(members));
    }

    const btnImport = document.getElementById("btnImportBackup");
    if (btnImport && window.BackupTool) {
      btnImport.addEventListener("click", () => window.BackupTool.pickAndImport(handleImport));
    }

    registerServiceWorker();
    loadInitialMembers();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
