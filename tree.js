/* =========================================================
   TrahKin — tree.js
   Merender pohon silsilah per generasi ke dalam #treeCanvas
   ========================================================= */

(function (global) {
  function getInitials(name) {
    if (!name) return "?";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function formatMeta(member) {
    const bits = [];
    if (member.panggilan) bits.push(member.panggilan);
    if (member.tahunLahir) bits.push(member.tahunLahir);
    return bits.join(" · ") || "Keluarga";
  }

  function render(members, onSelectMember) {
    const canvas = document.getElementById("treeCanvas");
    if (!canvas) return;

    canvas.innerHTML = "";

    if (!Array.isArray(members) || members.length === 0) {
      const empty = document.createElement("div");
      empty.className = "gen-label";
      empty.textContent = "Belum ada anggota. Ketuk + untuk menambah.";
      canvas.appendChild(empty);
      return;
    }

    // Kelompokkan anggota berdasarkan nomor generasi
    const groups = new Map();
    members.forEach((m) => {
      const gen = Number(m.generasi) || 1;
      if (!groups.has(gen)) groups.set(gen, []);
      groups.get(gen).push(m);
    });

    const sortedGens = Array.from(groups.keys()).sort((a, b) => a - b);

    sortedGens.forEach((gen, gIdx) => {
      const row = document.createElement("section");
      row.className = "gen-row";

      const label = document.createElement("div");
      label.className = "gen-label";
      label.textContent = `Generasi ${gen}`;
      row.appendChild(label);

      const wrap = document.createElement("div");
      wrap.className = "nodes-wrap";

      groups.get(gen).forEach((member, mIdx) => {
        const card = document.createElement("article");
        card.className = "node-card";
        card.style.animationDelay = `${Math.min(gIdx * 0.06 + mIdx * 0.04, 0.35)}s`;

        const avatar = document.createElement("div");
        avatar.className = "node-avatar";
        avatar.textContent = getInitials(member.nama);

        const nameEl = document.createElement("div");
        nameEl.className = "node-name";
        nameEl.textContent = member.nama || "(Tanpa Nama)";

        const metaEl = document.createElement("div");
        metaEl.className = "node-meta";
        metaEl.textContent = formatMeta(member);

        card.appendChild(avatar);
        card.appendChild(nameEl);
        card.appendChild(metaEl);

        if (typeof onSelectMember === "function") {
          card.addEventListener("click", () => onSelectMember(member));
        }

        wrap.appendChild(card);
      });

      row.appendChild(wrap);
      canvas.appendChild(row);
    });
  }

  function resetView() {
    const viewport = document.getElementById("viewport");
    if (viewport) {
      viewport.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }

  global.TreeView = {
    render,
    resetView,
  };
})(window);
