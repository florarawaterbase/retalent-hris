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
  // Pemeriksaan izin sebelum dikirim, sama dengan ajukan_izin di database. Database tetap yang memutuskan.
  const cekIzin = (D, k, f) => {
    const j = D.jenisIzin[f.jenis], n = (x) => x.toLocaleString('id-ID'); if (!j) return { salah: 'Pilih jenis izin.' };
    if (!f.mulai || !f.selesai) return { salah: '' };
    if (f.selesai < f.mulai) return { salah: 'Tanggal selesai harus sama atau setelah tanggal mulai.' };
    if (f.mulai < tambah(D.HARI_INI, -j.mundur)) return { salah: j.mundur ? `${j.nama} paling lambat diajukan ${j.mundur} hari setelahnya.` : `${j.nama} harus diajukan sebelum tanggalnya lewat.` };
    if (f.selesai > tambah(D.HARI_INI, 366)) return { salah: 'Izin paling jauh diajukan satu tahun ke depan.' };
    const tahun = +f.mulai.slice(0, 4); if (tahun !== +f.selesai.slice(0, 4)) return { salah: 'Pengajuan lintas tahun harus dipisah per tahun.' };
    const kerja = D.hariKerja(f.mulai, f.selesai); if (!kerja) return { salah: 'Tanggal yang dipilih bukan hari kerja Anda.' };
    const separuh = f.setengah && f.mulai === f.selesai, hari = separuh ? .5 : kerja, kalender = rentang(f.mulai, f.selesai).length, milik = D.izin.filter((p) => p.k === k);
    if (milik.some((p) => ['menunggu', 'disetujui'].includes(p.status) && p.mulai <= f.selesai && f.mulai <= p.selesai)) return { hari, kalender, salah: 'Anda sudah punya pengajuan di tanggal tersebut.' };
    if (!separuh && [...D.absensi.values()].some((a) => a.k === k && a.tanggal >= f.mulai && a.tanggal <= f.selesai)) return { hari, kalender, salah: 'Anda sudah absen di tanggal itu. Pakai setengah hari, atau pilih tanggal lain.' };
    const sisa = D.saldo(k, tahun) - milik.filter((p) => p.status === 'menunggu' && D.jenisIzin[p.jenis].saldo && +p.mulai.slice(0, 4) === tahun).reduce((s, p) => s + p.hari, 0);
    if (j.saldo && sisa < hari) return { hari, kalender, sisa, salah: `Sisa cuti Anda tahun ${tahun} ${n(sisa)} hari, pengajuan ini butuh ${n(hari)} hari.` };
    return { hari, kalender, sisa: j.saldo ? sisa - hari : null };
  };
  return { tambah, hariKe, rentang, menit, jadwal, terlambat, cekIzin };
})();
