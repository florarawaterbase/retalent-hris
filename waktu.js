// Hitungan tanggal dan jam yang dipakai bersama oleh data asli dan data contoh.
window.Waktu = (() => {
  'use strict';
  const tambah = (iso, n) => { const d = new Date(iso + 'T12:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const hariKe = (iso) => new Date(iso + 'T12:00Z').getUTCDay() || 7; // 1 Senin … 7 Minggu
  const rentang = (a, b) => { const r = []; for (let d = a; d <= b; d = tambah(d, 1)) r.push(d); return r; };
  const menit = (j) => +j.slice(0, 2) * 60 + +j.slice(3, 5);
  // Jam kerja pada satu tanggal menurut versi jadwal yang berlaku saat itu; null = libur
  const jadwal = (t, versi, libur) => {
    const v = versi.filter((x) => x.mulai <= t).at(-1), h = v?.hari[hariKe(t)];
    return !h || libur.some((l) => l.tanggal === t) ? null : { masuk: h[0], pulang: h[1], toleransi: v.toleransi };
  };
  const terlambat = (jam, w) => { if (!w) return 0; const n = menit(jam) - menit(w.masuk); return n > w.toleransi ? n : 0; };
  return { tambah, hariKe, rentang, menit, jadwal, terlambat };
})();
