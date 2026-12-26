// Ekspor dan impor karyawan lewat Excel. Aturan pembaruannya ada di database (fungsi impor_karyawan).
(() => {
  'use strict';
  const KOLOM = [ // judul di Excel, nama di database, lebar kolom, tambahan
    ['NIP', 'nip', 12], ['Nama', 'nama', 28], ['Email', 'email', 28], ['HP', 'hp', 16], ['Departemen', 'departemen', 18, 'pilih'], ['Jabatan', 'jabatan', 16, 'pilih'], ['Pekerjaan', 'posisi', 20], ['NIP Atasan', 'nip_atasan', 12],
    ['Status Kerja', 'ikatan', 13, 'pilih'], ['Tanggal Bergabung', 'tgl_masuk', 18, 'tanggal'], ['Akhir Kontrak', 'tgl_akhir_kontrak', 15, 'tanggal'], ['Tempat Kerja', 'mode_kerja', 14, 'pilih'], ['Lokasi', 'lokasi', 18, 'pilih'],
    ['Alamat', 'alamat', 36], ['Pendidikan', 'pendidikan', 14], ['Status', 'status', 11, 'pilih'], ['Tanggal Keluar', 'tgl_keluar', 15, 'tanggal'], ['Alasan Keluar', 'alasan_keluar', 26],
  ].map(([judul, kunci, lebar, jenis]) => ({ judul, kunci, lebar, jenis }));
  const rapi = (s) => String(s).toLowerCase().replace(/[^a-z]/g, ''), kapital = (s) => s ? s[0].toUpperCase() + s.slice(1) : s;

  // Satu karyawan dalam bentuk yang sama dengan app.isi_karyawan di database
  const isi = (k) => {
    const D = window.Data, a = D.karyawan.find((o) => String(o.id) === String(k.atasan));
    const o = { nip: k.nip, nama: k.nama, email: k.email, hp: k.hp, departemen: k.departemen, jabatan: k.jabatan, posisi: k.posisi, nip_atasan: a?.nip, ikatan: k.ikatan, tgl_masuk: k.masuk, tgl_akhir_kontrak: k.akhir, mode_kerja: k.mode,
      lokasi: D.lokasi.find((l) => String(l.id) === String(k.lokasi))?.nama, alamat: k.alamat, pendidikan: k.pendidikan, status: k.aktif ? 'aktif' : 'nonaktif', tgl_keluar: k.keluar, alasan_keluar: k.alasan };
    return Object.fromEntries(Object.entries(o).map(([n, v]) => [n, v || null]));
  };

  const PETUNJUK = [
    'Satu baris adalah satu karyawan. Baris yang tidak diubah akan dilewati, jadi tidak perlu dihapus.',
    'Karyawan dikenali dari NIP. Bila NIP-nya belum terdaftar, dicari nama yang sama persis lalu datanya diperbarui, termasuk NIP-nya.',
    'NIP dan nama yang sama-sama belum terdaftar akan ditambahkan sebagai karyawan baru.',
    'Untuk karyawan yang resign, ubah Status menjadi Nonaktif dan isi Tanggal Keluar. Jangan hapus barisnya.',
    'Menghapus baris di Excel tidak menghapus karyawan di ReTalent.',
    'Sel yang dikosongkan ikut mengosongkan datanya. Kolom yang dihapus seluruhnya dibiarkan seperti semula.',
    'Departemen, Jabatan, dan Lokasi harus sudah ada di menu Pengaturan.',
    'Setelah berkas dipilih, ReTalent menampilkan semua perubahan lebih dulu. Tidak ada yang tersimpan sebelum tombol Terapkan ditekan.',
  ];
  const ekspor = (daftar) => {
    const D = window.Data, nama = (l) => l.filter((o) => o.aktif !== false).map((o) => o.nama);
    const pilihan = { departemen: nama(D.departemen), jabatan: nama(D.jabatan), ikatan: ['Tetap', 'Kontrak', 'Magang'], mode_kerja: ['Kantor', 'Remote', 'Lapangan'], lokasi: nama(D.lokasi), status: ['Aktif', 'Nonaktif'] };
    const kunci = Object.keys(pilihan), tinggi = Math.max(...kunci.map((n) => pilihan[n].length));
    const rumus = (n) => { const i = kunci.indexOf(n), h = String.fromCharCode(65 + i); return pilihan[n]?.length ? `Pilihan!$${h}$2:$${h}$${pilihan[n].length + 1}` : null; };
    return window.Excel.tulis([
      { nama: 'Karyawan', kolom: KOLOM.map((c) => ({ judul: c.judul, lebar: c.lebar, tanggal: c.jenis === 'tanggal', pilihan: c.jenis === 'pilih' ? rumus(c.kunci) : null })),
        baris: daftar.map((k) => { const o = isi(k); return KOLOM.map((c) => ['ikatan', 'mode_kerja', 'status'].includes(c.kunci) ? kapital(o[c.kunci]) : o[c.kunci]); }) },
      { nama: 'Pilihan', kolom: kunci.map((n) => ({ judul: KOLOM.find((c) => c.kunci === n).judul })), baris: Array.from({ length: tinggi }, (_, i) => kunci.map((n) => pilihan[n][i])) },
      { nama: 'Petunjuk', bungkus: true, kolom: [{ judul: 'Cara memakai berkas ini', lebar: 100 }], baris: PETUNJUK.map((p) => [p]) },
    ]);
  };

  const bacaCsv = (teks) => {
    teks = teks.replace(/^\ufeff/, ''); const awal = teks.split('\n')[0], pisah = [';', '\t', ','].sort((a, b) => awal.split(b).length - awal.split(a).length)[0], hasil = [[]]; let sel = '', dalam = false;
    for (let i = 0; i < teks.length; i++) { const c = teks[i]; if (dalam) { if (c !== '"') sel += c; else if (teks[i + 1] === '"') { sel += '"'; i++; } else dalam = false; } else if (c === '"') dalam = true; else if (c === pisah || c === '\n') { hasil.at(-1).push(sel); sel = ''; if (c === '\n') hasil.push([]); } else sel += c; }
    hasil.at(-1).push(sel); return hasil;
  };
  const BULAN = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'], INGGRIS = { may: 'mei', aug: 'agu', oct: 'okt', dec: 'des' };
  // 20/10/2025, 20-10-2025, atau 20 Oktober 2025 → 2025-10-20
  const tanggalIso = (t) => {
    const iso = (y, b, h) => `${y}-${String(b).padStart(2, '0')}-${h.padStart(2, '0')}`;
    let m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(t); if (m) return iso(m[3], m[2], m[1]);
    m = /^(\d{1,2})[ -]([a-z]{3})[a-z]*[ -](\d{4})$/i.exec(t); const b = m && BULAN.indexOf(INGGRIS[m[2].toLowerCase()] ?? m[2].toLowerCase()); return m && b >= 0 ? iso(m[3], b + 1, m[1]) : t;
  };
  // Berkas → { baris: [{ nip, nama, … }], nomor: [nomor baris di Excel], abaikan: [judul kolom yang tidak dikenal] }
  const baca = async (berkas) => {
    if (!berkas?.size) throw new Error('Pilih berkasnya dulu.');
    const data = await berkas.arrayBuffer(), tanda = [...new Uint8Array(data, 0, Math.min(4, data.byteLength))].map((b) => b.toString(16).padStart(2, '0')).join(''); let tabel, geser = 0;
    if (tanda === '504b0304') { try { ({ baris: tabel, geser } = await window.Excel.baca(data)); } catch (e) { console.error(e); throw new Error('Berkas Excel ini tidak bisa dibaca. Simpan ulang sebagai .xlsx, lalu coba lagi.'); } }
    else if (tanda === 'd0cf11e0') throw new Error('Berkas ini berformat .xls lama atau dikunci kata sandi. Simpan ulang sebagai .xlsx tanpa kata sandi.');
    else { let teks = new TextDecoder().decode(data); if (teks.includes('\ufffd')) teks = new TextDecoder('windows-1252').decode(data); tabel = bacaCsv(teks); }
    const judul = Array.from(tabel[0] ?? [], (j) => rapi(j ?? '')), letak = KOLOM.map((c) => judul.indexOf(rapi(c.judul)));
    if (letak[0] < 0 && letak[1] < 0) throw new Error('Kolom NIP dan Nama tidak ditemukan di baris pertama. Pakai berkas hasil ekspor atau format kosong.');
    const nilai = (v, c) => {
      if (typeof v === 'number') return c.jenis === 'tanggal' ? window.Excel.tanggal(v + geser) : c.kunci === 'hp' && /^8\d{7,}$/.test(v) ? '0' + v : String(v);
      v = String(v ?? '').trim().replace(/^'(?=[=+\-@])/, ''); return c.jenis === 'tanggal' ? tanggalIso(v) : c.kunci === 'hp' && /^8\d{7,}$/.test(v) ? '0' + v : v; // Excel sering membuang angka 0 di depan nomor HP
    };
    const hasil = { baris: [], nomor: [], abaikan: Array.from(tabel[0], (j) => String(j ?? '').trim()).filter((j) => j && !KOLOM.some((c) => rapi(c.judul) === rapi(j))) };
    tabel.slice(1).forEach((b, i) => { if (!b.some((v) => String(v ?? '').trim())) return; hasil.nomor.push(i + 2); hasil.baris.push(Object.fromEntries(KOLOM.flatMap((c, n) => letak[n] < 0 ? [] : [[c.kunci, nilai(b[letak[n]], c)]]))); });
    if (!hasil.baris.length) throw new Error('Berkas ini belum berisi karyawan.');
    return hasil;
  };
  window.Berkas = { KOLOM, isi, ekspor, baca };
})();
