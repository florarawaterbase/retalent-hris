// Data contoh untuk pratinjau. Semua nama, nominal, dan lokasi FIKTIF.
// Saat dihubungkan ke Supabase, berkas inilah yang diganti: nama fungsinya
// sengaja mengikuti fungsi di database/02_fungsi.sql.
(() => {
  'use strict';

  const HARI_INI = '2026-12-16';
  let jam = '08:12', sayaId = 2; // siapa yang sedang masuk

  // ── Tanggal ──
  const tambah = (iso, n) => { const d = new Date(iso + 'T12:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const hariKe = (iso) => new Date(iso + 'T12:00Z').getUTCDay() || 7; // 1 Senin … 7 Minggu
  const rentang = (a, b) => { const r = []; for (let d = a; d <= b; d = tambah(d, 1)) r.push(d); return r; };
  const menit = (j) => +j.slice(0, 2) * 60 + +j.slice(3, 5);
  const jamDari = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

  // Acak yang selalu sama setiap dibuka
  let benih = 20261216;
  const acak = () => { benih |= 0; benih = benih + 0x6D2B79F5 | 0; let t = Math.imul(benih ^ benih >>> 15, 1 | benih); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // ── Master ──
  const periode = [
    { id: 2, nama: 'Desember 2026', mulai: '2026-11-26', selesai: '2026-12-25', status: 'berjalan' },
    { id: 1, nama: 'November 2026', mulai: '2026-10-26', selesai: '2026-11-25', status: 'dikunci', dikunci: '2026-11-26' },
  ];
  const libur = [{ tanggal: '2026-12-25', nama: 'Hari Raya Natal' }];
  const lokasi = [{ id: 1, nama: 'Kantor Pusat', lat: -7.6, lng: 110.8, radius: 100 }, { id: 2, nama: 'Gudang', lat: -7.61, lng: 110.81, radius: 150 }];
  const departemen = ['Finance', 'Human Growth', 'IT', 'Konten', 'Marketing', 'Operations', 'Sales'].map((nama, i) => ({ id: i + 1, nama, aktif: true }));
  const jabatan = ['Director', 'Manager', 'Supervisor', 'Staff', 'Intern'].map((nama, i) => ({ id: i + 1, nama, aktif: true }));
  const versiJadwal = [{ mulai: '2025-01-01', toleransi: 15, hari: Object.fromEntries([1, 2, 3, 4, 5, 6].map((h) => [h, ['08:00', '16:00']])) }];
  const jenisIzin = {
    cuti:   { nama: 'Cuti tahunan', huruf: 'C', saldo: true,  gaji: false, lampiran: false, mundur: 0 },
    dokter: { nama: 'Sakit dengan surat dokter', huruf: 'D', saldo: false, gaji: false, lampiran: true, mundur: 7 },
    sakit:  { nama: 'Sakit tanpa surat', huruf: 'S', saldo: false, gaji: true, lampiran: false, mundur: 3 },
    izin:   { nama: 'Izin pribadi', huruf: 'I', saldo: false, gaji: true, lampiran: false, mundur: 1 },
    khusus: { nama: 'Cuti khusus', huruf: 'K', saldo: false, gaji: false, lampiran: true, mundur: 7 },
  };
  const aturan = [
    { kunci: 'cuti_jatah_hari', nama: 'Jatah cuti tahunan', nilai: 12, satuan: 'hari' },
    { kunci: 'cuti_masa_kerja_bulan', nama: 'Masa kerja sebelum dapat jatah cuti', nilai: 12, satuan: 'bulan', tanya: true },
    { kunci: 'lembur_tarif_per_jam', nama: 'Tarif lembur per jam (0 = rumus 1/173 upah)', nilai: 0, satuan: 'rupiah', tanya: true },
    { kunci: 'gps_akurasi_maks_m', nama: 'Batas akurasi GPS sebelum wajib foto', nilai: 150, satuan: 'meter' },
    { kunci: 'foto_absen_hapus_hari', nama: 'Foto absen dihapus setelah', nilai: 180, satuan: 'hari' },
  ];
  const atur = (k) => aturan.find((a) => a.kunci === k).nilai;

  // ── Karyawan: nama, departemen, jabatan, posisi, ikatan, tgl masuk, mode, [pokok, premi, teknis, laptop, keluarga, disiplin, salat] (ribuan), peluang telat, cuti terpakai
  const baris = [
    ['Damar Wicaksono', 'Human Growth', 'Director', 'Direktur', 'tetap', '2018-03-01', 'kantor', [7500, 500, 0, 0, 300, 100, 100], .02, 3],
    ['Hesti Wulandari', 'Human Growth', 'Manager', 'Manager Human Growth', 'tetap', '2019-07-15', 'kantor', [4800, 300, 0, 100, 200, 100, 100], .03, 5],
    ['Raka Setiawan', 'Operations', 'Staff', 'Staf Gudang', 'tetap', '2022-02-01', 'kantor', [2500, 200, 0, 0, 100, 100, 100], .08, 4],
    ['Adinda Larasati', 'Marketing', 'Supervisor', 'Supervisor Marketing', 'tetap', '2020-01-06', 'kantor', [3600, 250, 0, 100, 0, 100, 100], .05, 6],
    ['Bagas Prakoso', 'IT', 'Staff', 'Pengembang Web', 'tetap', '2021-09-01', 'remote', [3400, 200, 300, 150, 0, 100, 100], .1, 7],
    ['Bima Anggoro', 'Operations', 'Staff', 'Operator Produksi', 'kontrak', '2025-01-13', 'kantor', [2400, 150, 0, 0, 0, 100, 100], .22, 2],
    ['Cahya Ramadhani', 'Konten', 'Staff', 'Videografer', 'kontrak', '2024-06-03', 'kantor', [2600, 150, 150, 150, 0, 100, 100], .15, 8],
    ['Citra Melati', 'Finance', 'Manager', 'Manager Keuangan', 'tetap', '2018-08-20', 'kantor', [5000, 300, 0, 100, 200, 100, 100], .01, 4],
    ['Elok Puspitasari', 'Finance', 'Staff', 'Staf Akuntansi', 'tetap', '2021-03-15', 'kantor', [2900, 200, 0, 0, 100, 100, 100], .03, 5],
    ['Fajar Nugroho', 'Sales', 'Supervisor', 'Supervisor Penjualan', 'tetap', '2020-05-11', 'lapangan', [3500, 300, 0, 0, 200, 100, 100], .12, 3],
    ['Galih Saputra', 'Operations', 'Supervisor', 'Kepala Gudang', 'tetap', '2019-02-04', 'kantor', [3500, 250, 0, 0, 200, 100, 100], .04, 6],
    ['Indra Kusuma', 'Operations', 'Staff', 'Kurir', 'kontrak', '2025-01-02', 'lapangan', [2300, 200, 0, 0, 0, 100, 100], .18, 1],
    ['Jihan Maharani', 'Marketing', 'Staff', 'Layanan Pelanggan', 'tetap', '2022-10-03', 'kantor', [2600, 200, 0, 0, 0, 100, 100], .06, 9],
    ['Kemal Pratama', 'IT', 'Supervisor', 'Lead IT', 'tetap', '2020-11-02', 'kantor', [4200, 250, 400, 150, 200, 100, 100], .09, 4],
    ['Laila Fitriani', 'Human Growth', 'Staff', 'Rekrutmen', 'tetap', '2023-04-10', 'kantor', [2700, 200, 0, 0, 0, 100, 100], .03, 6],
    ['Mahesa Aditya', 'Sales', 'Staff', 'Sales Lapangan', 'kontrak', '2025-03-03', 'lapangan', [2400, 300, 0, 0, 0, 100, 100], .2, 2],
    ['Nadia Rahmawati', 'Konten', 'Staff', 'Desainer Grafis', 'tetap', '2022-07-18', 'remote', [2800, 150, 150, 150, 0, 100, 100], .05, 10],
    ['Okta Firmansyah', 'Operations', 'Staff', 'Operator Produksi', 'tetap', '2021-12-06', 'kantor', [2500, 150, 0, 0, 200, 100, 100], .07, 5],
    ['Putri Anggraini', 'Marketing', 'Staff', 'Admin Marketplace', 'kontrak', '2024-12-28', 'kantor', [2400, 150, 0, 0, 0, 100, 100], .04, 3],
    ['Sekar Ayuningtyas', 'Finance', 'Staff', 'Kasir', 'tetap', '2023-01-16', 'kantor', [2600, 200, 0, 0, 0, 100, 100], .02, 7],
    ['Teguh Santoso', 'Operations', 'Staff', 'Teknisi', 'tetap', '2019-10-07', 'kantor', [3000, 200, 200, 0, 200, 100, 100], .11, 2],
    ['Utari Handayani', 'Sales', 'Staff', 'Admin Penjualan', 'tetap', '2022-05-23', 'kantor', [2600, 200, 0, 0, 100, 100, 100], .03, 8],
    ['Vino Alamsyah', 'IT', 'Intern', 'Magang IT', 'magang', '2026-09-01', 'kantor', [900, 0, 0, 0, 0, 50, 50], .06, 0],
    ['Winda Safitri', 'Konten', 'Intern', 'Magang Konten', 'magang', '2026-09-01', 'kantor', [900, 0, 0, 0, 0, 50, 50], .04, 0],
    ['Yudha Permana', 'Operations', 'Staff', 'Operator Produksi', 'kontrak', '2026-12-07', 'kantor', [2300, 150, 0, 0, 0, 100, 100], .05, 0],
    ['Zahra Khairunnisa', 'Marketing', 'Staff', 'Penulis Konten', 'kontrak', '2026-05-04', 'remote', [2400, 150, 0, 150, 0, 100, 100], .05, 0],
  ];
  const KOMPONEN = ['Gaji pokok', 'Premi', 'Tunjangan teknis', 'Tunjangan laptop', 'Tunjangan keluarga', 'Reward disiplin', 'Reward salat'];
  const akhirKontrak = { 6: '2027-01-12', 7: '2027-06-02', 12: '2027-01-01', 16: '2027-03-02', 19: '2026-12-27', 25: '2027-06-06', 26: '2027-05-03', 23: '2027-02-28', 24: '2027-02-28' };
  const karyawan = baris.map((b, i) => ({
    id: i + 1, nip: 'AG-' + String(i + 1).padStart(3, '0'), nama: b[0], departemen: b[1], jabatan: b[2], posisi: b[3], ikatan: b[4], masuk: b[5], mode: b[6],
    gaji: b[7].map((x) => x * 1000), telat: b[8], email: b[0].toLowerCase().split(' ')[0] + '@contoh.id', hp: '0812-0000-0' + String(100 + i),
    lokasi: b[1] === 'Operations' ? 2 : 1, akhir: akhirKontrak[i + 1] ?? null, peran: i === 0 ? 'super_admin' : i === 1 ? 'admin' : 'karyawan', aktif: true, keluar: null, akun: i !== 24, gantiSandi: false, alamat: '', pendidikan: '', atasan: null,
  }));
  const orang = (id) => karyawan.find((k) => String(k.id) === String(id));

  // ── Buku besar cuti ──
  const mutasi = [];
  const catatCuti = (k, tanggal, jenis, jumlah, ket) => mutasi.push({ k, tanggal, jenis, jumlah, ket });
  karyawan.forEach((k, i) => {
    if (k.ikatan === 'magang' || tambah(k.masuk, 365) > HARI_INI) return;
    catatCuti(k.id, '2026-01-01', 'jatah', 12, 'Jatah cuti 2026');
    if (baris[i][9]) catatCuti(k.id, '2026-08-31', 'pemakaian', -baris[i][9], 'Cuti Januari–Agustus');
  });
  catatCuti(21, '2026-09-01', 'penyesuaian', 5, 'Tambahan dari manajemen');
  const saldo = (k) => mutasi.filter((m) => m.k === k).reduce((s, m) => s + m.jumlah, 0);
  const dapatCuti = (k) => mutasi.some((m) => m.k === k && m.jenis === 'jatah');

  // ── Jadwal ──
  const jadwal = (t) => {
    const v = versiJadwal.filter((x) => x.mulai <= t).at(-1), h = v?.hari[hariKe(t)];
    return !h || libur.some((l) => l.tanggal === t) ? null : { masuk: h[0], pulang: h[1], toleransi: v.toleransi };
  };
  const hariKerja = (a, b) => rentang(a, b).filter(jadwal).length;

  // ── Pengajuan ──
  let nomor = 0;
  const izin = [], koreksi = [], lembur = [], absensi = new Map(), notifikasi = [], log = [];
  const kunci = (k, t) => k + '|' + t;
  const buatIzin = (k, jenis, mulai, selesai, alasan, status = 'disetujui', setengah = null, dibuat = mulai) => {
    const p = { id: ++nomor, jns: 'izin', k, jenis, mulai, selesai, setengah, hari: setengah ? .5 : hariKerja(mulai, selesai), alasan, status, dibuat, lampiran: jenisIzin[jenis].lampiran, oleh: status === 'disetujui' ? 2 : null };
    izin.push(p);
    if (status === 'disetujui' && jenisIzin[jenis].saldo) catatCuti(k, dibuat, 'pemakaian', -p.hari, 'Cuti ' + mulai);
    return p;
  };
  buatIzin(13, 'cuti', '2026-11-02', '2026-11-03', 'Acara keluarga di luar kota');
  buatIzin(9, 'dokter', '2026-11-09', '2026-11-10', 'Demam, istirahat dua hari');
  buatIzin(3, 'cuti', '2026-11-14', '2026-11-14', 'Mengurus sekolah anak', 'disetujui', 'pagi');
  buatIzin(18, 'izin', '2026-11-18', '2026-11-18', 'Perpanjang STNK');
  buatIzin(8, 'cuti', '2026-12-04', '2026-12-05', 'Pernikahan saudara', 'disetujui', null, '2026-11-28');
  buatIzin(15, 'dokter', '2026-12-01', '2026-12-02', 'Radang tenggorokan', 'disetujui', null, '2026-12-02');
  buatIzin(4, 'cuti', '2026-12-10', '2026-12-10', 'Ambil rapor anak', 'disetujui', 'pagi', '2026-12-08');
  buatIzin(20, 'sakit', '2026-12-09', '2026-12-09', 'Kurang enak badan', 'disetujui', null, '2026-12-09');
  buatIzin(17, 'cuti', '2026-12-15', '2026-12-17', 'Liburan keluarga', 'disetujui', null, '2026-12-05');
  buatIzin(22, 'dokter', '2026-12-16', '2026-12-17', 'Tifus, surat terlampir', 'disetujui', null, '2026-12-15');
  buatIzin(3, 'izin', '2026-12-03', '2026-12-03', 'Urusan bank', 'ditolak', null, '2026-12-02').catatan = 'Bertepatan dengan stok opname.';
  buatIzin(11, 'cuti', '2026-12-28', '2026-12-31', 'Pulang kampung akhir tahun', 'menunggu', null, '2026-12-14');
  buatIzin(7, 'cuti', '2026-12-18', '2026-12-18', 'Wisuda adik', 'menunggu', null, '2026-12-15');
  buatIzin(16, 'dokter', '2026-12-14', '2026-12-15', 'Gejala tifus', 'menunggu', null, '2026-12-15');

  const buatLembur = (k, tanggal, mulai, selesai, alasan, status = 'disetujui') => lembur.push({ id: ++nomor, jns: 'lembur', k, tanggal, mulai, selesai, menit: menit(selesai) - menit(mulai), alasan, status, dibuat: tanggal });
  buatLembur(18, '2026-11-20', '16:00', '19:00', 'Kejar pesanan akhir bulan');
  buatLembur(3, '2026-11-21', '16:00', '18:00', 'Bongkar muat kontainer');
  buatLembur(6, '2026-12-03', '16:00', '18:30', 'Stok opname gudang');
  buatLembur(11, '2026-12-03', '16:00', '18:30', 'Stok opname gudang');
  buatLembur(3, '2026-12-03', '16:00', '18:30', 'Stok opname gudang');
  buatLembur(14, '2026-12-11', '16:00', '20:00', 'Pindah server kasir');
  buatLembur(21, '2026-12-15', '16:00', '18:00', 'Perbaikan mesin filling', 'menunggu');

  // ── Absensi ──
  const alpa = new Set(['12|2026-11-05', '6|2026-11-17', '6|2026-12-07', '10|2026-12-12', '16|2026-12-14', '16|2026-12-15']);
  const lupaPulang = new Set(['19|2026-12-14', '21|2026-12-09', '7|2026-11-11']);
  const belumHariIni = [3, 6, 10, 12, 21];
  const izinPada = (k, t) => izin.find((p) => p.k === k && p.status === 'disetujui' && p.mulai <= t && t <= p.selesai);
  const terlambat = (t, j, k) => { const w = jadwal(t); if (!w || izinPada(k, t)?.setengah === 'pagi') return 0; const n = menit(j) - menit(w.masuk); return n > w.toleransi ? n : 0; };
  const simpanAbsen = (k, t, masuk, pulang, lain = {}) => absensi.set(kunci(k, t), { k, tanggal: t, masuk, pulang, telat: terlambat(t, masuk, k), jarak: orang(k).mode === 'kantor' ? 8 + Math.floor(acak() * 60) : null, tinjau: false, sumber: 'aplikasi', ...lain });
  for (const k of karyawan) for (const t of rentang('2026-10-26', HARI_INI)) {
    const w = jadwal(t), p = izinPada(k.id, t), r = acak(), r2 = acak();
    if (!w || t < k.masuk || alpa.has(kunci(k.id, t)) || (p && !p.setengah)) continue;
    if (t === HARI_INI) { if (!belumHariIni.includes(k.id)) simpanAbsen(k.id, t, jamDari(455 + Math.floor(r * 34)), null); continue; }
    const m = p?.setengah === 'pagi' ? 720 + Math.floor(r2 * 10) : r < k.telat ? 497 + Math.floor(r2 * r2 * 45) : 452 + Math.floor(r2 * 40);
    simpanAbsen(k.id, t, jamDari(m), lupaPulang.has(kunci(k.id, t)) ? null : jamDari(960 + Math.floor(acak() * 35)));
  }
  Object.assign(absensi.get(kunci(18, HARI_INI)), { jarak: 412, tinjau: true, catatan: 'Ambil bahan baku di pemasok dulu' });
  koreksi.push({ id: ++nomor, jns: 'koreksi', k: 19, tanggal: '2026-12-14', masuk: absensi.get('19|2026-12-14').masuk, pulang: '16:10', alasan: 'Lupa absen pulang, HP habis baterai', status: 'menunggu', dibuat: '2026-12-15' });

  // ── Lembar & rekap (sama dengan app.lembar dan app.rekap) ──
  const kode = (k, t) => {
    if (t < k.masuk || (k.keluar && t > k.keluar)) return { kode: '' };
    const w = jadwal(t), a = absensi.get(kunci(k.id, t)), p = izinPada(k.id, t);
    const dasar = { a, izin: w && p ? p : null, nilai: w && p ? (p.setengah ? .5 : 1) : 0, kerja: !!w };
    if (a) return { ...dasar, kode: a.telat ? 'T' : 'H' };
    if (!w) return { ...dasar, kode: 'L', nama: libur.find((l) => l.tanggal === t)?.nama };
    if (p) return { ...dasar, kode: jenisIzin[p.jenis].huruf };
    return { ...dasar, kode: t > HARI_INI ? '-' : t === HARI_INI ? 'B' : 'A' };
  };
  const rekap = (k, per) => {
    const r = { hariKerja: 0, hadir: 0, terlambat: 0, dokter: 0, cuti: 0, izin: 0, dipotong: 0, alpa: 0, menitLembur: 0, sisaCuti: dapatCuti(k.id) ? saldo(k.id) : null };
    for (const t of rentang(per.mulai, per.selesai)) {
      const x = kode(k, t); if (!x.kode) continue;
      if (x.kerja) r.hariKerja++;
      if (x.kode === 'H' || x.kode === 'T') r.hadir++;
      if (x.kode === 'T') r.terlambat++;
      if (x.kode === 'A') r.alpa++;
      if (x.izin) { const j = jenisIzin[x.izin.jenis]; if (x.izin.jenis === 'dokter') r.dokter += x.nilai; else if (j.saldo) r.cuti += x.nilai; else r.izin += x.nilai; if (j.gaji) r.dipotong += x.nilai; }
    }
    r.menitLembur = lembur.filter((l) => l.k === k.id && l.status === 'disetujui' && l.tanggal >= per.mulai && l.tanggal <= per.selesai).reduce((s, l) => s + l.menit, 0);
    return r;
  };

  // ── Gaji (sama dengan hitung_gaji) ──
  const gaji = (k, per) => {
    const r = rekap(k, per), penuh = hariKerja(per.mulai, per.selesai), f = penuh ? Math.min(1, r.hariKerja / penuh) : 0, rinci = [];
    let iuran = 0;
    KOMPONEN.forEach((nama, i) => {
      const n = k.gaji[i]; if (!n) return;
      let jumlah = Math.round(n * f), ket = f < 1 ? `Proporsional ${r.hariKerja}/${penuh} hari` : '';
      if ([0, 2, 4].includes(i)) iuran += jumlah;
      if (nama === 'Reward disiplin' && (r.terlambat || r.alpa)) { jumlah = 0; ket = `Tidak didapat: ${r.terlambat} terlambat, ${r.alpa} alpa`; }
      rinci.push({ nama, sifat: 'pendapatan', jumlah, ket });
    });
    const pokok = k.gaji[0], tarif = +atur('lembur_tarif_per_jam');
    if (r.menitLembur) {
      const jumlah = tarif ? r.menitLembur / 60 * tarif : lembur.filter((l) => l.k === k.id && l.status === 'disetujui' && l.tanggal >= per.mulai && l.tanggal <= per.selesai)
        .reduce((s, l) => s + pokok / 173 * (Math.min(l.menit / 60, 1) * 1.5 + Math.max(l.menit / 60 - 1, 0) * 2), 0);
      rinci.push({ nama: 'Lembur', sifat: 'pendapatan', jumlah: Math.round(jumlah), ket: (r.menitLembur / 60).toLocaleString('id-ID') + ' jam' });
    }
    const absen = r.alpa + r.dipotong;
    if (absen) rinci.push({ nama: 'Potongan ketidakhadiran', sifat: 'potongan', jumlah: Math.round(pokok / penuh * absen), ket: absen.toLocaleString('id-ID') + ' hari' });
    rinci.push({ nama: 'JHT karyawan', sifat: 'potongan', jumlah: Math.round(iuran * .02), ket: '2% dari Rp' + iuran.toLocaleString('id-ID') });
    const jml = (s) => rinci.filter((x) => x.sifat === s).reduce((n, x) => n + x.jumlah, 0);
    return { k, rekap: r, rinci, pendapatan: jml('pendapatan'), potongan: jml('potongan'), bersih: jml('pendapatan') - jml('potongan') };
  };

  // ── Tindakan ──
  const gagal = (pesan) => { throw new Error(pesan); };
  const catat = (teks, lama, baru, rahasia = false) => log.unshift({ waktu: HARI_INI + ' ' + jam, oleh: sayaId, teks, lama, baru, rahasia });
  const beriTahu = (k, judul, isi, tautan) => notifikasi.unshift({ k, judul, isi, tautan, dibaca: false });
  const tunggu = () => [...izin, ...koreksi, ...lembur].filter((p) => p.status === 'menunggu').sort((a, b) => a.dibuat < b.dibuat ? -1 : 1);
  const tinjau = () => [...absensi.values()].filter((a) => a.tinjau);

  const cekIzin = (k, f) => {
    const j = jenisIzin[f.jenis]; if (!j) return { salah: 'Pilih jenis izin.' };
    if (!f.mulai || !f.selesai) return { salah: '' };
    if (f.selesai < f.mulai) return { salah: 'Tanggal selesai harus sama atau setelah tanggal mulai.' };
    if (f.mulai < tambah(HARI_INI, -j.mundur)) return { salah: j.mundur ? `${j.nama} paling lambat diajukan ${j.mundur} hari setelahnya.` : `${j.nama} harus diajukan sebelum tanggalnya lewat.` };
    if (f.mulai.slice(0, 4) !== f.selesai.slice(0, 4)) return { salah: 'Pengajuan lintas tahun harus dipisah per tahun.' };
    const kerja = hariKerja(f.mulai, f.selesai); if (!kerja) return { salah: 'Tanggal yang dipilih bukan hari kerja Anda.' };
    const hari = f.setengah && f.mulai === f.selesai ? .5 : kerja, kalender = rentang(f.mulai, f.selesai).length;
    if (izin.some((p) => p.k === k && ['menunggu', 'disetujui'].includes(p.status) && p.mulai <= f.selesai && f.mulai <= p.selesai)) return { hari, kalender, salah: 'Anda sudah punya pengajuan di tanggal tersebut.' };
    const sisa = saldo(k) - izin.filter((p) => p.k === k && p.status === 'menunggu' && jenisIzin[p.jenis].saldo).reduce((s, p) => s + p.hari, 0);
    if (j.saldo && sisa < hari) return { hari, kalender, sisa, salah: `Sisa cuti Anda ${sisa.toLocaleString('id-ID')} hari, pengajuan ini butuh ${hari.toLocaleString('id-ID')} hari.` };
    return { hari, kalender, sisa: j.saldo ? sisa - hari : null };
  };
  const ajukanIzin = (k, f) => {
    const c = cekIzin(k, f); if (c.salah !== undefined) gagal(c.salah || 'Lengkapi tanggalnya.');
    if ((f.alasan ?? '').trim().length < 5) gagal('Tulis alasan, minimal 5 huruf.');
    if (jenisIzin[f.jenis].lampiran && !f.lampiran) gagal(jenisIzin[f.jenis].nama + ' wajib melampirkan dokumen.');
    return buatIzin(k, f.jenis, f.mulai, f.selesai, f.alasan.trim(), 'menunggu', c.hari === .5 ? f.setengah : null, HARI_INI);
  };
  const ajukanKoreksi = (k, f) => {
    if (!f.tanggal || f.tanggal > HARI_INI) gagal('Koreksi hanya untuk hari ini atau sebelumnya.');
    if (periode.some((p) => p.status === 'dikunci' && p.mulai <= f.tanggal && f.tanggal <= p.selesai)) gagal('Periode untuk tanggal ini sudah dikunci.');
    if (!f.masuk) gagal('Isi jam masuk.');
    if (f.pulang && f.pulang <= f.masuk) gagal('Jam pulang harus setelah jam masuk.');
    if ((f.alasan ?? '').trim().length < 5) gagal('Tulis alasan, minimal 5 huruf.');
    if (koreksi.some((c) => c.k === k && c.tanggal === f.tanggal && c.status === 'menunggu')) gagal('Koreksi untuk tanggal ini masih menunggu keputusan.');
    koreksi.push({ id: ++nomor, jns: 'koreksi', k, ...f, alasan: f.alasan.trim(), status: 'menunggu', dibuat: HARI_INI });
  };
  const putuskan = (id, setuju, catatan) => {
    const oleh = sayaId, p = [...izin, ...koreksi, ...lembur].find((x) => String(x.id) === String(id));
    if (p.status !== 'menunggu') gagal('Pengajuan ini sudah diputuskan.');
    if (!setuju && (catatan ?? '').trim().length < 5) gagal('Tulis alasan penolakan, minimal 5 huruf.');
    if (p.k === oleh && orang(oleh).peran !== 'super_admin') gagal('Anda tidak bisa memutuskan pengajuan sendiri.');
    p.status = setuju ? 'disetujui' : 'ditolak'; p.catatan = catatan; p.oleh = oleh;
    if (setuju && p.jns === 'izin') { if (jenisIzin[p.jenis].saldo) catatCuti(p.k, HARI_INI, 'pemakaian', -p.hari, 'Cuti ' + p.mulai); }
    if (setuju && p.jns === 'koreksi') simpanAbsen(p.k, p.tanggal, p.masuk, p.pulang || null, { sumber: 'koreksi', catatan: p.alasan });
    const nama = { izin: 'Izin', koreksi: 'Koreksi absen', lembur: 'Lembur' }[p.jns];
    beriTahu(p.k, `${nama} ${p.status}`, catatan || `Pengajuan Anda ${p.status}.`, p.jns === 'izin' ? 'izin' : 'riwayat');
    catat(`${nama} ${orang(p.k).nama}`, 'menunggu', p.status);
  };
  const cekTelat = (k) => terlambat(HARI_INI, jam, k);
  const absenMasuk = (k, luar, alasan) => {
    if (absensi.has(kunci(k, HARI_INI))) gagal('Anda sudah absen masuk hari ini.');
    if (luar && (alasan ?? '').trim().length < 5) gagal('Tulis alasan absen di luar radius.');
    simpanAbsen(k, HARI_INI, jam, null, luar ? { jarak: 640, tinjau: true, catatan: alasan.trim() } : { jarak: 18 });
  };
  const absenPulang = (k) => { const a = absensi.get(kunci(k, HARI_INI)); if (jam <= a.masuk) gagal('Jam pulang harus setelah jam masuk.'); a.pulang = jam; };
  const tandaiDitinjau = (k, t) => { absensi.get(kunci(k, t)).tinjau = false; catat(`Absen luar radius ${orang(k).nama}`, 'perlu ditinjau', 'diterima'); };
  const ubahPeran = (id, baru) => {
    const k = orang(id); if (k.peran === 'super_admin' && karyawan.filter((x) => x.peran === 'super_admin' && x.aktif).length === 1) gagal('Harus ada minimal satu Super Admin aktif.');
    catat(`Peran ${k.nama}`, k.peran, baru); k.peran = baru;
  };
  const simpanKaryawan = (id, f) => {
    for (const [n, l] of [['nama', 'Nama'], ['nip', 'NIP'], ['tgl_masuk', 'Tanggal bergabung']]) if (!(f[n] ?? '').trim()) gagal(l + ' wajib diisi.');
    if (!departemen.some((d) => d.nama.toLowerCase() === (f.departemen ?? '').toLowerCase())) gagal(`Departemen "${f.departemen ?? ''}" belum ada di Pengaturan.`);
    if (!jabatan.some((d) => d.nama.toLowerCase() === (f.jabatan ?? '').toLowerCase())) gagal(`Jabatan "${f.jabatan ?? ''}" tidak dikenal.`);
    if (!['tetap', 'kontrak', 'magang'].includes((f.ikatan ?? '').toLowerCase())) gagal('Status kerja harus Tetap, Kontrak, atau Magang.');
    if (karyawan.some((k) => String(k.id) !== String(id) && k.nip.toLowerCase() === f.nip.trim().toLowerCase())) gagal('NIP sudah dipakai karyawan lain.');
    if (f.email && karyawan.some((k) => String(k.id) !== String(id) && k.email === f.email.trim().toLowerCase())) gagal('Email sudah dipakai karyawan lain.');
    const isi = { nama: f.nama.trim(), nip: f.nip.trim(), email: (f.email ?? '').trim().toLowerCase(), hp: f.hp ?? '', alamat: f.alamat ?? '', pendidikan: f.pendidikan ?? '', departemen: departemen.find((d) => d.nama.toLowerCase() === f.departemen.toLowerCase()).nama,
      jabatan: jabatan.find((d) => d.nama.toLowerCase() === f.jabatan.toLowerCase()).nama, posisi: f.posisi ?? '', ikatan: f.ikatan.toLowerCase(), masuk: f.tgl_masuk, akhir: f.tgl_akhir_kontrak || null, mode: (f.mode_kerja || 'kantor').toLowerCase(), lokasi: lokasi.find((l) => l.nama === f.lokasi)?.id ?? 1, atasan: f.atasan_id || null };
    if (id) { Object.assign(orang(id), isi); catat(`Data ${isi.nama}`, null, 'diubah'); return id; }
    const k = { id: karyawan.length + 1, ...isi, gaji: [0, 0, 0, 0, 0, 0, 0], telat: 0, peran: 'karyawan', aktif: true, keluar: null, akun: false, gantiSandi: false };
    karyawan.push(k); catat(`Data ${k.nama}`, null, 'ditambahkan'); return k.id;
  };
  // Meniru app.impor_satu dan impor_karyawan di database
  const imporSatu = (x, nipBerkas, sudah) => {
    const kecil = (v) => (v ?? '').toLowerCase(), senama = () => karyawan.filter((k) => x.nama && kecil(k.nama) === kecil(x.nama)); x = Object.fromEntries(Object.entries(x).map(([n, v]) => [n, v || null]));
    if (!x.nip && !x.nama) gagal('NIP dan nama kosong.');
    let k = karyawan.find((o) => x.nip && kecil(o.nip) === kecil(x.nip));
    if (k) { if (senama().length && !senama().includes(k)) gagal(`NIP ${x.nip} milik ${k.nama}, sedangkan nama ${x.nama} milik karyawan lain. Periksa apakah barisnya tergeser.`); }
    else { const s = senama().filter((o) => !nipBerkas.includes(kecil(o.nip))); if (s.length > 1) gagal(`Ada ${s.length} karyawan bernama ${x.nama}. Isi NIP yang benar.`); k = s[0]; }
    if (k && sudah.includes(k.id)) gagal(`NIP ${x.nip ?? x.nama} muncul lebih dari sekali di berkas ini.`);
    const lama = k ? window.Berkas.isi(k) : {}; if (k) for (const n of ['nip', 'nama', 'status']) if (!x[n]) delete x[n];
    const b = { ...lama, ...x }; for (const n of ['tgl_masuk', 'tgl_akhir_kontrak', 'tgl_keluar']) if (b[n] && !(/^\d{4}-\d\d-\d\d$/.test(b[n]) && !isNaN(Date.parse(b[n])))) gagal(`Tanggal "${b[n]}" tidak dikenali. Pakai bentuk 31/12/2026.`);
    b.status = kecil(b.status ?? 'aktif').replace(/[^a-z]/g, ''); b.mode_kerja = kecil(b.mode_kerja ?? 'kantor'); if (!['aktif', 'nonaktif'].includes(b.status)) gagal('Status harus Aktif atau Nonaktif.');
    if (b.status === 'aktif') { if (x.tgl_keluar) gagal('Tanggal Keluar terisi, tetapi statusnya Aktif. Ubah salah satunya.'); b.tgl_keluar = b.alasan_keluar = null; }
    else { b.tgl_keluar ??= lama.tgl_keluar ?? HARI_INI; if (b.tgl_keluar > HARI_INI) gagal('Tanggal Keluar belum tiba. Karyawan yang dinonaktifkan langsung tidak bisa masuk, jadi lakukan pada harinya.'); if (b.tgl_masuk && b.tgl_keluar < b.tgl_masuk) gagal('Tanggal Keluar lebih awal dari Tanggal Bergabung.'); }
    const LONGGAR = ['nip', 'email', 'departemen', 'jabatan', 'posisi', 'nip_atasan', 'ikatan', 'mode_kerja', 'lokasi'];
    const perubahan = window.Berkas.KOLOM.map((c) => c.kunci).filter((n) => LONGGAR.includes(n) ? kecil(lama[n]) !== kecil(b[n]) : (lama[n] ?? null) !== (b[n] ?? null)).map((n) => ({ kolom: n, lama: lama[n] ?? null, baru: b[n] ?? null }));
    if (k && !perubahan.length) return { id: k.id, nip: b.nip, nama: b.nama, hasil: 'sama' };
    if (b.lokasi && !lokasi.some((l) => kecil(l.nama) === kecil(b.lokasi))) gagal(`Lokasi "${b.lokasi}" belum ada di Pengaturan.`);
    const atasan = b.nip_atasan && karyawan.find((o) => kecil(o.nip) === kecil(b.nip_atasan)); if (b.nip_atasan && !atasan) gagal(`Atasan dengan NIP ${b.nip_atasan} tidak ditemukan.`);
    if (k && b.status === 'nonaktif' && lama.status === 'aktif') bolehNonaktif(k);
    const hasil = k ? 'berubah' : 'baru', id = simpanKaryawan(k?.id ?? null, { ...b, atasan_id: atasan?.id }), o = orang(id);
    Object.assign(o, { aktif: b.status === 'aktif', keluar: b.tgl_keluar ?? null, alasan: b.alasan_keluar ?? null }); return { id, nip: b.nip, nama: b.nama, hasil, perubahan };
  };
  const imporKaryawan = (baris, uji) => {
    const asal = structuredClone(karyawan), jumlahLog = log.length, catatan = [], sudah = [], nipBerkas = baris.map((b) => (b.nip ?? '').trim().toLowerCase()).filter(Boolean); let antre = baris.map((_, i) => i);
    for (;;) {
      const sisa = antre.filter((i) => { try { catatan[i] = imporSatu(baris[i], nipBerkas, sudah); sudah.push(catatan[i].id); return false; } catch (e) { catatan[i] = { nip: baris[i].nip, nama: baris[i].nama, hasil: 'gagal', pesan: e.message }; return true; } });
      if (!sisa.length || sisa.length === antre.length) break; antre = sisa;
    }
    if (uji) { karyawan.splice(0, karyawan.length, ...asal); log.splice(0, log.length - jumlahLog); }
    return catatan.map((c, i) => ({ baris: i + 1, ...c }));
  };
  const bolehNonaktif = (k) => { if (k.id === sayaId) gagal('Anda tidak bisa menonaktifkan akun sendiri.'); if (aset.some((a) => a.k === k.id)) gagal('Masih ada aset kantor yang belum dikembalikan.'); };
  const nonaktifkan = (id, alasan) => {
    const k = orang(id); bolehNonaktif(k);
    k.aktif = false; k.keluar = HARI_INI; k.alasan = alasan; catat(`Status ${k.nama}`, 'aktif', 'nonaktif');
  };
  const aktifkan = (id) => { const k = orang(id); k.aktif = true; k.keluar = null; k.alasan = null; catat(`Status ${k.nama}`, 'nonaktif', 'aktif'); };
  const buatAkun = (id) => { const k = orang(id); if (!k.email) gagal('Isi dulu email karyawan ini.'); catat(`Data ${k.nama}`, null, k.akun ? 'sandi direset' : 'akun login dibuat'); k.akun = true; k.gantiSandi = true; return { email: k.email, sandi: 'contohSandi7' }; };
  const simpanProfil = (f) => { Object.assign(orang(sayaId), f); catat(`Data ${orang(sayaId).nama}`, null, 'diubah'); };
  const gantiSandi = () => { orang(sayaId).gantiSandi = false; };
  const simpanDepartemen = (id, nama) => { if (departemen.some((d) => d.nama.toLowerCase() === nama.toLowerCase() && String(d.id) !== String(id))) gagal('Data ini sudah ada.'); const d = departemen.find((x) => String(x.id) === String(id)); if (d) { karyawan.forEach((k) => { if (k.departemen === d.nama) k.departemen = nama; }); d.nama = nama; } else departemen.push({ id: departemen.length + 1, nama, aktif: true }); catat(`Departemen ${nama}`, null, 'disimpan'); };
  const simpanJabatan = (id, nama) => { if (jabatan.some((d) => d.nama.toLowerCase() === nama.toLowerCase() && String(d.id) !== String(id))) gagal('Data ini sudah ada.'); const d = jabatan.find((x) => String(x.id) === String(id)); if (d) { karyawan.forEach((k) => { if (k.jabatan === d.nama) k.jabatan = nama; }); d.nama = nama; } else jabatan.push({ id: jabatan.length + 1, nama, aktif: true }); catat(`Jabatan ${nama}`, null, 'disimpan'); };
  const simpanLokasi = (id, f) => { const l = lokasi.find((x) => String(x.id) === String(id)); if (l) { catat(`Radius ${f.nama}`, l.radius + ' m', f.radius + ' m'); Object.assign(l, f); } else { lokasi.push({ id: lokasi.length + 1, ...f }); catat(`Lokasi ${f.nama}`, null, 'ditambahkan'); } };
  const simpanJadwal = (f) => { if (f.mulai < HARI_INI) gagal('Jadwal hanya bisa diubah mulai hari ini atau sesudahnya.'); if (versiJadwal.some((v) => v.mulai === f.mulai)) gagal('Data ini sudah ada.'); versiJadwal.push({ mulai: f.mulai, toleransi: f.toleransi, hari: Object.fromEntries(f.hari.map((h) => [h, [f.masuk, f.pulang]])) }); versiJadwal.sort((a, b) => a.mulai < b.mulai ? -1 : 1); catat('Jam kerja', null, 'berlaku mulai ' + f.mulai); };
  const tambahLibur = (f) => { if (libur.some((l) => l.tanggal === f.tanggal)) gagal('Data ini sudah ada.'); libur.push(f); libur.sort((a, b) => a.tanggal < b.tanggal ? -1 : 1); catat(`Hari libur ${f.nama}`, null, 'ditambahkan'); };
  const hapusLibur = (t) => { const i = libur.findIndex((l) => l.tanggal === t); catat(`Hari libur ${libur[i].nama}`, null, 'dihapus'); libur.splice(i, 1); };
  const simpanAturan = (isi) => { for (const [k, v] of Object.entries(isi)) { const a = aturan.find((x) => x.kunci === k); catat(a.nama, String(a.nilai), String(v)); a.nilai = v; } };
  const tambahPengumuman = (f) => { pengumuman.unshift({ id: Date.now(), ...f, tanggal: HARI_INI, dibaca: 0 }); };
  const kembalikanAset = (i) => { const a = aset[i]; catat(`Aset ${a.kode}`, orang(a.k).nama, 'di kantor'); a.k = null; a.sejak = null; return a.nama; };

  // ── Lain-lain ──
  const pengumuman = [
    { id: 1, judul: 'Stok opname akhir tahun', isi: 'Stok opname gudang dilakukan Sabtu, 19 Desember. Tim Operations masuk pukul 07.00 dan absen seperti biasa di titik Gudang.', untuk: 'Operations', tanggal: '2026-12-14', dibaca: 5 },
    { id: 2, judul: 'Libur Natal dan penutupan periode', isi: 'Kantor libur Jumat, 25 Desember. Koreksi absen dan lembur periode Desember paling lambat diajukan Kamis, 24 Desember.', untuk: 'Semua karyawan', tanggal: '2026-12-10', dibaca: 22 },
    { id: 3, judul: 'Kajian rutin pekan kedua', isi: 'Kajian rutin diadakan Jumat setelah salat Jumat di musala kantor pusat. Karyawan remote dapat mengikuti lewat tautan yang dibagikan di grup.', untuk: 'Semua karyawan', tanggal: '2026-12-08', dibaca: 25 },
  ];
  const aset = [
    { kode: 'LPT-004', nama: 'Laptop 14 inci', kondisi: 'baik', k: 5, sejak: '2024-02-12' }, { kode: 'LPT-007', nama: 'Laptop 15 inci', kondisi: 'baik', k: 14, sejak: '2025-01-20' },
    { kode: 'KMR-001', nama: 'Kamera mirrorless', kondisi: 'baik', k: 7, sejak: '2024-06-10' }, { kode: 'MTR-002', nama: 'Motor operasional', kondisi: 'baik', k: 12, sejak: '2025-01-06' },
    { kode: 'LPT-002', nama: 'Laptop 14 inci', kondisi: 'rusak', k: null, sejak: null }, { kode: 'TBL-001', nama: 'Tablet kasir', kondisi: 'baik', k: 20, sejak: '2025-08-04' },
  ];
  log.push(
    { waktu: '2026-12-15 13:40', oleh: 2, teks: 'Izin Utari Handayani', lama: 'menunggu', baru: 'disetujui' },
    { waktu: '2026-12-11 09:05', oleh: 1, teks: 'Gaji pokok Teguh Santoso', lama: 'Rp2.900.000', baru: 'Rp3.000.000', rahasia: true },
    { waktu: '2026-12-08 10:12', oleh: 2, teks: 'Radius Gudang', lama: '100 m', baru: '150 m' },
    { waktu: '2026-12-07 08:20', oleh: 2, teks: 'Karyawan baru Yudha Permana', lama: null, baru: 'AG-025' },
    { waktu: '2026-11-26 09:30', oleh: 1, teks: 'Periode November 2026', lama: 'berjalan', baru: 'dikunci' },
  );
  beriTahu(3, 'Slip gaji tersedia', 'Slip gaji periode November 2026 sudah bisa dilihat.', 'slip');

  window.Data = {
    contoh: true, fitur: () => true, mulai: async () => true, masuk: async () => true, keluar: async () => {}, get sayaId() { return sayaId; }, set sayaId(v) { sayaId = v; }, get rekan() { return karyawan.filter((k) => k.aktif); }, get posisi() { return [...new Set(karyawan.map((k) => k.posisi).filter(Boolean))].sort(); },
    departemen, jabatan, versiJadwal, simpanKaryawan, imporKaryawan, aktifkan, buatAkun, simpanProfil, gantiSandi, simpanDepartemen, simpanJabatan, simpanLokasi, simpanJadwal, tambahLibur, hapusLibur, simpanAturan, tambahPengumuman, kembalikanAset,
    HARI_INI, get jam() { return jam; }, set jam(v) { jam = v; }, tambah, hariKe, rentang, menit, periode, libur, lokasi, jenisIzin, aturan, atur, KOMPONEN,
    karyawan, orang, mutasi, saldo, dapatCuti, jadwal, hariKerja, izin, koreksi, lembur, absensi, kunci, kode, rekap, gaji, tunggu, tinjau, cekTelat,
    cekIzin, ajukanIzin, ajukanKoreksi, putuskan, absenMasuk, absenPulang, tandaiDitinjau, ubahPeran, nonaktifkan, pengumuman, aset, log, notifikasi,
  };
})();
