/* =========================================================
   TrahKin — backup.js
   Fitur ekspor & impor cadangan data silsilah (format JSON)
   ========================================================= */

(function (global) {
  function getTodayStamp() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function exportJSON(members) {
    try {
      const payload = {
        app: "TrahKin",
        version: 1,
        exportedAt: new Date().toISOString(),
        total: Array.isArray(members) ? members.length : 0,
        members: Array.isArray(members) ? members : [],
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `trahkin-backup-${getTodayStamp()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      if (global.Galat) {
        global.Galat.info(`Backup diunduh (${payload.total} anggota)`);
      }
    } catch (err) {
      if (global.Galat) global.Galat.error(err, "Gagal membuat file backup");
    }
  }

  function parseImportText(rawText) {
    const parsed = JSON.parse(rawText);
    const list = Array.isArray(parsed)
      ? parsed
      : parsed && Array.isArray(parsed.members)
      ? parsed.members
      : null;

    if (!list) {
      throw new Error("Format file JSON tidak dikenali.");
    }

    return list
      .filter((item) => item && typeof item.nama === "string" && item.nama.trim())
      .map((item, idx) => ({
        id: item.id ? String(item.id) : `m_imp_${Date.now()}_${idx}`,
        nama: item.nama.trim(),
        panggilan: item.panggilan ? String(item.panggilan).trim() : "",
        generasi: Number(item.generasi) || 1,
        tahunLahir: item.tahunLahir
          ? String(item.tahunLahir).trim()
          : item.tahun_lahir
          ? String(item.tahun_lahir).trim()
          : "",
      }));
  }

  function pickAndImport(onData) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.style.display = "none";

    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) {
        input.remove();
        return;
      }

      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const imported = parseImportText(String(reader.result || ""));
          if (imported.length === 0) {
            throw new Error("Tidak ada data anggota yang valid di file ini.");
          }
          if (typeof onData === "function") {
            await onData(imported);
          }
        } catch (err) {
          if (global.Galat) global.Galat.error(err, "Gagal impor backup");
        } finally {
          input.remove();
        }
      };
      reader.onerror = () => {
        if (global.Galat) global.Galat.error("Gagal membaca file backup.");
        input.remove();
      };
      reader.readAsText(file);
    });

    document.body.appendChild(input);
    input.click();
  }

  global.BackupTool = {
    exportJSON,
    pickAndImport,
  };
})(window);
