/* =========================================================
   TrahKin — data.js
   Penghubung database Supabase (tabel: members) via REST API
   Tetap ada fallback localStorage kalau koneksi terputus
   ========================================================= */

(function (global) {
  const cfg = global.TRAHKIN_CONFIG || {};
  const BASE_URL = (cfg.SUPABASE_URL || "").replace(/\/+$/, "");
  const API_KEY = cfg.SUPABASE_ANON_KEY || "";
  const STORAGE_KEY = "trahkin_members_v1";

  function isConfigured() {
    return Boolean(BASE_URL && API_KEY);
  }

  function headers(extra = {}) {
    return Object.assign(
      {
        apikey: API_KEY,
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      extra
    );
  }

  // Konversi format kolom Supabase (snake_case) <-> format UI (camelCase)
  function fromRow(row) {
    return {
      id: row.id,
      nama: row.nama || "",
      panggilan: row.panggilan || "",
      generasi: Number(row.generasi) || 1,
      tahunLahir: row.tahun_lahir || "",
    };
  }

  function toRow(member) {
    return {
      id: member.id,
      nama: member.nama,
      panggilan: member.panggilan || "",
      generasi: Number(member.generasi) || 1,
      tahun_lahir: member.tahunLahir || "",
    };
  }

  function readLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeLocal(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Abaikan jika penyimpanan penuh
    }
  }

  async function loadAll() {
    if (!isConfigured()) return readLocal();

    const res = await fetch(`${BASE_URL}/rest/v1/members?select=*&order=generasi.asc,created_at.asc`, {
      method: "GET",
      headers: headers(),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} saat memuat data`);
    }

    const rows = await res.json();
    const list = Array.isArray(rows) ? rows.map(fromRow) : [];
    writeLocal(list);
    return list;
  }

  async function upsert(member) {
    if (!isConfigured()) return member;

    const res = await fetch(`${BASE_URL}/rest/v1/members`, {
      method: "POST",
      headers: headers({ Prefer: "resolution=merge-duplicates,return=representation" }),
      body: JSON.stringify(toRow(member)),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} saat menyimpan data`);
    }

    const saved = await res.json();
    return Array.isArray(saved) && saved[0] ? fromRow(saved[0]) : member;
  }

  async function remove(id) {
    if (!isConfigured()) return true;

    const res = await fetch(`${BASE_URL}/rest/v1/members?id=eq.${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: headers(),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} saat menghapus data`);
    }

    return true;
  }

  global.DataStore = {
    isConfigured,
    loadAll,
    upsert,
    remove,
    readLocal,
    writeLocal,
  };
})(window);
