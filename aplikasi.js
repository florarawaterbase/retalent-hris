// ReTalent HRIS AEMKA: satu set halaman, menyesuaikan peran yang masuk.
(() => {
  'use strict';
  const D = window.Data;
  const $ = (s, a = document) => a.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const rp = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID');
  const id = (n) => n.toLocaleString('id-ID');
  const nolRedup = (n) => n ? id(n) : '<span class="nol">0</span>';
  const jam = (j) => j ? j.replace(':', '.') : '–';
  const tgl = (t, o = { day: 'numeric', month: 'short' }) => new Date(t + 'T12:00').toLocaleDateString('id-ID', o);
  const tglPanjang = (t) => tgl(t, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const rentangTgl = (a, b) => a === b ? tgl(a) : a.slice(0, 7) === b.slice(0, 7) ? `${+a.slice(8)}–${tgl(b)}` : `${tgl(a)} – ${tgl(b)}`;
  const kapital = (s) => s[0].toUpperCase() + s.slice(1);

  const GAMBAR = {
    rumah: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    kisi: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9.5 10v10M14.5 10v10M8 3v4M16 3v4"/>',
    cuti: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 4-4"/>',
    orang: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5a3.5 3.5 0 0 1 0 6.5M18 14.6c1.8.9 3 2.9 3 5.4"/>',
    dompet: '<path d="M18 8V6a1 1 0 0 0-1-1H6a2 2 0 0 0 0 4h13a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V7"/><path d="M16 14h.01"/>',
    corong: '<path d="M4 10v4h3l8 4V6l-8 4zM18.5 9.5a4 4 0 0 1 0 5M8 14l1 5"/>',
    kotak: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
    atur: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    dokumen: '<path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v4h4M9 12h6M9 16h6"/>',
    surat: '<rect x="4" y="5.500" width="16" height="13" rx="2"/><path d="m4.500 7.500 7.500 6 7.500-6"/>', masuk: '<path d="M4 13 6.500 5h11L20 13v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4 13h5a3 3 0 0 0 6 0h5"/>',
    riwayat: '<path d="M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5M12 8v4.5l3 1.8"/>',
    jam: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4.5l3 1.8"/>',
    lembur: '<path d="M14.500 5.800A8 8 0 1 0 18.750 11M11 9v4.500l3 1.800M19 3v6M16 6h6"/>',
    profil: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c0-3.6 3.1-6.500 7-6.500s7 2.900 7 6.500"/>',
    lonceng: '<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6M10 19.5a2.2 2.2 0 0 0 4 0"/>',
    keluar: '<path d="M10 4H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4M14 8l4 4-4 4M18 12H9"/>',
    cek: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', silang: '<path d="M6 6l12 12M18 6 6 18"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    unduh: '<path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14"/>', gembok: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    titik: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>', tambah: '<path d="M12 5v14M5 12h14"/>', cetak: '<path d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2M7 14h10v6H7z"/>',
  };
  const ikon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${GAMBAR[n]}</svg>`;

  // ── Keadaan ──
  const alamatApp = () => location.protocol === 'file:' ? 'alamat aplikasi' : location.origin + location.pathname.replace(/index\.html$/, '');
  const kini = () => D.periode.find((p) => p.mulai <= D.HARI_INI && D.HARI_INI <= p.selesai) ?? D.periode[0]; // periode yang memuat hari ini
  const S = { rute: '', per: kini()?.id, dep: '', cari: '', tampil: 'lembar', status: 'menunggu', aset: '', kategori: '', saran: 'baru', draf: {}, tab: 'pengajuan', tabLembur: 'pengajuan', tahun: D.HARI_INI.slice(0, 4) };
  const saya = () => D.orang(D.sayaId);
  const hr = () => saya().peran !== 'karyawan';
  const superA = () => saya().peran === 'super_admin';
  const per = () => D.periode.find((p) => String(p.id) === String(S.per));
  const sama = (a, b) => String(a) === String(b);
  const lokasiOrang = (k) => D.lokasi.find((l) => sama(l.id, k.lokasi));
  const titikKantor = (k) => lokasiOrang(k) ?? (D.lokasi.length === 1 ? D.lokasi[0] : undefined); // satu kantor: tidak perlu diatur per orang
  const titikAbsen = (a) => D.lokasi.find((l) => sama(l.id, a.lokasi)) ?? titikKantor(D.orang(a.k));
  const jarakDari = (a, m) => `${id(m)} m dari ${titikAbsen(a)?.nama ?? 'kantor'}`;
  const luarRadius = (a) => Math.max(a.jarak ?? 0, a.jarakPulang ?? 0) > (titikAbsen(a)?.radius ?? 0);
  const bolehPutus = (k) => hr() && (superA() || !sama(k, D.sayaId)); // Admin tidak memutuskan miliknya sendiri
  const jumlahCuti = (k, th, ...jenis) => D.mutasi.filter((m) => m.k === k && m.tahun === +th && jenis.includes(m.jenis)).reduce((s, m) => s + m.jumlah, 0);
  const tanda = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + id(Math.abs(n));
  const jumlahTunggu = () => D.tunggu().length + D.tinjau().length;
  const aktif = () => D.karyawan.filter((k) => k.aktif);

  const MENU = [
    ['ringkasan', 'Ringkasan', 'rumah', hr], ['kehadiran', 'Kehadiran', 'kisi', hr], ['cuti', 'Cuti & izin', 'cuti', hr], ['lembur', 'Lembur', 'lembur', hr], ['karyawan', 'Karyawan', 'orang', hr],
    ['gaji', 'Gaji', 'dompet', superA], ['pengumuman', 'Pengumuman', 'corong', hr], ['dokumen', 'Dokumen', 'dokumen', hr], ['saran-masuk', 'Saran masuk', 'masuk', hr], ['aset', 'Aset kantor', 'kotak', hr], ['log', 'Log aktivitas', 'riwayat', hr], ['pengaturan', 'Pengaturan', 'atur', hr],
  ];
  const MENU_SAYA = [['saya', 'Absen', 'jam'], ['riwayat', 'Riwayat', 'kisi'], ['izin', 'Izin', 'cuti'], ['slip', 'Slip gaji', 'dompet'], ['rekan', 'Rekan kerja', 'orang'], ['dokumen', 'Dokumen', 'dokumen'], ['profil', 'Profil saya', 'profil'], ['saran', 'Kotak saran', 'surat']];
  const menuHr = () => MENU.filter((m) => D.fitur(m[0]) && m[3]());
  const menuSaya = () => MENU_SAYA.filter((m) => D.fitur(m[0]) && !(m[0] === 'dokumen' && hr())); // Human Growth membukanya dari Kelola
  const lemburTunggu = () => D.lembur.filter((l) => l.status === 'menunggu').length;
  const saranBaru = () => D.saran.filter((r) => !r.selesai).length;
  const rutePertama = () => (menuHr()[0] ?? menuSaya()[0])[0];

  // ── Potongan tampilan ──
  const kepala = (judul, sub = '', aksi = '') => `<div class="kepala"><div><h1>${judul}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${aksi ? `<div class="aksi">${aksi}</div>` : ''}</div>`;
  const inisial = (n) => esc(n.split(' ').map((x) => x[0]).slice(0, 2).join(''));
  const kartuOrang = (k, sub) => `<div class="orang"><span class="inisial" aria-hidden="true">${inisial(k.nama)}</span><div><b>${esc(k.nama)}</b><small>${sub ?? esc(k.departemen)}</small></div></div>`;
  const CAP = { menunggu: ['tunggu', 'jam', 'Menunggu'], disetujui: ['ya', 'cek', 'Disetujui'], ditolak: ['tidak', 'silang', 'Ditolak'], dibatalkan: ['', 'silang', 'Dibatalkan'], dikabarkan: ['ya', 'cek', 'Dikabarkan'], dikunci: ['', 'gembok', 'Dikunci'], berjalan: ['', 'jam', 'Berjalan'] };
  const cap = (s) => `<span class="cap ${CAP[s][0]}">${ikon(CAP[s][1])}${CAP[s][2]}</span>`;
  const opsi = (daftar, pilih) => daftar.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(pilih) ? ' selected' : ''}>${esc(l)}</option>`).join('');
  const pilihPeriode = () => `<select data-ubah="per" aria-label="Periode">${opsi(D.periode.map((p) => [p.id, `${p.nama} (${rentangTgl(p.mulai, p.selesai)})`]), S.per)}</select>`;
  const pilihDep = (dari = D.karyawan) => `<select data-ubah="dep" aria-label="Departemen">${opsi([['', 'Semua departemen'], ...[...new Set(dari.map((k) => k.departemen))].sort().map((d) => [d, d])], S.dep)}</select>`;
  const kotakCari = (teks = 'Cari nama atau NIP') => `<input type="search" data-cari value="${esc(S.cari)}" placeholder="${teks}" aria-label="${teks}">`;
  const saring = (list) => list.filter((k) => (!S.dep || k.departemen === S.dep) && (k.nama + (k.nip ?? '')).toLowerCase().includes(S.cari.toLowerCase()));

  const jamDari = (menit) => id(Math.round(menit / .6) / 100); // 100 menit = 1,67 jam
  const ringkasPengajuan = (p) => {
    if (p.jns === 'izin') return { judul: D.jenisIzin[p.jenis].nama, isi: `${rentangTgl(p.mulai, p.selesai)}, ${p.setengah ? `setengah hari (${p.setengah})` : id(p.hari) + ' hari kerja'}` };
    if (p.jns === 'lembur') return { judul: 'Lembur', isi: `${tgl(p.tanggal)}, ${jam(p.mulai)}–${jam(p.selesai)} (${jamDari(p.menit)} jam)` };
    return { judul: 'Koreksi absen', isi: `${tgl(p.tanggal)}, masuk ${jam(p.masuk)}, pulang ${jam(p.pulang)}` };
  };

  // Kabar terlambat dipasangkan dengan absennya. Yang terlambat tanpa mengabarkan ikut tampil; yang akhirnya izin tidak.
  const kabarPada = (k, t) => D.telat.find((q) => sama(q.k, k) && q.tanggal === t);
  const izinMenutup = (k, t) => D.izin.some((p) => sama(p.k, k) && ['menunggu', 'disetujui'].includes(p.status) && p.setengah !== 'siang' && p.mulai <= t && t <= p.selesai);
  const wajibKabar = (t) => D.fitur('izin') && t >= (D.aturan.find((a) => a.kunci === 'absen_mulai')?.nilai ?? ''); // sebelum absen dipakai, belum ada tempat mengabarkan
  const daftarTelat = (dari, sampai) => {
    const di = (x) => x.tanggal >= dari && x.tanggal <= sampai, semua = new Set([...D.telat.filter(di), ...[...D.absensi.values()].filter((a) => a.telat && di(a))].map((x) => D.kunci(x.k, x.tanggal)));
    return [...semua].map((n) => { const [k, t] = n.split('|'); return { k: D.orang(k), t, q: kabarPada(k, t), a: D.absensi.get(n) }; }).filter((x) => x.k && (x.a || !izinMenutup(x.k.id, x.t)))
      .sort((a, b) => a.t !== b.t ? a.t < b.t ? 1 : -1 : (a.a?.masuk ?? a.q.tiba) < (b.a?.masuk ?? b.q.tiba) ? -1 : 1);
  };
  const capTelat = ({ t, q, a }) => a ? q ? `<span class="cap ya">${ikon('cek')}Tiba ${jam(a.masuk)}</span>` : wajibKabar(t) ? `<span class="cap tidak">${ikon('silang')}Tanpa kabar</span>` : '' : t === D.HARI_INI ? `<span class="cap tunggu">${ikon('jam')}Belum tiba</span>` : '';

  // Satu sel lembar periode; dipakai di lembar HR dan kalender karyawan
  const sel = (k, t, x = D.kode(k, t)) => {
    const separuh = x.izin?.setengah, huruf = x.izin ? D.jenisIzin[x.izin.jenis].huruf : '';
    let kelas = x.kode, isi = '';
    if (x.kode === 'T') isi = x.a.telat; else if (x.kode === 'A') isi = 'A';
    else if (huruf) { kelas = 'X' + (separuh ? ' separuh' : ''); isi = huruf; }
    if (!x.kode || x.kode === '-' || x.kode === 'L') kelas = x.kode === 'L' ? 'L' : 'kosongkan';
    const baris = [tgl(t, { weekday: 'long', day: 'numeric', month: 'long' })];
    if (x.a) baris.push(`Masuk ${jam(x.a.masuk)}, pulang ${jam(x.a.pulang)}`);
    if (x.a?.telat) baris.push(`Terlambat ${x.a.telat} menit`);
    const kabarnya = kabarPada(k.id, t); if (kabarnya) baris.push(`Mengabarkan tiba sekitar ${jam(kabarnya.tiba)}`);
    if (x.a?.jarak != null) baris.push(jarakDari(x.a, x.a.jarak));
    if (x.a?.sumber !== 'aplikasi' && x.a) baris.push(x.a.sumber === 'impor' ? 'Dari impor Excel' : 'Dari koreksi yang disetujui');
    if (x.izin) baris.push(D.jenisIzin[x.izin.jenis].nama + (separuh ? ` setengah hari (${separuh})` : ''));
    if (x.kode === 'A') baris.push('Alpa: tidak absen dan tidak ada izin');
    if (x.kode === 'B') baris.push('Belum absen');
    if (x.kode === 'L') baris.push(x.nama ?? 'Libur mingguan');
    return { kelas, isi, teks: baris.join('\n'), diam: ['', '-'].includes(x.kode), ada: !!x.a };
  };
  const legenda = () => {
    const l = (k, isi, t) => `<div><span class="sel ${k}"><span>${isi}</span></span>${t}</div>`;
    const izin = D.fitur('izin') ? `${l('X', 'C', 'Cuti')}${l('X', 'D', 'Surat dokter')}${l('X', 'S', 'Sakit')}${l('X', 'I', 'Izin')}${Object.values(D.jenisIzin).some((j) => j.huruf === 'K') ? l('X', 'K', 'Cuti khusus') : ''}${l('X separuh', 'C', 'Setengah hari')}` : '';
    return `<div class="legenda">${l('H', '', 'Hadir')}${l('T', '21', 'Terlambat (menit)')}${l('A', 'A', 'Alpa')}${izin}${l('B', '', 'Belum absen')}</div>`;
  };

  // ══════════ Halaman HR ══════════
  const H = {};

  const uraiTinjau = (a) => `${a.tanggal === D.HARI_INI ? 'Hari ini' : tgl(a.tanggal)} ${jam(a.masuk)}${a.jarak == null ? '' : ', ' + jarakDari(a, a.jarak)}${a.jarakPulang == null ? '' : `, pulang ${jam(a.pulang)}, ${id(a.jarakPulang)} m`}${a.akurasi > D.gpsMaks ? `, akurasi GPS ${id(a.akurasi)} m` : ''}`;
  // Bahan briefing pagi: yang masih menunggu keputusan ikut ditampilkan, karena sakit mendadak biasanya baru diajukan pagi itu
  const lamaIzin = (q) => q.setengah ? `Setengah hari ${q.setengah}` : 'Sehari penuh';
  const daftarIzin = (list, kosong) => list.length ? `<ul class="briefing">${list.map((q) => `<li>${kartuOrang(D.orang(q.k), esc(D.jenisIzin[q.jenis].nama) + (q.selesai > D.HARI_INI ? `, sampai ${tgl(q.selesai)}` : ''))}<div class="tanda"><span class="cap durasi">${lamaIzin(q)}</span>${q.status === 'menunggu' ? cap('menunggu') : ''}</div><p>${esc(q.alasan)}</p></li>`).join('')}</ul>` : `<p class="kosong">${kosong}</p>`;
  const aksiPutus = (q) => bolehPutus(q.k) ? `<button class="tb ringkas" data-aksi="tolak" data-id="${q.id}">Tolak</button><button class="tb ringkas utama" data-aksi="setuju" data-id="${q.id}">Setujui</button>` : '<span class="redup kecil">Diputuskan Super Admin</span>';
  const barisAntre = (k, sub, aksi, isi) => `<li>${kartuOrang(k, esc(sub))}<div class="aksi">${aksi}</div><p>${isi}</p></li>`;
  H.ringkasan = () => {
    const p = kini(), semua = aktif().map((k) => ({ k, x: D.kode(k, D.HARI_INI) }));
    const hadir = semua.filter((s) => s.x.kode === 'H'), telat = semua.filter((s) => s.x.kode === 'T'), belum = semua.filter((s) => s.x.kode === 'B'), izin = semua.filter((s) => s.x.izin && !s.x.a);
    const bagian = [['hadir', 'Hadir', hadir], ['telat', 'Terlambat', telat], ['izin', 'Cuti & izin', izin], ['belum', 'Belum absen', belum]].filter((b) => b[2].length);
    const antre = [
      ...D.tinjau().map((a) => ({ k: D.orang(a.k), judul: luarRadius(a) ? 'Absen di luar radius' : 'Lokasi absen kurang akurat', isi: uraiTinjau(a), alasan: a.catatan, aksi: `<button class="tb ringkas" data-aksi="absen-rinci" data-k="${a.k}" data-t="${a.tanggal}">Lihat</button><button class="tb ringkas" data-aksi="tinjau" data-k="${a.k}" data-t="${a.tanggal}">Terima absen</button>` })),
      ...D.tunggu().map((q) => ({ k: D.orang(q.k), ...ringkasPengajuan(q), alasan: q.alasan, aksi: (q.lampiran ? `<button class="tb ringkas" data-aksi="izin" data-id="${q.id}">Lihat surat</button>` : '') + aksiPutus(q) })),
    ];
    const cutiIni = D.jadwal(D.HARI_INI) ? D.izin.filter((q) => ['disetujui', 'menunggu'].includes(q.status) && q.mulai <= D.HARI_INI && D.HARI_INI <= q.selesai && D.orang(q.k)?.aktif).sort((a, b) => D.orang(a.k).nama.localeCompare(D.orang(b.k).nama)) : [];
    const [cuti, lainnya] = [true, false].map((c) => cutiIni.filter((q) => /^cuti/i.test(D.jenisIzin[q.jenis].nama) === c)), sudah = semua.filter((o) => o.x.a).sort((a, b) => a.x.a.masuk < b.x.a.masuk ? -1 : 1);
    const telatIni = daftarTelat(D.HARI_INI, D.HARI_INI), telatNanti = D.telat.filter((q) => q.tanggal > D.HARI_INI && D.orang(q.k)?.aktif && !izinMenutup(q.k, q.tanggal)).sort((a, b) => a.tanggal + a.tiba < b.tanggal + b.tiba ? -1 : 1);
    const batas = D.tambah(D.HARI_INI, 30);
    const catatan = [
      ...aktif().filter((k) => k.akhir && k.akhir <= batas).sort((a, b) => a.akhir < b.akhir ? -1 : 1).map((k) => [k, `Kontrak berakhir ${tgl(k.akhir, { day: 'numeric', month: 'short', year: 'numeric' })}`]),
      ...aktif().map((k) => [k, D.rekap(k, p).terlambat]).filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).map(([k, n]) => [k, `${n} kali terlambat periode ini`]),
      ...aktif().filter((k) => D.kode(k, D.tambah(D.HARI_INI, -1)).kode === 'A').map((k) => [k, 'Alpa kemarin']),
    ];
    return kepala(kapital(tgl(D.HARI_INI, { weekday: 'long', day: 'numeric', month: 'long' })), `Periode ${p.nama} ditutup setelah ${tgl(p.selesai, { day: 'numeric', month: 'long' })}.`) + `
    <div class="kolom">
      <div class="tumpuk">
      ${D.fitur('izin') ? `<div class="kolom rata"><section class="panel"><header><h2>Cuti hari ini</h2><span class="hitung">${cuti.length}</span></header>${daftarIzin(cuti, 'Tidak ada yang cuti.')}</section>
      <section class="panel"><header><h2>Izin & sakit hari ini</h2><span class="hitung">${lainnya.length}</span></header>${daftarIzin(lainnya, 'Tidak ada yang izin atau sakit.')}</section></div>
      <section class="panel"><header><h2>Terlambat hari ini</h2><span class="hitung">${telatIni.length}</span></header>
        ${telatIni.length ? `<ul class="briefing">${telatIni.map((x) => `<li>${kartuOrang(x.k, x.q ? `Perkiraan tiba ${jam(x.q.tiba)}` : `Tiba ${jam(x.a.masuk)}, terlambat ${x.a.telat} menit`)}<div class="tanda">${capTelat(x)}</div>${x.q ? `<p>${esc(x.q.alasan)}</p>` : ''}</li>`).join('')}</ul>` : '<p class="kosong">Belum ada yang terlambat atau mengabarkan akan terlambat.</p>'}
        ${telatNanti.length ? `<div class="badan pisah"><h3>Sudah mengabarkan untuk hari berikutnya</h3><p class="kecil">${telatNanti.map((q) => `${esc(D.orang(q.k).nama)} <span class="redup">(${tgl(q.tanggal)}, tiba ${jam(q.tiba)})</span>`).join(', ')}</p></div>` : ''}</section>` : ''}
      <section class="panel"><header><h2>Perlu keputusan</h2>${antre.length ? `<span class="hitung oranye">${antre.length}</span>` : ''}</header>
        ${antre.length ? `<ul class="antre">${antre.map((a) => barisAntre(a.k, a.judul, a.aksi, `${esc(a.isi)}. <span class="redup">${esc(a.alasan)}</span>`)).join('')}</ul>` : '<p class="kosong">Tidak ada yang menunggu. Pengajuan baru akan muncul di sini.</p>'}
      </section></div>
      <div class="tumpuk">
        <section class="panel"><header><h2>Kehadiran hari ini</h2><span class="redup kecil">${semua.length} orang</span></header>
          ${bagian.length ? '' : '<p class="kosong">Hari ini libur.</p>'}<div class="badan"${bagian.length ? '' : ' hidden'}><div class="pita" aria-hidden="true">${bagian.map((b) => `<i class="w-${b[0]}" style="flex:${b[2].length}"></i>`).join('')}</div>
          <div class="uraian">${bagian.map((b) => `<div><i class="w-${b[0]}"></i>${b[1]}<b>${b[2].length}</b></div>`).join('')}</div></div>
          ${belum.length ? `<div class="badan pisah"><h3>Belum absen (${belum.length})</h3><p class="kecil">${belum.map((s) => esc(s.k.nama) + (cutiIni.some((q) => sama(q.k, s.k.id)) ? ' <span class="redup">(izinnya menunggu)</span>' : kabarPada(s.k.id, D.HARI_INI) ? ` <span class="redup">(tiba sekitar ${jam(kabarPada(s.k.id, D.HARI_INI).tiba)})</span>` : '')).join(', ')}</p></div>` : ''}
          ${sudah.length ? `<div class="badan pisah"><h3>Sudah absen (${sudah.length})</h3><ul class="jam-masuk">${sudah.map(({ k, x }) => `<li><span>${esc(k.nama)}</span><b${x.a.telat ? ' class="telat"' : ''}>${jam(x.a.masuk)}</b></li>`).join('')}</ul></div>` : ''}
        </section>
        <section class="panel"><header><h2>Perlu diperhatikan</h2></header>
          ${catatan.map(([k, t]) => `<button class="baris" data-aksi="karyawan" data-k="${k.id}"><b style="font-weight:600;white-space:nowrap">${esc(k.nama)}</b><span class="redup kecil angka">${t}</span></button>`).join('') || '<p class="kosong">Tidak ada catatan.</p>'}
        </section>
      </div>
    </div>`;
  };

  H.kehadiran = () => {
    const p = per(), daftar = saring(D.karyawan.filter((k) => k.masuk <= p.selesai && (!k.keluar || k.keluar >= p.mulai)));
    const tab = [['lembar', 'Lembar'], ['rekap', 'Rekap'], ['harian', 'Hari ini']];
    const isi = !daftar.length ? '<p class="kosong">Tidak ada karyawan yang cocok dengan pencarian ini.</p>' : S.tampil === 'lembar' ? lembar(daftar, p) : S.tampil === 'rekap' ? rekap(daftar, p) : harian(daftar);
    return kepala('Kehadiran', S.tampil === 'harian' ? tglPanjang(D.HARI_INI) : `${p.nama}, ${rentangTgl(p.mulai, p.selesai)}. ${D.hariKerja(p.mulai, p.selesai)} hari kerja.`, `<button class="tb" data-aksi="ekspor">${ikon('unduh')}Unduh rekap</button><button class="tb" data-aksi="impor-absen">Impor absensi</button>`) + `
    <div class="saring"><div class="pilah" role="group" aria-label="Tampilan">${tab.map(([v, l]) => `<button data-set="tampil" data-nilai="${v}" aria-pressed="${S.tampil === v}">${l}</button>`).join('')}</div>${S.tampil === 'harian' ? '' : pilihPeriode()}${pilihDep()}${kotakCari()}</div>
    <section class="panel">${isi}</section>`;
  };
  const lembar = (daftar, p) => {
    const hari = D.rentang(p.mulai, p.selesai), h = ['', 'S', 'S', 'R', 'K', 'J', 'S', 'M'];
    const batas = (t, i) => i && t.endsWith('-01') ? ' bulan' : '';
    return `<div class="gulir" tabindex="0" aria-label="Lembar kehadiran, bisa digeser"><table class="lembar"><thead><tr><th class="nama lengket" scope="col">Karyawan</th>${hari.map((t, i) => `<th scope="col" class="${D.jadwal(t) ? '' : 'minggu'}${t === D.HARI_INI ? ' kini' : ''}${batas(t, i)}">${h[D.hariKe(t)]}<b>${+t.slice(8)}</b></th>`).join('')}</tr></thead>
    <tbody>${daftar.map((k) => `<tr><td class="nama lengket"><button class="tautan" style="color:inherit;font-weight:500" data-aksi="karyawan" data-k="${k.id}">${esc(k.nama)}</button></td>${hari.map((t, i) => { const c = sel(k, t); return `<td class="${c.kelas === 'L' ? 'L' : ''}${batas(t, i)}">${c.diam ? '' : c.kelas === 'L' ? `<span class="sel L" data-petunjuk="${esc(c.teks)}"></span>` : `<button class="sel ${c.kelas}" ${c.ada ? `data-aksi="absen-rinci" data-k="${k.id}" data-t="${t}"` : ''} data-petunjuk="${esc(c.teks)}" aria-label="${esc(k.nama + ', ' + c.teks.replace(/\n/g, '. '))}" tabindex="-1"><span>${c.isi}</span></button>`}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>${legenda()}`;
  };
  const tanpaKabar = (k, p) => [...D.absensi.values()].filter((a) => a.telat && sama(a.k, k.id) && a.tanggal >= p.mulai && a.tanggal <= p.selesai && wajibKabar(a.tanggal) && !kabarPada(a.k, a.tanggal)).length;
  const catatanRekap = (k, r, p) => [r.alpa ? `${id(r.alpa)} hari alpa` : '', tanpaKabar(k, p) ? `${tanpaKabar(k, p)} terlambat tanpa kabar` : '', r.sisaCuti === null && D.fitur('izin') ? 'Belum dapat cuti' : '', D.mutasi.filter((m) => m.k === k.id && m.jenis === 'penyesuaian' && m.tahun === +p.selesai.slice(0, 4)).map((m) => `Cuti ${tanda(m.jumlah)} hari`).join(', ')].filter(Boolean).join(', ');
  // Judul di layar, judul di Excel (mengikuti "Dashboard Presensi Office"), isinya, dan modul yang harus aktif
  const KOLOM_REKAP = [['Hadir', 'Hadir', (r) => r.hadir], ['Terlambat', 'Total Terlambat', (r) => r.terlambat], ['Izin dokter', 'Izin Dokter', (r) => r.dokter, 'izin'], ['Cuti', 'Cuti', (r) => r.cuti, 'izin'], ['Izin lain', 'Izin Lain', (r) => r.izin, 'izin'], ['Alpa', 'Alpa', (r) => r.alpa], ['Lembur (jam)', 'Lembur/Jam', (r) => r.menitLembur / 60, 'lembur'], ['Sisa cuti', 'Sisa Cuti', (r) => r.sisaCuti, 'izin']];
  const kolomRekap = () => KOLOM_REKAP.filter((c) => !c[3] || D.fitur(c[3]));
  const rekap = (daftar, p) => `<div class="gulir" tabindex="0" aria-label="Rekap, bisa digeser"><table><thead><tr><th class="lengket">Nama karyawan</th>${kolomRekap().map((c) => `<th class="angka">${c[0]}</th>`).join('')}<th>Keterangan</th></tr></thead><tbody>
    ${daftar.map((k) => { const r = D.rekap(k, p); return `<tr><td class="lengket" style="font-weight:500;white-space:nowrap">${esc(k.nama)}</td>${kolomRekap().map((c) => { const n = c[2](r); return `<td class="angka">${n === null ? '<span class="nol">–</span>' : nolRedup(n)}</td>`; }).join('')}<td class="redup" style="white-space:nowrap">${esc(catatanRekap(k, r, p))}</td></tr>`; }).join('')}</tbody></table></div>`;
  const harian = (daftar) => `<table><thead><tr><th>Karyawan</th><th>Masuk</th><th class="sembunyi">Pulang</th><th class="sembunyi">Lokasi</th><th>Status</th></tr></thead><tbody>${daftar.filter((k) => k.aktif).map((k) => { const x = D.kode(k, D.HARI_INI), a = x.a;
    const st = x.kode === 'B' ? '<span class="cap">Belum absen</span>' : a?.tinjau ? '<span class="cap tunggu">' + ikon('titik') + (luarRadius(a) ? 'Luar radius' : 'Perlu ditinjau') + '</span>' : x.kode === 'T' ? `<span class="cap tunggu">${ikon('jam')}Terlambat ${a.telat} mnt</span>` : x.kode === 'H' ? '<span class="cap ya">' + ikon('cek') + 'Tepat waktu</span>' : `<span class="cap">${esc(x.izin ? D.jenisIzin[x.izin.jenis].nama : x.kode === 'L' ? 'Libur' : 'Belum mulai')}</span>`;
    return `<tr${a ? ` data-aksi="absen-rinci" data-k="${k.id}" data-t="${a.tanggal}"` : ''}><td>${kartuOrang(k)}</td><td>${jam(a?.masuk)}</td><td class="sembunyi">${jam(a?.pulang)}</td><td class="sembunyi redup">${a ? a.jarak != null ? jarakDari(a, a.jarak) : a.sumber !== 'aplikasi' ? a.sumber === 'impor' ? 'Dari impor' : 'Dari koreksi' : k.mode === 'remote' ? 'Remote' : 'Lapangan' : '–'}</td><td>${st}</td></tr>`; }).join('')}</tbody></table>`;

  H.cuti = () => {
    const tab = `<div class="pilah" role="group" aria-label="Tampilan"><button data-set="tab" data-nilai="pengajuan" aria-pressed="${S.tab === 'pengajuan'}">Pengajuan</button><button data-set="tab" data-nilai="saldo" aria-pressed="${S.tab === 'saldo'}">Saldo cuti</button><button data-set="tab" data-nilai="terlambat" aria-pressed="${S.tab === 'terlambat'}">Terlambat</button></div>`;
    if (S.tab === 'terlambat') {
      const p = per(), sampai = p === kini() ? [p.selesai, D.tambah(D.HARI_INI, 7)].sort()[1] : p.selesai, cocok = new Set(saring(D.karyawan).map((k) => k.id)); // kabar untuk minggu depan ikut tampil
      const daftar = daftarTelat(p.mulai, sampai).filter((x) => cocok.has(x.k.id)), tanpa = daftar.filter((x) => !x.q && wajibKabar(x.t)).length;
      return kepala('Cuti & izin', `${p.nama}: ${daftar.filter((x) => x.a?.telat).length} kali terlambat, ${tanpa} di antaranya tanpa kabar. Kabar terlambat tidak perlu disetujui.`) + `<div class="saring">${tab}${pilihPeriode()}${pilihDep()}${kotakCari()}</div>
      <section class="panel">${daftar.length ? `<table><thead><tr><th>Karyawan</th><th>Tanggal</th><th>Perkiraan tiba</th><th class="sembunyi">Absen masuk</th><th class="sembunyi">Alasan</th></tr></thead><tbody>${daftar.map((x) => `<tr data-aksi="telat-rinci" data-k="${x.k.id}" data-t="${x.t}"><td>${kartuOrang(x.k)}</td><td style="white-space:nowrap">${tgl(x.t)}</td><td>${x.q ? jam(x.q.tiba) : capTelat(x) || '–'}</td><td class="sembunyi" style="white-space:nowrap">${x.a ? `${jam(x.a.masuk)}${x.a.telat ? ` <span class="redup kecil">(${x.a.telat} menit)</span>` : ''}` : capTelat(x) || '–'}</td><td class="sembunyi">${esc(x.q?.alasan)}</td></tr>`).join('')}</tbody></table>` : '<p class="kosong">Tidak ada yang terlambat di periode ini.</p>'}</section>`;
    }
    if (S.tab === 'saldo') {
      const daftar = saring(aktif()), th = S.tahun, tahun = [...new Set([D.HARI_INI.slice(0, 4), ...D.mutasi.map((m) => String(m.tahun))])].sort();
      return kepala('Cuti & izin', 'Saldo dihitung dari riwayat jatah, pemakaian, dan penyesuaian. Buka nama karyawan untuk menyesuaikan.') + `<div class="saring">${tab}${tahun.length > 1 ? `<select data-ubah="tahun" aria-label="Tahun">${opsi(tahun.map((t) => [t, 'Tahun ' + t]), th)}</select>` : ''}${pilihDep()}${kotakCari()}</div><section class="panel"><table><thead><tr><th>Karyawan</th><th class="angka sembunyi">Jatah</th><th class="angka sembunyi">Penyesuaian</th><th class="angka sembunyi">Terpakai</th><th class="angka">Sisa</th></tr></thead><tbody>${daftar.map((k) => { const j = (...n) => jumlahCuti(k.id, th, ...n);
        return `<tr data-aksi="karyawan" data-k="${k.id}"><td>${kartuOrang(k)}</td>${D.dapatCuti(k.id, th) ? `<td class="angka sembunyi">${id(j('jatah'))}</td><td class="angka sembunyi">${j('penyesuaian') ? tanda(j('penyesuaian')) : '<span class="nol">0</span>'}</td><td class="angka sembunyi">${nolRedup(Math.abs(j('pemakaian', 'pembatalan')))}</td><td class="angka" style="font-weight:600">${id(D.saldo(k.id, th))}</td>` : '<td class="sembunyi"></td><td class="sembunyi"></td><td class="sembunyi"></td><td class="angka redup">Belum dapat</td>'}</tr>`; }).join('') || '<tr><td class="kosong">Tidak ada yang cocok.</td></tr>'}</tbody></table></section>`;
    }
    const daftar = D.izin.filter((p) => !S.status || p.status === S.status).sort((a, b) => a.mulai < b.mulai ? 1 : -1);
    return kepala('Cuti & izin', 'Jumlah hari dihitung dari hari kerja, bukan hari kalender.') + `<div class="saring">${tab}<select data-ubah="status" aria-label="Status">${opsi([['menunggu', 'Menunggu'], ['disetujui', 'Disetujui'], ['ditolak', 'Ditolak'], ['dibatalkan', 'Dibatalkan'], ['', 'Semua status']], S.status)}</select></div>
    <section class="panel">${daftar.length ? `<table><thead><tr><th>Karyawan</th><th class="sembunyi">Alasan</th><th>Tanggal</th><th class="angka sembunyi">Hari kerja</th><th>Status</th></tr></thead><tbody>${daftar.map((p) => `<tr data-aksi="izin" data-id="${p.id}"><td>${kartuOrang(D.orang(p.k), esc(D.jenisIzin[p.jenis].nama))}</td><td class="sembunyi">${esc(p.alasan)}</td><td style="white-space:nowrap">${rentangTgl(p.mulai, p.selesai)}</td><td class="angka sembunyi">${id(p.hari)}</td><td>${cap(p.status)}</td></tr>`).join('')}</tbody></table>` : '<p class="kosong">Tidak ada pengajuan dengan status ini.</p>'}</section>`;
  };

  // ── Lembur: persetujuan dan rekap ──
  const lemburTampil = () => {
    const p = per(), cocok = new Set(saring(D.karyawan).map((k) => k.id)), semua = D.lembur.filter((l) => cocok.has(l.k)), di = semua.filter((l) => l.tanggal >= p.mulai && l.tanggal <= p.selesai).sort((a, b) => a.tanggal + a.mulai < b.tanggal + b.mulai ? 1 : -1);
    const menit = (list) => list.reduce((s, l) => s + l.menit, 0), rekap = [...new Set(di.filter((l) => ['disetujui', 'menunggu'].includes(l.status)).map((l) => l.k))].map((n) => {
      const milik = di.filter((l) => l.k === n), ya = milik.filter((l) => l.status === 'disetujui'), libur = ya.filter((l) => !D.jadwal(l.tanggal)); return { k: D.orang(n), kali: ya.length, kerja: menit(ya) - menit(libur), libur: menit(libur), jumlah: menit(ya), tunggu: menit(milik.filter((l) => l.status === 'menunggu')) };
    }).sort((a, b) => a.k.nama.localeCompare(b.k.nama));
    return { p, di, rekap, tunggu: semua.filter((l) => l.status === 'menunggu').sort((a, b) => a.tanggal < b.tanggal ? -1 : 1), jumlah: (n) => rekap.reduce((s, r) => s + r[n], 0) };
  };
  const waktuLembur = (l) => `${tgl(l.tanggal)}, ${jam(l.mulai)}–${jam(l.selesai)}`;
  H.lembur = () => {
    const { p, di, rekap, tunggu, jumlah } = lemburTampil(), sudah = di.filter((l) => l.status !== 'menunggu'), sel = (n) => n ? jamDari(n) : '<span class="nol">0</span>';
    const tab = `<div class="pilah" role="group" aria-label="Tampilan">${[['pengajuan', 'Pengajuan'], ['rekap', 'Rekap']].map(([v, l]) => `<button data-set="tabLembur" data-nilai="${v}" aria-pressed="${S.tabLembur === v}">${l}</button>`).join('')}</div>`;
    const atas = kepala('Lembur', `${p.nama}, ${rentangTgl(p.mulai, p.selesai)}. ${jamDari(jumlah('jumlah'))} jam disetujui.`, `<button class="tb" data-aksi="ekspor-lembur">${ikon('unduh')}Unduh rekap</button>`) + `<div class="saring">${tab}${pilihPeriode()}${pilihDep()}${kotakCari()}</div>`;
    if (S.tabLembur === 'rekap') return atas + `<section class="panel">${rekap.length ? `<table><thead><tr><th>Karyawan</th><th class="angka sembunyi">Kali</th><th class="angka sembunyi">Hari kerja (jam)</th><th class="angka sembunyi">Hari libur (jam)</th><th class="angka">Disetujui (jam)</th><th class="angka">Menunggu (jam)</th></tr></thead><tbody>${rekap.map((r) => `<tr data-aksi="lembur-orang" data-k="${r.k.id}"><td>${kartuOrang(r.k)}</td><td class="angka sembunyi">${nolRedup(r.kali)}</td><td class="angka sembunyi">${sel(r.kerja)}</td><td class="angka sembunyi">${sel(r.libur)}</td><td class="angka" style="font-weight:600">${sel(r.jumlah)}</td><td class="angka">${sel(r.tunggu)}</td></tr>`).join('')}</tbody><tfoot><tr><td>Jumlah (${rekap.length} orang)</td><td class="angka sembunyi">${jumlah('kali')}</td><td class="angka sembunyi">${jamDari(jumlah('kerja'))}</td><td class="angka sembunyi">${jamDari(jumlah('libur'))}</td><td class="angka">${jamDari(jumlah('jumlah'))}</td><td class="angka">${jamDari(jumlah('tunggu'))}</td></tr></tfoot></table>` : '<p class="kosong">Belum ada lembur di periode ini.</p>'}</section>`;
    return atas + `<div class="tumpuk"><section class="panel"><header><h2>Perlu persetujuan</h2>${tunggu.length ? `<span class="hitung oranye">${tunggu.length}</span>` : ''}</header>
      ${tunggu.length ? `<ul class="antre">${tunggu.map((l) => barisAntre(D.orang(l.k), `${waktuLembur(l)} (${jamDari(l.menit)} jam${D.jadwal(l.tanggal) ? '' : ', hari libur'})`, aksiPutus(l), esc(l.alasan))).join('')}</ul>` : '<p class="kosong">Tidak ada yang menunggu. Pengajuan baru akan muncul di sini.</p>'}</section>
      <section class="panel"><header><h2>Riwayat ${esc(p.nama)}</h2></header>${sudah.length ? `<table><thead><tr><th>Karyawan</th><th class="sembunyi">Pekerjaan</th><th>Waktu</th><th class="angka sembunyi">Jam</th><th>Status</th></tr></thead><tbody>${sudah.map((l) => `<tr data-aksi="lembur-rinci" data-id="${l.id}"><td>${kartuOrang(D.orang(l.k))}</td><td class="sembunyi">${esc(l.alasan)}</td><td>${waktuLembur(l)}</td><td class="angka sembunyi">${jamDari(l.menit)}</td><td>${cap(l.status)}</td></tr>`).join('')}</tbody></table>` : '<p class="kosong">Belum ada lembur yang diputuskan di periode ini.</p>'}</section></div>`;
  };

  H.karyawan = () => {
    const daftar = saring(D.karyawan).sort((a, b) => a.nama.localeCompare(b.nama));
    return kepala('Karyawan', `${aktif().length} aktif${D.karyawan.length - aktif().length ? `, ${D.karyawan.length - aktif().length} nonaktif` : ''}.`, `<button class="tb" data-aksi="ekspor-karyawan">${ikon('unduh')}Ekspor</button><button class="tb" data-aksi="impor">Impor</button><button class="tb utama" data-aksi="form-karyawan">${ikon('tambah')}Tambah karyawan</button>`) + `<div class="saring">${pilihDep()}${kotakCari()}</div>
    <section class="panel">${daftar.length ? `<table><thead><tr><th>Nama</th><th class="sembunyi">Departemen</th><th class="sembunyi">Jabatan</th><th>Status kerja</th><th class="sembunyi">Bergabung</th></tr></thead><tbody>${daftar.map((k) => `<tr data-aksi="karyawan" data-k="${k.id}"><td>${kartuOrang(k, esc(k.nip) + (k.posisi ? ', ' + esc(k.posisi) : ''))}</td><td class="sembunyi">${esc(k.departemen)}</td><td class="sembunyi">${esc(k.jabatan)}</td><td>${!k.aktif ? '<span class="cap tidak">Nonaktif</span>' : k.akun ? kapital(k.ikatan) : `<span class="cap tunggu">${ikon('jam')}Belum ada akun</span>`}</td><td class="sembunyi">${tgl(k.masuk, { month: 'short', year: 'numeric' })}</td></tr>`).join('')}</tbody></table>` : '<p class="kosong">Tidak ada karyawan yang cocok dengan pencarian ini.</p>'}</section>`;
  };

  const penghalang = (p) => {
    const di = (t) => t >= p.mulai && t <= p.selesai, t = D.tunggu();
    return [[t.filter((x) => x.jns === 'izin' && x.mulai <= p.selesai && x.selesai >= p.mulai).length, 'pengajuan izin belum diputuskan'], [t.filter((x) => x.jns === 'koreksi' && di(x.tanggal)).length, 'koreksi absen belum diputuskan'], [t.filter((x) => x.jns === 'lembur' && di(x.tanggal)).length, 'lembur belum diputuskan'], [D.tinjau().filter((a) => di(a.tanggal)).length, 'absen luar radius belum ditinjau']].filter((x) => x[0]);
  };
  H.gaji = () => {
    const p = per(), slip = D.karyawan.filter((k) => k.masuk <= p.selesai && (!k.keluar || k.keluar >= p.mulai)).map((k) => D.gaji(k, p)), jml = (f) => slip.reduce((s, g) => s + g[f], 0), kunci = p.status === 'dikunci', h = penghalang(p);
    return kepala('Gaji', kunci ? `Dikunci ${tgl(p.dikunci, { day: 'numeric', month: 'long', year: 'numeric' })}. Slip sudah bisa dilihat karyawan.` : 'Angka sementara. Berubah mengikuti absen, izin, dan lembur sampai periode dikunci.', cap(p.status)) + `<div class="saring">${pilihPeriode()}</div>
    ${kunci ? '' : `<section class="panel" style="margin-bottom:24px"><header><h2>Sebelum dikunci</h2><button class="tb ringkas utama" disabled>${ikon('gembok')}Kunci periode</button></header><div class="badan uraian"><div>${ikon('jam')}Periode berakhir ${tgl(p.selesai, { day: 'numeric', month: 'long' })}, bisa dikunci mulai ${tgl(D.tambah(p.selesai, 1), { day: 'numeric', month: 'long' })}.</div>${h.length ? h.map(([n, t]) => `<div>${ikon('jam')}${n} ${t}.</div>`).join('') + '<div><a class="tautan" href="#/ringkasan">Selesaikan di Ringkasan</a></div>' : `<div style="color:var(--hijau)">${ikon('cek')}Tidak ada pengajuan yang menggantung.</div>`}</div></section>`}
    <section class="panel"><div class="gulir"><table><thead><tr><th>Karyawan</th><th class="angka sembunyi">Pendapatan</th><th class="angka sembunyi">Potongan</th><th class="angka">Diterima</th></tr></thead><tbody>${slip.map((g) => `<tr data-aksi="slip" data-k="${g.k.id}" data-per="${p.id}"><td>${kartuOrang(g.k, esc(g.k.departemen))}</td><td class="angka sembunyi">${rp(g.pendapatan)}</td><td class="angka sembunyi">${rp(g.potongan)}</td><td class="angka" style="font-weight:600">${rp(g.bersih)}</td></tr>`).join('')}</tbody><tfoot><tr><td>Total ${slip.length} orang</td><td class="angka sembunyi">${rp(jml('pendapatan'))}</td><td class="angka sembunyi">${rp(jml('potongan'))}</td><td class="angka">${rp(jml('bersih'))}</td></tr></tfoot></table></div></section>`;
  };

  // Satu aturan untuk semuanya: siapa yang dituju, siapa yang sudah membaca, dan siapa yang belum
  const namaDep = (p) => (p.departemen ?? []).map((d) => D.departemen.find((x) => sama(x.id, d))?.nama).filter(Boolean);
  const dituju = (p) => aktif().filter((k) => p.tujuan === 'semua' || (p.tujuan === 'departemen' ? namaDep(p).includes(k.departemen) : p.karyawan.some((x) => sama(x, k.id))));
  const untukSiapa = (p) => p.tujuan === 'semua' ? 'Semua karyawan' : p.tujuan === 'departemen' ? namaDep(p).join(', ') : !hr() ? 'Dikirim khusus ke Anda' : p.karyawan.length === 1 ? D.orang(p.karyawan[0])?.nama ?? '1 karyawan' : `${p.karyawan.length} karyawan tertentu`;
  const sudahBaca = (p, k) => p.pembaca.some((b) => sama(b, k.id));
  const daftarPengumuman = (list, kelola) => list.map((p) => `<button class="baris" data-aksi="pengumuman" data-id="${p.id}"><div class="orang"><div><b>${esc(p.judul)}</b><small>${esc(untukSiapa(p))}, ${tgl(p.tanggal)}</small></div></div>${kelola ? `<span class="redup kecil" style="white-space:nowrap">${p.tayang ? `Dibaca ${dituju(p).filter((k) => sudahBaca(p, k)).length} dari ${dituju(p).length}` : 'Tidak tayang'}</span>` : p.sudah ? '' : '<span class="cap baru">Baru</span>'}</button>`).join('');
  H.pengumuman = () => {
    const [tayang, lama] = [true, false].map((t) => D.pengumuman.filter((p) => p.tayang === t));
    return kepala('Pengumuman', 'Karyawan yang dituju mendapat notifikasi dan melihatnya di halaman Absen.', `<button class="tb utama" data-aksi="form-pengumuman">${ikon('tambah')}Buat pengumuman</button>`) + `<div class="tumpuk"><section class="panel">${daftarPengumuman(tayang, true) || '<p class="kosong">Belum ada pengumuman yang tayang.</p>'}</section>${lama.length ? `<section class="panel"><header><h2>Sudah tidak tayang</h2></header>${daftarPengumuman(lama, true)}</section>` : ''}</div>`;
  };
  // Alamat web di dalam isi pengumuman bisa ditekan
  const dgnTautan = (t) => esc(t).replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)]/g, (u) => `<a class="tautan" href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);

  const radio = (nama, daftar, pilih) => daftar.map(([v, l, bantu]) => `<label><input type="radio" name="${nama}" value="${v}"${v === pilih ? ' checked' : ''}><span>${l}${bantu ? `<small>${bantu}</small>` : ''}</span></label>`).join('');
  const pilihTujuan = (p) => {
    const ada = (l, x) => (l ?? []).some((y) => sama(x, y)) ? ' checked' : '', orangnya = aktif().sort((a, b) => a.nama.localeCompare(b.nama));
    return `<fieldset class="medan"><legend>Untuk siapa</legend><div class="pilihan baris-penuh">${radio('tujuan', [['semua', 'Semua karyawan'], ['departemen', 'Departemen tertentu'], ['karyawan', 'Karyawan tertentu']], p?.tujuan ?? 'semua')}</div>
      <div id="t-departemen" class="centang" hidden><div class="gulung">${D.departemen.filter((x) => x.aktif).map((x) => `<label><input type="checkbox" name="dep" value="${x.id}"${ada(p?.departemen, x.id)}><span>${esc(x.nama)}</span><small>${orangnya.filter((k) => k.departemen === x.nama).length} orang</small></label>`).join('')}</div></div>
      <div id="t-karyawan" class="centang" hidden><input type="search" data-saring-centang placeholder="Cari nama atau departemen" aria-label="Cari nama atau departemen"><div class="gulung">${orangnya.map((k) => `<label><input type="checkbox" name="kar" value="${k.id}"${ada(p?.karyawan, k.id)}><span>${esc(k.nama)}</span><small>${esc(k.departemen)}</small></label>`).join('')}</div></div>
      <small id="t-hitung" role="status"></small></fieldset>`;
  };
  const isiTujuan = (f) => { const d = new FormData(f); return { tujuan: d.get('tujuan'), departemen: d.getAll('dep'), karyawan: d.getAll('kar') }; };
  const hitungTujuan = () => {
    const t = isiTujuan($('#f')), n = dituju(t).length; for (const x of ['departemen', 'karyawan']) $('#t-' + x).hidden = t.tujuan !== x;
    $('#t-hitung').textContent = n ? `Diterima ${n} orang.` : t.tujuan === 'departemen' && t.departemen.length ? 'Belum ada karyawan di departemen ini.' : 'Belum ada yang dipilih.';
  };

  // ── Dokumen: arsip tautan, berkasnya tetap di Google Drive ──
  const asalTautan = (u) => { try { const h = new URL(u).hostname.replace(/^www\./, ''); return { 'drive.google.com': 'Google Drive', 'docs.google.com': 'Google Docs', 'youtu.be': 'YouTube', 'youtube.com': 'YouTube' }[h] ?? h; } catch { return ''; } };
  H.dokumen = () => {
    const cocok = D.dokumen.filter((d) => (!S.kategori || sama(d.kategori, S.kategori)) && [d.judul, d.ket].join(' ').toLowerCase().includes(S.cari.toLowerCase())), kelompok = D.kategori.map((g) => [g, cocok.filter((d) => sama(d.kategori, g.id))]).filter(([, l]) => l.length);
    return kepala('Dokumen', 'Materi training, SOP, dan bacaan lain. Tautannya terbuka di tab baru.', hr() ? `<button class="tb" data-aksi="kategori">Kategori</button><button class="tb utama" data-aksi="form-dokumen">${ikon('tambah')}Tambah dokumen</button>` : '')
      + (!D.dokumen.length ? `<section class="panel"><p class="kosong">${hr() ? 'Belum ada dokumen. Tempel tautan Google Drive lewat Tambah dokumen.' : 'Belum ada dokumen yang dibagikan.'}</p></section>` : `<div class="saring"><select data-ubah="kategori" aria-label="Kategori">${opsi([['', 'Semua kategori'], ...D.kategori.filter((g) => D.dokumen.some((d) => sama(d.kategori, g.id))).map((g) => [g.id, g.nama])], S.kategori)}</select>${kotakCari('Cari dokumen')}</div>
      <div class="tumpuk">${kelompok.map(([g, l]) => `<section class="panel"><header><h2>${esc(g.nama)}</h2><span class="hitung">${l.length}</span></header>${l.map((d) => `<div class="baris dok"><a href="${esc(d.tautan)}" target="_blank" rel="noopener noreferrer"><b>${esc(d.judul)}</b><small>${esc(asalTautan(d.tautan))}${d.ket ? `. ${esc(d.ket)}` : ''}</small></a>${d.khususHr ? `<span class="cap">${ikon('gembok')}Human Growth</span>` : ''}${hr() ? `<button class="tb ringkas" data-aksi="form-dokumen" data-id="${d.id}" aria-label="Ubah ${esc(d.judul)}">Ubah</button>` : ''}</div>`).join('')}</section>`).join('') || '<section class="panel"><p class="kosong">Tidak ada dokumen yang cocok.</p></section>'}</div>`);
  };

  // ── Kotak saran ──
  const JENIS_SARAN = { saran: 'Saran', keluhan: 'Keluhan', pelanggaran: 'Laporan pelanggaran' };
  H.saran = () => kepala('Kotak saran', 'Dikirim tanpa nama. Tidak ada yang bisa melihat pengirimnya di ReTalent, termasuk Super Admin.') + `<div class="kolom">
    <section class="panel"><form class="badan formulir" data-form="saran">
      <fieldset class="medan"><legend>Jenis</legend><div class="pilihan baris-penuh">${radio('jenis', [['saran', 'Saran'], ['keluhan', 'Keluhan'], ['pelanggaran', 'Laporan pelanggaran', 'Kecurangan, pelecehan, penyalahgunaan wewenang, dan sejenisnya.']], S.draf.jenis ?? 'saran')}</div></fieldset>
      ${medan('Tulis di sini', `<textarea name="isi" maxlength="4000" style="min-height:180px">${esc(S.draf.isi)}</textarea>`, 'Untuk laporan pelanggaran, sebutkan apa yang terjadi, kapan, di mana, dan siapa yang terlibat.')}
      <fieldset class="medan"><legend>Kirim ke</legend><div class="pilihan baris-penuh">${radio('super', [['', 'Human Growth dan Super Admin'], ['1', 'Super Admin saja', 'Pilih ini bila menyangkut Human Growth.']], S.draf.super ?? '')}</div></fieldset>
      <p class="galat" role="alert"></p><div><button class="tb utama">Kirim tanpa nama</button></div></form></section>
    <section class="panel"><header><h2>Yang dicatat</h2></header><div class="badan"><dl class="rinci"><dt>Jenis dan isi tulisan</dt><dd>Dicatat</dd><dt>Tanggal</dt><dd>Dicatat</dd><dt>Nama dan akun</dt><dd>Tidak dicatat</dd><dt>Jam kirim</dt><dd>Tidak dicatat</dd><dt>Alamat internet</dt><dd>Hanya sementara, di catatan teknis server, tanpa nama</dd></dl>
      <p class="redup kecil" style="margin-top:20px">Isi tulisan bisa menunjukkan siapa Anda, misalnya bila hanya Anda yang mengetahui kejadiannya. Tulis seperlunya.</p><p class="redup kecil" style="margin-top:12px">Karena tanpa nama, kiriman tidak bisa dibalas dan tidak muncul lagi di akun Anda.</p></div></section></div>`;
  H['saran-masuk'] = () => {
    const daftar = D.saran.filter((r) => S.saran === 'semua' || r.selesai === (S.saran === 'selesai'));
    return kepala('Saran masuk', 'Pengirim dan jam kirimnya tidak dicatat. Kiriman tidak bisa dihapus.', '') + `<div class="saring"><select data-ubah="saran" aria-label="Status saran">${opsi([['baru', 'Belum selesai'], ['selesai', 'Selesai'], ['semua', 'Semua']], S.saran)}</select></div>
    <section class="panel">${daftar.map((r) => `<button class="baris" data-aksi="saran-rinci" data-id="${r.id}"><div class="orang"><div><b>${esc(r.isi)}</b><small>${JENIS_SARAN[r.jenis]}, ${tgl(r.tanggal, { day: 'numeric', month: 'long', year: 'numeric' })}${r.superSaja ? ', hanya untuk Super Admin' : ''}</small></div></div>${r.selesai ? `<span class="cap ya">${ikon('cek')}Selesai</span>` : r.jenis === 'pelanggaran' ? '<span class="cap tidak">Pelanggaran</span>' : '<span class="cap baru">Baru</span>'}</button>`).join('') || `<p class="kosong">${S.saran === 'baru' ? 'Tidak ada yang perlu ditindaklanjuti.' : 'Belum ada.'}</p>`}</section>`;
  };

  const KONDISI = { baik: 'Baik', rusak: 'Rusak', hilang: 'Hilang', dilepas: 'Dilepas' };
  const capKondisi = (a) => a.kondisi === 'baik' ? 'Baik' : `<span class="cap ${a.kondisi === 'dilepas' ? '' : 'tidak'}">${KONDISI[a.kondisi]}</span>`;
  const SARING_ASET = { '': ['Semua aset', () => true], dipegang: ['Dipegang karyawan', (a) => a.k], kantor: ['Di kantor', (a) => !a.k && ['baik', 'rusak'].includes(a.kondisi)], masalah: ['Rusak atau hilang', (a) => ['rusak', 'hilang'].includes(a.kondisi)], dilepas: ['Sudah dilepas', (a) => a.kondisi === 'dilepas'] };
  const tempatAset = (a) => a.k ? esc(D.orang(a.k)?.nama) : `<span class="redup">${a.kondisi === 'baik' || a.kondisi === 'rusak' ? 'Di kantor' : 'Tidak ada'}</span>`;
  H.aset = () => {
    const daftar = D.aset.filter(SARING_ASET[S.aset][1]).filter((a) => [a.nama, a.kode, a.seri, a.k && D.orang(a.k)?.nama].join(' ').toLowerCase().includes(S.cari.toLowerCase()));
    return kepala('Aset kantor', 'Setiap aset hanya punya satu pemegang. Karyawan tidak bisa dinonaktifkan sebelum asetnya kembali.', `<button class="tb utama" data-aksi="form-aset">${ikon('tambah')}Tambah aset</button>`) + (!D.aset.length ? '<section class="panel"><p class="kosong">Belum ada aset. Catat laptop, kendaraan, atau alat yang dipinjamkan ke karyawan.</p></section>' : `<div class="saring"><select data-ubah="aset" aria-label="Status aset">${opsi(Object.entries(SARING_ASET).map(([v, [l]]) => [v, l]), S.aset)}</select>${kotakCari('Cari aset, kode, atau pemegang')}</div>
    <section class="panel">${daftar.length ? `<table><thead><tr><th>Aset</th><th>Pemegang</th><th class="sembunyi">Sejak</th><th class="sembunyi">Kondisi</th></tr></thead><tbody>${daftar.map((a) => `<tr data-aksi="aset" data-id="${a.id}"><td><div class="orang"><div><b>${esc(a.nama)}</b><small>${esc(a.kode)}</small></div></div></td><td>${tempatAset(a)}</td><td class="sembunyi">${a.sejak ? tgl(a.sejak, { day: 'numeric', month: 'short', year: 'numeric' }) : '–'}</td><td class="sembunyi">${capKondisi(a)}</td></tr>`).join('')}</tbody></table>` : '<p class="kosong">Tidak ada aset yang cocok.</p>'}</section>`);
  };
  const asetDipegang = (k) => D.fitur('aset') ? D.aset.filter((a) => a.k && sama(a.k, k.id)) : [];
  const daftarAset = (list) => `<dl class="rinci">${list.map((a) => `<dt>${esc(a.kode)}</dt><dd>${esc(a.nama)}<br><span class="redup kecil">Sejak ${tgl(a.sejak, { day: 'numeric', month: 'short', year: 'numeric' })}</span></dd>`).join('')}</dl>`;

  H.log = () => { const l = D.log.filter((x) => superA() || !x.rahasia); return kepala('Log aktivitas', superA() || !D.fitur('gaji') ? 'Tidak bisa diubah atau dihapus dari aplikasi.' : 'Perubahan data gaji hanya terlihat oleh Super Admin.') + `<section class="panel"><table><thead><tr><th>Yang diubah</th><th>Perubahan</th><th class="sembunyi">Oleh</th><th class="sembunyi">Waktu</th></tr></thead><tbody>${l.map((x) => `<tr><td><div class="orang"><div><b style="white-space:normal">${esc(x.teks)}</b></div></div></td><td>${x.lama ? `<span class="redup">${esc(x.lama)}</span> → ` : ''}${esc(x.baru)}</td><td class="sembunyi">${esc(D.orang(x.oleh)?.nama ?? 'Sistem')}</td><td class="sembunyi redup" style="white-space:nowrap">${tgl(x.waktu.slice(0, 10))}, ${jam(x.waktu.slice(11))}</td></tr>`).join('')}</tbody></table></section>`; };

  const HARI = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  // [1,2,3,4,5] → "Senin–Jumat"
  const sebutHari = (h) => h.length > 2 && h.at(-1) - h[0] === h.length - 1 ? `${HARI[h[0]]}–${HARI[h.at(-1)]}` : h.map((x) => HARI[x]).join(', ');
  const barisJadwal = (v) => Object.entries(Object.entries(v.hari).reduce((o, [h, j]) => { (o[j.join('–')] ??= []).push(+h); return o; }, {})).map(([j, h]) => `<div class="baris"><span>${sebutHari(h)}</span><span>${j.replaceAll(':', '.')}</span></div>`).join('') + `<div class="baris"><span>Toleransi</span><span>${v.toleransi} menit</span></div>`;
  const isianAturan = (a) => { const lain = superA() ? '' : ' disabled'; return a.jenis === 'pilihan' ? `<select name="${a.kunci}" style="max-width:140px"${lain}>${opsi([[1, 'Ya'], [0, 'Tidak']], a.nilai)}</select>` : `<input type="${a.jenis === 'tanggal' ? 'date' : 'number'}" min="0" required name="${a.kunci}" value="${esc(a.nilai)}" style="max-width:${a.jenis === 'tanggal' ? 170 : 140}px"${lain}>`; };
  const aturanDipakai = () => D.aturan.filter((a) => a.kunci !== 'lembur_tarif_per_jam' || D.fitur('gaji'));
  H.pengaturan = () => {
    const ya = (b) => b ? 'Ya' : '<span class="nol">Tidak</span>', izin = Object.values(D.jenisIzin);
    const kini = D.versiJadwal.filter((v) => v.mulai <= D.HARI_INI).at(-1), nanti = D.versiJadwal.filter((v) => v.mulai > D.HARI_INI);
    const tambah = (aksi) => `<button class="tb ringkas" data-aksi="${aksi}">${ikon('tambah')}Tambah</button>`;
    return kepala('Pengaturan', superA() ? '' : 'Aturan umum hanya bisa diubah Super Admin.') + `<div class="tumpuk">
    <div class="kolom rata">
      <section class="panel"><header><h2>Lokasi absen</h2>${tambah('form-lokasi')}</header>${D.lokasi.map((l) => `<button class="baris" data-aksi="form-lokasi" data-id="${l.id}"><span>${esc(l.nama)}</span><span>Radius ${l.radius} m</span></button>`).join('') || '<p class="kosong">Belum ada lokasi. Tambahkan titik kantor dulu.</p>'}</section>
      <section class="panel"><header><h2>Jam kerja</h2><button class="tb ringkas" data-aksi="form-jadwal">Ubah</button></header>${kini ? barisJadwal(kini) : '<p class="kosong">Belum diatur.</p>'}${nanti.map((v) => `<p class="badan redup kecil" style="padding-bottom:0;border-top:1px solid var(--garis)">Mulai ${tgl(v.mulai, { day: 'numeric', month: 'long', year: 'numeric' })}</p>${barisJadwal(v)}`).join('')}</section>
      <section class="panel"><header><h2>Departemen</h2>${tambah('form-departemen')}</header>${D.departemen.filter((d) => d.aktif).map((d) => `<button class="baris" data-aksi="form-departemen" data-id="${d.id}"><span>${esc(d.nama)}</span><span class="redup">${aktif().filter((k) => k.departemen === d.nama).length} orang</span></button>`).join('')}</section>
      <section class="panel"><header><h2>Jabatan</h2>${tambah('form-jabatan')}</header>${D.jabatan.filter((d) => d.aktif).map((d) => `<button class="baris" data-aksi="form-jabatan" data-id="${d.id}"><span>${esc(d.nama)}</span><span class="redup">${aktif().filter((k) => k.jabatan === d.nama).length} orang</span></button>`).join('')}</section>
      <section class="panel"><header><h2>Hari libur</h2>${tambah('tambah-libur')}</header>${D.libur.map((l) => `<div class="baris"><span>${esc(l.nama)}<br><span class="redup kecil">${tgl(l.tanggal, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span></span>${l.tanggal >= D.HARI_INI ? `<button class="tb ringkas" data-aksi="hapus-libur" data-t="${l.tanggal}">Hapus</button>` : ''}</div>`).join('') || '<p class="kosong">Belum ada hari libur.</p>'}</section>
    </div>
    <section class="panel"><header><h2>Aturan umum</h2></header><form class="badan formulir" data-form="aturan">${aturanDipakai().map((a) => `<label class="dua" style="align-items:center"><span>${esc(a.nama)}${a.tanya ? '<br><span class="cap tunggu" style="margin-top:4px">Perlu dikonfirmasi Human Growth</span>' : ''}</span><span style="display:flex;align-items:center;gap:12px">${isianAturan(a)}<span class="redup">${a.satuan}</span></span></label>`).join('')}${superA() ? '<div><button class="tb utama">Simpan aturan</button></div>' : ''}</form></section>
    ${izin.length ? `<section class="panel"><header><h2>Jenis izin</h2></header><div class="gulir"><table><thead><tr><th>Jenis</th><th>Kode</th><th>Potong saldo cuti</th>${D.fitur('gaji') ? '<th>Potong gaji</th>' : ''}<th>Wajib lampiran</th><th>Batas pengajuan</th></tr></thead><tbody>${izin.map((j) => `<tr><td style="font-weight:500">${esc(j.nama)}</td><td>${j.huruf}</td><td>${ya(j.saldo)}</td>${D.fitur('gaji') ? `<td>${ya(j.gaji)}</td>` : ''}<td>${ya(j.lampiran)}</td><td>${j.mundur ? `${j.mundur} hari setelahnya` : 'Sebelum tanggalnya'}</td></tr>`).join('')}</tbody></table></div></section>` : ''}</div>`;
  };

  // ══════════ Halaman pribadi (semua peran) ══════════
  const kalender = (k, p) => { const hari = D.rentang(p.mulai, p.selesai); return `<div class="kalender">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((h) => `<div class="judul">${h}</div>`).join('')}${'<div></div>'.repeat(D.hariKe(hari[0]) - 1)}${hari.map((t) => { const c = sel(k, t); return `<${c.diam ? 'div' : 'button data-aksi="hari" data-t="' + t + '"'} class="hari ${c.kelas === 'L' ? 'L' : ''} ${t === D.HARI_INI ? 'kini' : ''}" ${c.diam ? '' : `data-petunjuk="${esc(c.teks)}" aria-label="${esc(c.teks.replace(/\n/g, '. '))}"`}>${+t.slice(8)}<span class="sel ${c.kelas}"><span>${c.isi}</span></span></${c.diam ? 'div' : 'button'}>`; }).join('')}</div>`; };

  H.saya = () => {
    const k = saya(), a = D.absensi.get(D.kunci(k.id, D.HARI_INI)), r = D.rekap(k, kini()), x = D.kode(k, D.HARI_INI), telat = D.cekTelat(k.id), j = D.jadwal(D.HARI_INI), kabarku = kabarPada(k.id, D.HARI_INI);
    const angka = D.fitur('izin') ? [[r.sisaCuti === null ? '–' : id(r.sisaCuti), r.sisaCuti === null ? 'Belum dapat cuti' : 'Sisa cuti'], [r.terlambat, 'Terlambat'], [id(r.menitLembur / 60), 'Jam lembur']] : [[r.hadir, 'Hadir'], [r.terlambat, 'Terlambat'], [id(r.alpa), 'Alpa']];
    const kabar = D.pengumuman.filter((p) => p.tayang && p.untukSaya);
    const ket = a ? a.pulang ? 'Absen hari ini sudah lengkap.' : a.tinjau ? 'Tercatat di luar radius, menunggu ditinjau Human Growth.' : a.telat ? `Terlambat ${a.telat} menit.` : 'Tepat waktu.' : telat ? `Sudah lewat batas toleransi. Tercatat terlambat ${telat} menit.` : x.izin?.setengah ? `Anda ${D.jenisIzin[x.izin.jenis].nama.toLowerCase()} setengah hari (${x.izin.setengah}).` : j ? `Jam kerja ${jam(j.masuk)}–${jam(j.pulang)}, toleransi ${j.toleransi} menit.` : 'Hari ini libur.';
    return kepala(`Halo, ${esc(k.nama.split(' ')[0])}`, tglPanjang(D.HARI_INI)) + `<div class="kolom">
      <section class="panel absen"><div><div class="jam">${jam(D.jam)}</div><p class="redup" style="margin-top:12px">${ket}</p></div>
        <div class="waktu"><div><span class="redup kecil">Masuk</span><b>${jam(a?.masuk)}</b></div><div><span class="redup kecil">Pulang</span><b>${jam(a?.pulang)}</b></div></div>
        ${x.izin && !x.izin.setengah && !a ? `<p>Anda sedang ${esc(D.jenisIzin[x.izin.jenis].nama.toLowerCase())}.</p>` : a?.pulang ? '' : k.mode === 'kantor' && !titikKantor(k) ? `<p class="info">Titik lokasi kantor belum diatur, jadi absen belum bisa dipakai. ${hr() ? '<a class="tautan" href="#/pengaturan">Atur di Pengaturan</a>' : 'Hubungi Human Growth.'}</p>` : `<button class="tb utama penuh" data-aksi="absen">${ikon('titik')}${a ? 'Absen pulang' : 'Absen masuk'}</button>`}
        ${D.fitur('izin') && !a && j && D.jam < j.pulang && !izinMenutup(k.id, D.HARI_INI) ? kabarku ? `<p class="info">Kabar terlambat terkirim: tiba sekitar ${jam(kabarku.tiba)}. <button class="tautan" data-aksi="ajukan-izin" data-jenis="terlambat">Ubah</button></p>` : '<p class="kecil redup">Akan terlambat? <button class="tautan" data-aksi="ajukan-izin" data-jenis="terlambat">Kabari Human Growth</button></p>' : ''}
      </section>
      <div class="tumpuk"><section class="panel tiga">${angka.map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('')}</section>
      ${D.fitur('pengumuman') ? `<section class="panel"><header><h2>Pengumuman</h2></header>${daftarPengumuman(kabar) || '<p class="kosong">Belum ada pengumuman.</p>'}</section>` : ''}</div></div>`;
  };
  H.riwayat = () => {
    const p = per(), k = saya(), kor = [...D.koreksi, ...D.lembur].filter((c) => c.k === k.id && (c.status === 'menunggu' || (c.tanggal >= p.mulai && c.tanggal <= p.selesai))).sort((a, b) => a.tanggal < b.tanggal ? 1 : -1);
    return kepala('Riwayat absen', `${p.nama}, ${rentangTgl(p.mulai, p.selesai)}`, (p.status === 'dikunci' ? cap('dikunci') : '<button class="tb" data-aksi="koreksi">Ajukan koreksi</button>') + (D.fitur('lembur') ? '<button class="tb" data-aksi="ajukan-lembur">Ajukan lembur</button>' : '')) + `<div class="saring">${pilihPeriode()}</div><div class="kolom"><section class="panel"><div class="badan">${kalender(k, p)}</div>${legenda()}</section>
    <section class="panel"><header><h2>${D.fitur('lembur') ? 'Koreksi & lembur' : 'Koreksi absen'}</h2></header>${kor.map((c) => { const q = ringkasPengajuan(c); return `<button class="baris" data-aksi="pengajuan" data-id="${c.id}"><div class="orang"><div><b>${q.judul}</b><small>${esc(q.isi)}</small></div></div>${cap(c.status)}</button>`; }).join('') || `<p class="kosong">Belum ada koreksi${D.fitur('lembur') ? ' atau lembur' : ''} di periode ini.</p>`}</section></div>`;
  };
  H.izin = () => {
    const k = saya(), th = +D.HARI_INI.slice(0, 4), m = D.mutasi.filter((x) => x.k === k.id).sort((a, b) => b.id - a.id), l = [...D.izin.filter((p) => p.k === k.id), ...D.telat.filter((q) => q.k === k.id).map((q) => ({ ...q, mulai: q.tanggal }))].sort((a, b) => a.mulai < b.mulai ? 1 : -1);
    const baris = (p) => { const q = p.tiba ? { judul: 'Terlambat', isi: `${tgl(p.tanggal)}, tiba sekitar ${jam(p.tiba)}` } : ringkasPengajuan(p); return `<button class="baris" ${p.tiba ? `data-aksi="telat-rinci" data-k="${p.k}" data-t="${p.tanggal}"` : `data-aksi="izin" data-id="${p.id}"`}><div class="orang"><div><b>${esc(q.judul)}</b><small>${esc(q.isi)}</small></div></div>${cap(p.status ?? 'dikabarkan')}</button>`; };
    const sisa = [th, th + 1].filter((t) => D.dapatCuti(k.id, t)).map((t) => `Sisa cuti ${t}: ${id(D.saldo(k.id, t))} hari`).join('. ');
    return kepala('Izin & cuti', sisa ? sisa + '.' : k.ikatan === 'magang' ? 'Status magang tidak mendapat jatah cuti. Izin lain tetap bisa diajukan.' : `Jatah cuti didapat setelah masa kerja ${D.masaKerja} bulan. Izin lain tetap bisa diajukan.`, `<button class="tb utama" data-aksi="ajukan-izin">${ikon('tambah')}Ajukan izin</button>`) + `<div class="kolom"><section class="panel"><header><h2>Pengajuan saya</h2></header>${l.map(baris).join('') || '<p class="kosong">Belum ada pengajuan.</p>'}</section>
    <section class="panel"><header><h2>Riwayat saldo cuti</h2></header>${m.map((x) => `<div class="baris"><div class="orang"><div><b style="font-weight:500">${esc(x.ket)}</b><small>${x.mulai ? `Untuk ${rentangTgl(x.mulai, x.selesai)}` : `${tgl(x.tanggal)}, saldo ${x.tahun}`}</small></div></div><span style="font-weight:600">${tanda(x.jumlah)}</span></div>`).join('') || '<p class="kosong">Belum ada jatah cuti.</p>'}</section></div>`;
  };
  H.slip = () => { const final = D.periode.filter((p) => p.status === 'dikunci' && saya().masuk <= p.selesai); return kepala('Slip gaji', 'Slip muncul setelah periode dikunci.') + `<section class="panel">${final.map((p) => `<button class="baris" data-aksi="slip" data-k="${D.sayaId}" data-per="${p.id}"><b style="font-weight:600">${p.nama}</b><span>${rp(D.gaji(saya(), p).bersih)}</span></button>`).join('') || '<p class="kosong">Belum ada slip. Slip pertama Anda muncul setelah periode ini dikunci.</p>'}</section>`; };
  H.rekan = () => kepala('Rekan kerja', 'Nomor HP dan alamat tidak ditampilkan.') + `<div class="saring">${pilihDep(D.rekan)}${kotakCari()}</div><section class="panel">${saring(D.rekan).sort((a, b) => a.nama.localeCompare(b.nama)).map((k) => `<div class="baris">${kartuOrang(k, `${esc(k.posisi || k.jabatan)}, ${esc(k.departemen)}`)}${k.email ? `<a class="tautan kecil sembunyi" href="mailto:${esc(k.email)}">${esc(k.email)}</a>` : ''}</div>`).join('') || '<p class="kosong">Tidak ada yang cocok.</p>'}</section>`;
  const isianSandi = (nama, isi, lain = '') => `<span class="sandi"><input type="password" name="${nama}" autocomplete="${isi}"${lain}><button type="button" data-aksi="lihat-sandi" aria-pressed="false">Tampilkan</button></span>`;
  const dataKerja = (k) => `<dl class="rinci"><dt>NIP</dt><dd>${esc(k.nip)}</dd><dt>Departemen</dt><dd>${esc(k.departemen)}</dd><dt>Jabatan</dt><dd>${esc(k.jabatan)}${k.posisi ? ', ' + esc(k.posisi) : ''}</dd><dt>Status kerja</dt><dd>${kapital(k.ikatan)}${k.akhir ? ` sampai ${tgl(k.akhir, { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}</dd><dt>Bergabung</dt><dd>${tgl(k.masuk, { day: 'numeric', month: 'long', year: 'numeric' })}</dd><dt>Tempat kerja</dt><dd>${k.mode === 'kantor' ? esc(titikKantor(k)?.nama ?? 'Belum diatur') : kapital(k.mode)}</dd>${k.atasan && D.orang(k.atasan) ? `<dt>Atasan</dt><dd>${esc(D.orang(k.atasan).nama)}</dd>` : ''}<dt>Email</dt><dd>${esc(k.email) || '–'}</dd></dl>`;
  const medanSandi = () => `${medan('Kata sandi baru', isianSandi('baru', 'new-password'), 'Minimal 8 karakter.')}${medan('Ulangi kata sandi baru', isianSandi('ulang', 'new-password'))}<p class="galat" role="alert"></p>`;
  H.profil = () => { const k = saya(); return kepala('Profil saya', esc(k.nama)) + `<div class="kolom rata">
    <section class="panel"><header><h2>Data kerja</h2></header><div class="badan">${dataKerja(k)}<p class="redup kecil" style="margin-top:16px">Ada yang salah? Hubungi Human Growth.</p></div></section>
    ${asetDipegang(k).length ? `<section class="panel"><header><h2>Aset kantor yang Anda pegang</h2></header><div class="badan">${daftarAset(asetDipegang(k))}</div></section>` : ''}
    <section class="panel"><header><h2>Kontak</h2></header><form class="badan formulir" data-form="profil">${medan('Nomor HP', `<input name="hp" inputmode="tel" autocomplete="tel" value="${esc(k.hp)}">`)}${medan('Alamat', `<textarea name="alamat" autocomplete="street-address">${esc(k.alamat)}</textarea>`)}<p class="galat" role="alert"></p><div><button class="tb utama">Simpan kontak</button></div></form></section>
    <section class="panel"><header><h2>Ganti kata sandi</h2></header><form class="badan formulir" data-form="sandi">${medanSandi()}<div><button class="tb">Ganti kata sandi</button></div></form></section></div>`; };

  // ══════════ Kerangka ══════════
  const tautanNav = ([r, l, i], hitung) => `<a href="#/${r}"${S.rute === r ? ' aria-current="page"' : ''}>${ikon(i)}${l}${hitung ? `<span class="jumlah" aria-label="${hitung} menunggu">${hitung}</span>` : ''}</a>`;
  const lencana = (r) => r === 'ringkasan' ? jumlahTunggu() : r === 'lembur' ? lemburTunggu() : r === 'saran-masuk' ? saranBaru() : 0;
  const navLengkap = () => { const m = menuHr(); return (m.length ? `<nav class="nav" aria-label="Kelola"><h2>Kelola</h2>${m.map((x) => tautanNav(x, lencana(x[0]))).join('')}</nav>` : '') + `<nav class="nav" aria-label="Pribadi">${m.length ? '<h2>Pribadi</h2>' : ''}${menuSaya().map((x) => tautanNav(x)).join('')}</nav>`; };
  const gerbang = (isi) => { $('#akar').innerHTML = `<main class="gerbang">${isi}</main>`; };
  const gambar = () => {
    if (S.rute === 'masuk' || !D.sayaId) {
      document.title = 'Masuk · ReTalent HRIS AEMKA';
      return gerbang(`<form data-form="masuk"><div><img src="aset/logo-aemka.png" alt="AEMKA"><h1>ReTalent HRIS</h1><p class="redup">Masuk dengan akun dari Human Growth.</p></div><label class="medan"><span>Email</span><input type="email" name="email" autocomplete="username" ${D.contoh ? '' : 'required '}placeholder="nama@contoh.id"></label><label class="medan"><span>Kata sandi</span>${isianSandi('sandi', 'current-password', D.contoh ? '' : ' required')}</label><p class="galat" role="alert"></p><button class="tb utama penuh">Masuk</button><p class="redup kecil">Lupa kata sandi? Hubungi Human Growth untuk dibuatkan yang baru.</p></form>`);
    }
    if (saya().gantiSandi) {
      document.title = 'Ganti kata sandi · ReTalent HRIS AEMKA';
      return gerbang(`<form data-form="sandi"><div><img src="aset/logo-aemka.png" alt="AEMKA"><h1>Buat kata sandi Anda</h1><p class="redup">Anda masih memakai kata sandi sementara. Ganti dulu sebelum melanjutkan.</p></div>${medanSandi()}<button class="tb utama penuh">Simpan dan lanjutkan</button></form>`);
    }
    if (![...menuHr(), ...menuSaya()].some((m) => m[0] === S.rute)) { S.rute = rutePertama(); history.replaceState(null, '', '#/' + S.rute); }
    const k = saya(), belumBaca = D.notifikasi.some((n) => n.k === k.id && !n.dibaca), adaNotif = D.fitur('notifikasi');
    const pendek = { cuti: 'Cuti', slip: 'Slip', rekan: 'Rekan', profil: 'Profil', log: 'Log' }, semua = [...menuHr(), ...menuSaya()];
    const bawah = (menuHr().length ? menuHr() : menuSaya()).slice(0, 4).map((m) => [m[0], pendek[m[0]] ?? m[1], m[2]]);
    const gulung = $('.sisi')?.scrollTop; // menu yang panjang tidak melompat ke atas saat halaman digambar ulang
    $('#akar').innerHTML = `<div class="kerangka"><aside class="sisi"><a class="merek" href="#/${rutePertama()}"><img src="aset/mark-aemka.png" alt=""><div><b>ReTalent</b><small>HRIS AEMKA</small></div></a>${navLengkap()}
      <div class="akun">${kartuOrang(k, { super_admin: 'Super Admin', admin: 'Admin', karyawan: 'Karyawan' }[k.peran])}${adaNotif ? `<button class="ikon" data-aksi="notifikasi" aria-label="Notifikasi${belumBaca ? ', ada yang baru' : ''}">${ikon('lonceng')}${belumBaca ? '<span class="titik"></span>' : ''}</button>` : ''}<button class="ikon" data-aksi="keluar" aria-label="Keluar">${ikon('keluar')}</button></div></aside>
      <main class="isi"><div class="lebar ${['slip', 'rekan'].includes(S.rute) ? 'sempit' : ''}">${H[S.rute]()}</div></main>
      <nav class="bawah" aria-label="Menu utama">${bawah.map((x) => tautanNav(x, lencana(x[0]))).join('')}${semua.length > bawah.length ? `<button data-aksi="menu">${ikon('menu')}Menu</button>` : ''}</nav></div>`;
    if (gulung) $('.sisi').scrollTop = gulung;
    document.querySelectorAll('tr[data-aksi]').forEach((t) => { t.tabIndex = 0; });
    document.title = `${$('h1').textContent} · ReTalent HRIS AEMKA`;
  };

  // ── Panel geser, kabar, petunjuk ──
  const geser = $('#geser');
  const buka = (judul, isi, kaki = '') => { geser.innerHTML = `<header><h2 id="geser-judul">${judul}</h2><button class="ikon" data-aksi="tutup" aria-label="Tutup">${ikon('silang')}</button></header><div class="badan">${isi}</div><footer>${kaki}</footer>`; if (!geser.open) geser.showModal(); $('.badan', geser).scrollTop = 0; };
  const tutup = () => geser.close();
  let waktuKabar; const kabar = (t) => { const e = $('#kabar'); e.textContent = t; e.hidden = false; clearTimeout(waktuKabar); waktuKabar = setTimeout(() => { e.hidden = true; }, 3500); };
  const petunjuk = $('#petunjuk');
  const tunjuk = (e) => { const s = e.target.closest?.('[data-petunjuk]'); if (!s) { petunjuk.hidden = true; return; } petunjuk.textContent = s.dataset.petunjuk; petunjuk.hidden = false; const r = s.getBoundingClientRect(), b = petunjuk.getBoundingClientRect(); petunjuk.style.left = Math.max(8, Math.min(innerWidth - b.width - 8, r.left + r.width / 2 - b.width / 2)) + 'px'; petunjuk.style.top = (r.top - b.height - 8 < 8 ? r.bottom + 8 : r.top - b.height - 8) + 'px'; };
  document.addEventListener('pointerover', tunjuk); document.addEventListener('focusin', tunjuk); document.addEventListener('scroll', () => { petunjuk.hidden = true; }, true);
  const medan = (label, isi, bantu = '') => `<label class="medan"><span>${label}</span>${isi}${bantu ? `<small>${bantu}</small>` : ''}</label>`;
  const formulir = (nama, isi, tombol, judul, data = '') => buka(judul, `<form class="formulir" id="f" data-form="${nama}" ${data}>${isi}<p class="galat" role="alert"></p></form>`, `<button class="tb" data-aksi="tutup">Batal</button><button class="tb utama" form="f">${tombol}</button>`);

  const bukaSlip = (k, p) => {
    const g = D.gaji(k, p), baris = (s) => g.rinci.filter((x) => x.sifat === s).map((x) => `<div class="garis"><div>${esc(x.nama)}${x.ket ? `<small>${esc(x.ket)}</small>` : ''}</div><span>${rp(x.jumlah)}</span></div>`).join('');
    buka(p.status === 'dikunci' ? 'Slip gaji' : 'Slip sementara', `<div class="slip"><div class="kop"><div><b style="font-size:17px;font-weight:600">${esc(k.nama)}</b><p class="redup kecil">${esc(k.nip)}, ${esc(k.posisi)}<br>${p.nama} (${rentangTgl(p.mulai, p.selesai)})</p></div><img src="aset/logo-aemka.png" alt="AEMKA"></div>
      <div class="bagian"><h3>Pendapatan</h3>${baris('pendapatan')}<div class="garis total"><span>Jumlah pendapatan</span><span>${rp(g.pendapatan)}</span></div></div>
      <div class="bagian"><h3>Potongan</h3>${baris('potongan')}<div class="garis total"><span>Jumlah potongan</span><span>${rp(g.potongan)}</span></div></div>
      <div class="bersih"><span>Diterima</span><b>${rp(g.bersih)}</b></div>
      <p class="redup kecil" style="margin-top:20px">Hadir ${g.rekap.hadir} dari ${g.rekap.hariKerja} hari kerja, terlambat ${g.rekap.terlambat} kali.</p>
      ${p.status === 'dikunci' ? `<p class="kecil" style="margin-top:24px">Sukoharjo, ${tgl(p.selesai, { day: 'numeric', month: 'long', year: 'numeric' })}<br>Manager Human Growth</p>` : ''}</div>`,
      p.status === 'dikunci' ? `<button class="tb utama" data-aksi="cetak">${ikon('cetak')}Cetak atau simpan PDF</button>` : '');
  };

  const A = {
    tutup, cetak: () => print(),
    menu: () => buka('Menu', navLengkap() + `<nav class="nav">${D.fitur('notifikasi') ? `<button data-aksi="notifikasi">${ikon('lonceng')}Notifikasi</button>` : ''}<button data-aksi="keluar">${ikon('keluar')}Keluar</button></nav>`),
    keluar: async () => { await D.keluar(); S.draf = {}; tutup(); location.hash = '#/masuk'; if (S.rute === 'masuk') gambar(); },
    setuju: async (d) => { await D.putuskan(d.id, true); tutup(); gambar(); kabar('Disetujui. Karyawan sudah diberi tahu.'); },
    tolak: (d) => { const p = D.tunggu().find((x) => sama(x.id, d.id)), q = ringkasPengajuan(p); formulir('tolak', `<p>${esc(D.orang(p.k).nama)}: ${esc(q.judul.toLowerCase())}, ${esc(q.isi)}.</p>${medan('Alasan penolakan', '<textarea name="catatan"></textarea>', 'Alasan ini dikirim ke karyawan.')}`, 'Tolak pengajuan', 'Tolak pengajuan', `data-id="${p.id}"`); },
    tinjau: async (d) => { await D.tandaiDitinjau(D.orang(d.k).id, d.t); if (geser.open) tutup(); gambar(); kabar('Absen diterima.'); },
    izin: async (d) => {
      const p = D.izin.find((x) => sama(x.id, d.id)), k = D.orang(p.k), j = D.jenisIzin[p.jenis], th = p.mulai.slice(0, 4), putus = p.status === 'menunggu' && S.rute !== 'izin' && bolehPutus(p.k);
      const batal = sama(p.k, D.sayaId) ? p.status === 'menunggu' || (p.status === 'disetujui' && (p.mulai > D.HARI_INI || superA())) : hr() && p.status === 'disetujui';
      buka(esc(j.nama), `${hr() ? kartuOrang(k) + '<br>' : ''}<dl class="rinci"><dt>Tanggal</dt><dd>${rentangTgl(p.mulai, p.selesai)}</dd><dt>Dihitung</dt><dd>${p.setengah ? `Setengah hari (${p.setengah})` : id(p.hari) + ' hari kerja'}</dd><dt>Alasan</dt><dd>${esc(p.alasan)}</dd>${p.lampiran ? `<dt>Surat</dt><dd id="surat">${D.contoh ? 'Terlampir (data contoh)' : 'Menyiapkan…'}</dd>` : ''}<dt>Status</dt><dd>${cap(p.status)}</dd>${p.oleh ? `<dt>Diputuskan oleh</dt><dd>${esc(D.orang(p.oleh)?.nama ?? 'Human Growth')}</dd>` : ''}${p.catatan ? `<dt>Catatan</dt><dd>${esc(p.catatan)}</dd>` : ''}</dl>${putus && j.saldo ? `<p class="info" style="margin-top:20px">Sisa cuti ${th} ${id(D.saldo(p.k, th))} hari, menjadi ${id(D.saldo(p.k, th) - p.hari)} hari setelah disetujui.</p>` : ''}`,
        putus ? `<button class="tb" data-aksi="tolak" data-id="${p.id}">Tolak</button><button class="tb utama" data-aksi="setuju" data-id="${p.id}">Setujui</button>` : batal ? `<button class="tb bahaya" data-aksi="batal-izin" data-id="${p.id}">${p.status === 'menunggu' ? 'Batalkan pengajuan' : 'Batalkan izin'}</button>` : '');
      const t = $('#surat'); if (!t || D.contoh) return;
      const u = await D.surat(p.lampiran).catch(() => null); if (t.isConnected) t.innerHTML = u ? `<a class="tautan" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Buka surat</a>` : 'Surat tidak bisa dimuat.';
    },
    'batal-izin': async (d) => {
      const p = D.izin.find((x) => sama(x.id, d.id)), q = ringkasPengajuan(p), j = D.jenisIzin[p.jenis];
      if (p.status === 'disetujui' && !d.yakin) return buka('Batalkan izin?', `<p>${sama(p.k, D.sayaId) ? '' : esc(D.orang(p.k).nama) + ': '}${esc(q.judul)}, ${esc(q.isi)}.</p><p style="margin-top:12px">${j.saldo ? `Sisa cuti kembali bertambah ${id(p.hari)} hari. ` : ''}Hari yang sudah lewat tanpa absen akan tercatat alpa.</p>`, `<button class="tb" data-aksi="tutup">Tidak jadi</button><button class="tb bahaya" data-aksi="batal-izin" data-id="${p.id}" data-yakin="1">Ya, batalkan izin</button>`);
      await D.batalkanIzin(p.id); tutup(); gambar(); kabar(p.status === 'disetujui' || d.yakin ? 'Izin dibatalkan.' : 'Pengajuan dibatalkan.');
    },
    pengajuan: (d) => { // koreksi dan lembur milik sendiri
      const c = [...D.koreksi, ...D.lembur].find((x) => sama(x.id, d.id)), q = ringkasPengajuan(c);
      buka(q.judul, `<dl class="rinci"><dt>Untuk</dt><dd>${esc(q.isi)}</dd><dt>Alasan</dt><dd>${esc(c.alasan)}</dd><dt>Status</dt><dd>${cap(c.status)}</dd>${c.catatan ? `<dt>Catatan</dt><dd>${esc(c.catatan)}</dd>` : ''}</dl>`, c.jns === 'lembur' && c.status === 'menunggu' ? `<button class="tb bahaya" data-aksi="batal-lembur" data-id="${c.id}">Batalkan pengajuan</button>` : '');
    },
    'batal-lembur': async (d) => {
      const l = D.lembur.find((x) => sama(x.id, d.id)), yakin = l.status === 'disetujui';
      if (yakin && !d.yakin) return buka('Batalkan lembur?', `<p>${esc(D.orang(l.k).nama)}: ${esc(ringkasPengajuan(l).isi)}.</p><p style="margin-top:12px">Jamnya keluar dari rekap, dan karyawan diberi tahu.</p>`, `<button class="tb" data-aksi="tutup">Tidak jadi</button><button class="tb bahaya" data-aksi="batal-lembur" data-id="${l.id}" data-yakin="1">Ya, batalkan lembur</button>`);
      await D.batalkanLembur(l.id); tutup(); gambar(); kabar(yakin ? 'Lembur dibatalkan. Karyawan sudah diberi tahu.' : 'Pengajuan dibatalkan.');
    },
    'lembur-rinci': (d) => { // dibuka Human Growth
      const l = D.lembur.find((x) => sama(x.id, d.id)), terkunci = D.periode.some((p) => p.status === 'dikunci' && p.mulai <= l.tanggal && l.tanggal <= p.selesai), boleh = bolehPutus(l.k) && !terkunci;
      buka('Lembur', `${kartuOrang(D.orang(l.k))}<br><dl class="rinci"><dt>Tanggal</dt><dd>${tgl(l.tanggal, { weekday: 'long', day: 'numeric', month: 'long' })}${D.jadwal(l.tanggal) ? '' : ' (libur)'}</dd><dt>Jam</dt><dd>${jam(l.mulai)}–${jam(l.selesai)}, ${jamDari(l.menit)} jam</dd><dt>Pekerjaan</dt><dd>${esc(l.alasan)}</dd><dt>Status</dt><dd>${cap(l.status)}</dd>${l.oleh ? `<dt>Diputuskan oleh</dt><dd>${esc(D.orang(l.oleh)?.nama ?? 'Human Growth')}</dd>` : ''}${l.catatan ? `<dt>Catatan</dt><dd>${esc(l.catatan)}</dd>` : ''}</dl>`,
        !boleh ? '' : l.status === 'menunggu' ? `<button class="tb" data-aksi="tolak" data-id="${l.id}">Tolak</button><button class="tb utama" data-aksi="setuju" data-id="${l.id}">Setujui</button>` : l.status === 'disetujui' ? `<button class="tb bahaya" data-aksi="batal-lembur" data-id="${l.id}">Batalkan lembur</button>` : '');
    },
    'lembur-orang': (d) => {
      const k = D.orang(d.k), { p, di } = lemburTampil(), l = di.filter((x) => x.k === k.id), ya = l.filter((x) => x.status === 'disetujui').reduce((s, x) => s + x.menit, 0);
      buka(`Lembur ${esc(p.nama)}`, `${kartuOrang(k)}<p style="margin:16px 0 8px">${jamDari(ya)} jam disetujui.</p>${l.map((x) => `<button class="baris" style="padding-inline:0" data-aksi="lembur-rinci" data-id="${x.id}"><div class="orang"><div><b>${esc(ringkasPengajuan(x).isi)}</b><small>${esc(x.alasan)}</small></div></div>${cap(x.status)}</button>`).join('')}`);
    },
    'ekspor-lembur': () => {
      const { p, di, rekap } = lemburTampil(), n = (m) => Math.round(m / .6) / 100, angka = (judul) => ({ judul, lebar: 16, angka: true }); if (!di.length) throw new Error('Belum ada lembur di periode ini.');
      unduh(`lembur-${p.nama.toLowerCase().replace(' ', '-')}.xlsx`, window.Excel.tulis([
        { nama: 'Rekap', kolom: [{ judul: 'NIP', lebar: 12 }, { judul: 'Nama', lebar: 28 }, { judul: 'Departemen' }, angka('Kali'), angka('Jam hari kerja'), angka('Jam hari libur'), angka('Jam disetujui'), angka('Jam menunggu')], baris: rekap.map((r) => [r.k.nip, r.k.nama, r.k.departemen, r.kali, n(r.kerja), n(r.libur), n(r.jumlah), n(r.tunggu)]) },
        { nama: 'Rincian', kolom: [{ judul: 'Tanggal', lebar: 12, tanggal: true }, { judul: 'NIP', lebar: 12 }, { judul: 'Nama', lebar: 28 }, { judul: 'Departemen' }, { judul: 'Mulai', lebar: 9 }, { judul: 'Selesai', lebar: 9 }, angka('Jam'), { judul: 'Hari', lebar: 12 }, { judul: 'Pekerjaan', lebar: 40 }, { judul: 'Status', lebar: 13 }, { judul: 'Diputuskan oleh', lebar: 24 }, { judul: 'Catatan', lebar: 30 }],
          baris: [...di].reverse().map((l) => { const k = D.orang(l.k); return [l.tanggal, k.nip, k.nama, k.departemen, l.mulai, l.selesai, n(l.menit), D.jadwal(l.tanggal) ? 'Hari kerja' : 'Hari libur', l.alasan, CAP[l.status][2], l.oleh ? D.orang(l.oleh)?.nama ?? '' : '', l.catatan ?? '']; }) },
      ])); kabar('Rekap lembur diunduh.');
    },
    'telat-rinci': (d) => {
      const k = D.orang(d.k), q = kabarPada(k.id, d.t), a = D.absensi.get(D.kunci(k.id, d.t));
      buka('Terlambat', `${hr() ? kartuOrang(k) + '<br>' : ''}<dl class="rinci"><dt>Tanggal</dt><dd>${tgl(d.t, { weekday: 'long', day: 'numeric', month: 'long' })}</dd>${q ? `<dt>Perkiraan tiba</dt><dd>${jam(q.tiba)}</dd><dt>Dikabarkan</dt><dd>${tgl(q.dibuat.slice(0, 10))}, ${jam(q.dibuat.slice(11, 16))}</dd><dt>Alasan</dt><dd>${esc(q.alasan)}</dd>` : wajibKabar(d.t) ? '<dt>Kabar</dt><dd>Tidak mengabarkan</dd>' : ''}<dt>Absen masuk</dt><dd>${a ? jam(a.masuk) : 'Belum ada'}</dd>${a ? `<dt>Terlambat</dt><dd>${a.telat ? `${a.telat} menit` : 'Tidak, masih dalam toleransi'}</dd>` : ''}</dl>`,
        q && !a && d.t >= D.HARI_INI && sama(k.id, D.sayaId) ? `<button class="tb bahaya" data-aksi="batal-telat" data-id="${q.id}">Tidak jadi terlambat</button><button class="tb" data-aksi="ajukan-izin" data-jenis="terlambat" data-t="${d.t}">Ubah</button>` : '');
    },
    'batal-telat': async (d) => { await D.batalkanTelat(D.telat.find((x) => sama(x.id, d.id)).id); tutup(); gambar(); kabar('Kabar dibatalkan. Human Growth sudah diberi tahu.'); },
    'ajukan-lembur': () => { const j = D.jadwal(D.HARI_INI); formulir('lembur', `${medan('Tanggal', `<input type="date" name="tanggal" value="${D.HARI_INI}" min="${D.periode.filter((p) => p.status !== 'dikunci').at(-1)?.mulai ?? ''}" max="${D.tambah(D.HARI_INI, 31)}">`)}<div class="dua">${medan('Mulai', `<input type="time" name="mulai" value="${j?.pulang ?? ''}">`)}${medan('Selesai', '<input type="time" name="selesai">')}</div><div class="info" id="hitung" aria-live="polite"></div>${medan('Pekerjaan yang dilembur', '<textarea name="alasan"></textarea>')}`, 'Kirim pengajuan', 'Ajukan lembur'); },
    'sesuaikan-cuti': (d) => { const k = D.orang(d.k), th = +D.HARI_INI.slice(0, 4); formulir('sesuaikan-cuti', `<p>Untuk ${esc(k.nama)}. Penyesuaian tercatat di riwayat saldo dan bisa dilihat karyawan.</p>${medan('Tahun', `<select name="tahun">${opsi([th - 1, th, th + 1].map((t) => [t, `${t} (sisa ${id(D.saldo(k.id, t))} hari)`]), S.rute === 'cuti' ? S.tahun : th)}</select>`)}<div class="dua">${medan('Perubahan', `<select name="arah">${opsi([['1', 'Tambah'], ['-1', 'Kurangi']])}</select>`)}${medan('Jumlah hari', '<input type="number" name="jumlah" min="0.5" max="60" step="0.5" inputmode="decimal">')}</div>${medan('Keterangan', '<textarea name="ket" placeholder="Misalnya cuti yang sudah dipakai sebelum ReTalent"></textarea>')}`, 'Simpan penyesuaian', 'Sesuaikan saldo cuti', `data-k="${k.id}"`); },
    karyawan: (d) => {
      const k = D.orang(d.k), boleh = superA() || k.peran !== 'super_admin', p = kini(), r = p && D.rekap(k, p);
      const periode = r ? `<div class="bagian"><h3>Periode ${p.nama}</h3><dl class="rinci"><dt>Hadir</dt><dd>${r.hadir} hari</dd><dt>Terlambat</dt><dd>${r.terlambat} kali</dd><dt>Alpa</dt><dd>${id(r.alpa)} hari</dd>${D.fitur('lembur') ? `<dt>Lembur</dt><dd>${id(r.menitLembur / 60)} jam</dd>` : ''}</dl></div>` : '';
      const th = S.rute === 'cuti' ? S.tahun : D.HARI_INI.slice(0, 4), cuti = D.fitur('izin') ? `<div class="bagian"><h3>Cuti ${th}</h3>${D.dapatCuti(k.id, th) ? `<dl class="rinci"><dt>Jatah</dt><dd>${id(jumlahCuti(k.id, th, 'jatah'))} hari</dd>${jumlahCuti(k.id, th, 'penyesuaian') ? `<dt>Penyesuaian</dt><dd>${tanda(jumlahCuti(k.id, th, 'penyesuaian'))} hari</dd>` : ''}<dt>Terpakai</dt><dd>${id(Math.abs(jumlahCuti(k.id, th, 'pemakaian', 'pembatalan')))} hari</dd><dt>Sisa</dt><dd>${id(D.saldo(k.id, th))} hari</dd></dl>` : `<p class="kecil redup">${k.ikatan === 'magang' ? 'Status magang tidak mendapat jatah cuti.' : 'Belum dapat jatah cuti.'}</p>`}${k.aktif && bolehPutus(k.id) ? `<div class="tombol" style="margin-top:12px"><button class="tb" data-aksi="sesuaikan-cuti" data-k="${k.id}">Sesuaikan saldo cuti</button></div>` : ''}</div>` : '';
      const gaji = superA() && D.fitur('gaji') ? `<div class="bagian"><h3>Komponen gaji</h3><dl class="rinci">${D.KOMPONEN.map((n, i) => k.gaji[i] ? `<dt>${n}</dt><dd>${rp(k.gaji[i])}</dd>` : '').join('') || '<dt>Belum diisi</dt><dd></dd>'}</dl></div>` : '';
      const akun = k.aktif && (superA() || k.peran === 'karyawan') ? `<div class="bagian"><h3>Akun login</h3><p class="kecil redup" style="margin-bottom:12px">${k.id === D.sayaId ? 'Ganti kata sandi Anda di Profil saya.' : !k.akun ? k.email ? 'Belum dibuat. Karyawan ini belum bisa masuk.' : 'Isi email karyawan ini dulu, lalu buat akunnya.' : k.gantiSandi ? 'Sudah dibuat, masih memakai kata sandi sementara.' : 'Aktif. Kata sandinya tidak bisa dilihat, hanya bisa diganti.'}</p>${k.email && k.id !== D.sayaId ? `<div class="tombol"><button class="tb" data-aksi="akun" data-k="${k.id}">${k.akun ? 'Reset kata sandi' : 'Buat akun login'}</button>${superA() ? `<button class="tb" data-aksi="ketik-sandi" data-k="${k.id}">Ketik kata sandi sendiri</button>` : ''}</div>` : ''}</div>` : '';
      const peran = superA() ? `<div class="bagian">${medan('Peran di sistem', `<select data-peran="${k.id}">${opsi([['karyawan', 'Karyawan'], ['admin', 'Admin (Human Growth)'], ['super_admin', 'Super Admin']], k.peran)}</select>`, 'Hanya Super Admin yang bisa mengubah peran.')}<p class="galat" role="alert" style="margin-top:12px"></p></div>` : `<div class="bagian"><p class="redup kecil">${D.fitur('gaji') ? 'Komponen gaji dan peran hanya terlihat oleh Super Admin.' : 'Peran hanya bisa diubah Super Admin.'}</p></div>`;
      const cutiDulu = S.rute === 'cuti'; // dibuka dari halaman saldo: yang dicari adalah cutinya
      buka(esc(k.nama), `${cutiDulu ? cuti : ''}<div class="bagian">${k.aktif ? '' : `<p class="galat" style="margin-bottom:16px">Nonaktif sejak ${tgl(k.keluar, { day: 'numeric', month: 'long', year: 'numeric' })}.</p>`}${dataKerja(k)}<dl class="rinci" style="margin-top:10px"><dt>HP</dt><dd>${esc(k.hp) || '–'}</dd><dt>Alamat</dt><dd>${esc(k.alamat) || '–'}</dd><dt>Pendidikan</dt><dd>${esc(k.pendidikan) || '–'}</dd></dl></div>${akun}${periode}${cutiDulu ? '' : cuti}${asetDipegang(k).length ? `<div class="bagian"><h3>Aset kantor</h3>${daftarAset(asetDipegang(k))}</div>` : ''}${gaji}${peran}`,
        !boleh ? '' : !k.aktif ? `<button class="tb" data-aksi="aktifkan" data-k="${k.id}">Aktifkan kembali</button>` : `${k.id !== D.sayaId ? `<button class="tb bahaya" data-aksi="nonaktif" data-k="${k.id}">Nonaktifkan</button>` : ''}<button class="tb utama" data-aksi="form-karyawan" data-k="${k.id}">Ubah data</button>`);
    },
    akun: async (d) => {
      const k = D.orang(d.k), a = await D.buatAkun(k.id); gambar();
      buka(k.akun && !D.contoh ? 'Kata sandi baru' : 'Akun login', `<p>Kirim ke ${esc(k.nama)}. Kata sandi ini hanya tampil sekali dan harus diganti saat pertama masuk.</p><dl class="rinci" style="margin:20px 0"><dt>Alamat</dt><dd>${esc(alamatApp())}</dd><dt>Email</dt><dd>${esc(a.email)}</dd><dt>Kata sandi</dt><dd style="font-weight:600;font-size:18px">${esc(a.sandi)}</dd></dl>`, `<button class="tb utama" data-aksi="salin" data-teks="${esc(`ReTalent HRIS AEMKA\n${alamatApp()}\nEmail: ${a.email}\nKata sandi sementara: ${a.sandi}`)}">Salin untuk dikirim</button>`);
    },
    'lihat-sandi': (d, t) => { const i = t.previousElementSibling, buka = i.type === 'password'; i.type = buka ? 'text' : 'password'; t.textContent = buka ? 'Sembunyikan' : 'Tampilkan'; t.setAttribute('aria-pressed', buka); },
    'ketik-sandi': (d) => { const k = D.orang(d.k); formulir('ketik-sandi', `<p>Untuk ${esc(k.nama)}. Sandi lamanya langsung tidak berlaku. Saat masuk dengan sandi ini, ia diminta membuat sandinya sendiri.</p>${medan('Kata sandi baru', isianSandi('sandi', 'off'), 'Minimal 8 karakter.')}`, 'Simpan kata sandi', k.akun ? 'Atur kata sandi' : 'Buat akun login', `data-k="${k.id}"`); },
    salin: async (d) => { await navigator.clipboard.writeText(d.teks); kabar('Tersalin.'); },
    aktifkan: async (d) => { await D.aktifkan(D.orang(d.k).id); tutup(); gambar(); kabar('Karyawan aktif kembali.'); },
    nonaktif: (d) => { const k = D.orang(d.k); formulir('nonaktif', `<p>${esc(k.nama)} tidak bisa masuk lagi mulai hari ini. Riwayat datanya tetap tersimpan.</p>${medan('Alasan', '<textarea name="alasan"></textarea>')}`, 'Nonaktifkan', 'Nonaktifkan karyawan', `data-k="${k.id}"`); },
    'form-karyawan': (d) => {
      const k = d.k ? D.orang(d.k) : { masuk: D.HARI_INI, ikatan: 'kontrak', mode: 'kantor', jabatan: 'Staff', lokasi: D.lokasi[0]?.id }, isian = (n, v, lain = '') => `<input name="${n}" value="${esc(v)}" autocomplete="off" ${lain}>`;
      formulir('karyawan', `${medan('Nama lengkap', isian('nama', k.nama))}<div class="dua">${medan('NIP', isian('nip', k.nip))}${medan('Tanggal bergabung', isian('tgl_masuk', k.masuk, 'type="date"'))}</div>
        ${medan('Email', isian('email', k.email, 'type="email"'), k.akun ? 'Bila diganti, tekan Reset kata sandi agar email untuk masuk ikut berubah.' : 'Dipakai untuk masuk ke ReTalent.')}
        <div class="dua">${medan('Departemen', `<select name="departemen">${opsi(D.departemen.filter((x) => x.aktif).map((x) => [x.nama, x.nama]), k.departemen)}</select>`)}${medan('Jabatan', `<select name="jabatan">${opsi(D.jabatan.filter((x) => x.aktif).map((x) => [x.nama, x.nama]), k.jabatan)}</select>`)}</div>
        ${medan('Pekerjaan', isian('posisi', k.posisi, 'list="daftar-posisi" placeholder="Misalnya Staf Gudang"') + `<datalist id="daftar-posisi">${D.posisi.map((x) => `<option value="${esc(x)}">`).join('')}</datalist>`)}
        <div class="dua">${medan('Status kerja', `<select name="ikatan">${opsi([['tetap', 'Tetap'], ['kontrak', 'Kontrak'], ['magang', 'Magang']], k.ikatan)}</select>`)}${medan('Akhir kontrak', isian('tgl_akhir_kontrak', k.akhir, 'type="date"'), 'Kosongkan bila tetap.')}
        ${medan('Tempat kerja', `<select name="mode_kerja">${opsi([['kantor', 'Kantor'], ['remote', 'Remote'], ['lapangan', 'Lapangan']], k.mode)}</select>`)}${medan('Lokasi absen', `<select name="lokasi">${opsi([['', 'Belum diatur'], ...D.lokasi.map((l) => [l.nama, l.nama])], lokasiOrang(k)?.nama)}</select>`)}</div>
        ${medan('Atasan langsung', `<select name="atasan_id">${opsi([['', 'Tidak ada'], ...aktif().filter((x) => x.id !== k.id).map((x) => [x.id, x.nama])], k.atasan ?? '')}</select>`)}
        ${medan('Nomor HP', isian('hp', k.hp, 'inputmode="tel"'))}${medan('Alamat', `<textarea name="alamat">${esc(k.alamat)}</textarea>`)}${medan('Pendidikan terakhir', isian('pendidikan', k.pendidikan))}`, 'Simpan karyawan', d.k ? 'Ubah data karyawan' : 'Tambah karyawan', d.k ? `data-k="${k.id}"` : '');
    },
    'ekspor-karyawan': () => { unduh(`karyawan-${D.HARI_INI}.xlsx`, Berkas.ekspor([...D.karyawan].sort((a, b) => a.nip.localeCompare(b.nip, 'id', { numeric: true })))); kabar(`${D.karyawan.length} karyawan diekspor.`); },
    'format-impor': () => unduh('format-karyawan.xlsx', Berkas.ekspor([])),
    impor: () => {
      S.impor = null;
      formulir('impor', `<p>Ekspor dulu, ubah di Excel, lalu pilih berkasnya di sini. Bisa untuk memperbarui, menambah, dan menonaktifkan karyawan sekaligus.</p><div class="tombol"><button class="tb" data-aksi="ekspor-karyawan">${ikon('unduh')}Ekspor data sekarang</button><button class="tb" data-aksi="format-impor">Format kosong</button></div>${medan('Berkas Excel atau CSV', '<input type="file" name="berkas" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet">')}<div id="hasil-impor" aria-live="polite"></div>`, 'Terapkan', 'Impor karyawan');
      $('footer .utama', geser).disabled = true;
    },
    'form-departemen': (d) => { const x = D.departemen.find((y) => sama(y.id, d.id)); formulir('departemen', medan('Nama departemen', `<input name="nama" value="${esc(x?.nama)}">`), 'Simpan', x ? 'Ubah departemen' : 'Tambah departemen', x ? `data-id="${x.id}"` : ''); },
    'form-jabatan': (d) => { const x = D.jabatan.find((y) => sama(y.id, d.id)); formulir('jabatan', medan('Nama jabatan', `<input name="nama" value="${esc(x?.nama)}">`), 'Simpan', x ? 'Ubah jabatan' : 'Tambah jabatan', x ? `data-id="${x.id}"` : ''); },
    'form-lokasi': (d) => { const l = D.lokasi.find((y) => sama(y.id, d.id)); formulir('lokasi', `${medan('Nama lokasi', `<input name="nama" value="${esc(l?.nama)}" placeholder="Misalnya Kantor Pusat">`)}<div><button class="tb" data-aksi="titik-sini">${ikon('titik')}Pakai posisi saya sekarang</button></div><div class="dua">${medan('Garis lintang', `<input name="lat" inputmode="decimal" value="${l?.lat ?? ''}">`)}${medan('Garis bujur', `<input name="lng" inputmode="decimal" value="${l?.lng ?? ''}">`)}</div>${medan('Radius (meter)', `<input type="number" name="radius" min="20" max="5000" value="${l?.radius ?? 100}">`, 'Jarak terjauh dari titik ini yang masih dianggap di kantor.')}`, 'Simpan lokasi', l ? 'Ubah lokasi' : 'Tambah lokasi', l ? `data-id="${l.id}"` : ''); },
    'titik-sini': async () => { const f = $('#f'), p = await new Promise((ya, tidak) => navigator.geolocation.getCurrentPosition(ya, () => tidak(new Error('Posisi tidak terbaca. Izinkan akses lokasi di browser.')), { enableHighAccuracy: true, timeout: 15000 })); f.lat.value = p.coords.latitude.toFixed(6); f.lng.value = p.coords.longitude.toFixed(6); const m = Math.round(p.coords.accuracy); kabar(m > 50 ? `Akurasinya ${id(m)} m, terlalu kasar untuk titik kantor. Ulangi dari HP dengan GPS menyala.` : `Posisi terbaca, akurasi ${m} m.`); },
    'form-jadwal': () => { const v = D.versiJadwal.at(-1), j = v && Object.values(v.hari)[0]; formulir('jadwal', `<p>Jam baru berlaku mulai tanggal yang Anda pilih. Absen sebelumnya tidak berubah.</p>${medan('Berlaku mulai', `<input type="date" name="mulai" min="${D.HARI_INI}" value="${D.HARI_INI}">`)}<fieldset class="medan"><legend>Hari kerja</legend><div class="pilihan">${HARI.slice(1).map((h, i) => `<label><input type="checkbox" name="hari" value="${i + 1}"${v?.hari[i + 1] ? ' checked' : ''}>${h}</label>`).join('')}</div></fieldset><div class="dua">${medan('Jam masuk', `<input type="time" name="masuk" value="${j?.[0] ?? '08:00'}">`)}${medan('Jam pulang', `<input type="time" name="pulang" value="${j?.[1] ?? '16:00'}">`)}</div>${medan('Toleransi terlambat (menit)', `<input type="number" name="toleransi" min="0" max="120" value="${v?.toleransi ?? 15}">`)}`, 'Simpan jam kerja', 'Ubah jam kerja'); },
    'hapus-libur': async (d) => { await D.hapusLibur(d.t); gambar(); kabar('Hari libur dihapus.'); },
    slip: (d) => bukaSlip(D.orang(d.k), D.periode.find((p) => sama(p.id, d.per))),
    pengumuman: async (d) => {
      const p = D.pengumuman.find((x) => sama(x.id, d.id)), kelola = S.rute === 'pengumuman', hari = (t) => tgl(t, { day: 'numeric', month: 'long', year: 'numeric' });
      const nama = (l) => l.map((k) => esc(k.nama)).join(', '), sudah = kelola ? dituju(p).filter((k) => sudahBaca(p, k)) : [], belum = kelola ? dituju(p).filter((k) => !sudahBaca(p, k)) : [];
      buka(esc(p.judul), `<p class="redup kecil" style="margin-bottom:12px">${esc(untukSiapa(p))}, ${hari(p.tanggal)}${kelola && p.sampai ? `. ${p.tayang ? 'Tayang sampai' : 'Berakhir'} ${hari(p.sampai)}` : ''}</p><p style="white-space:pre-line;overflow-wrap:anywhere">${dgnTautan(p.isi)}</p>${p.lampiran ? `<p id="surat" style="margin-top:16px">${D.contoh ? 'Ada lampiran (data contoh).' : 'Menyiapkan lampiran…'}</p>` : ''}
        ${kelola ? `<div class="bagian" style="margin-top:24px"><h3>Belum membaca (${belum.length})</h3><p class="kecil">${nama(belum) || 'Semua sudah membaca.'}</p></div>${sudah.length ? `<div class="bagian"><h3>Sudah membaca (${sudah.length})</h3><p class="kecil redup">${nama(sudah)}</p></div>` : ''}` : ''}`,
        kelola ? (p.tayang ? `<button class="tb bahaya" data-aksi="tarik-pengumuman" data-id="${p.id}">Tarik</button>` : '') + `<button class="tb" data-aksi="form-pengumuman" data-id="${p.id}">${p.tayang ? 'Ubah' : 'Tayangkan lagi'}</button>` : '');
      if (p.tayang && p.untukSaya && !p.sudah) D.bacaPengumuman(p.id).then(gambar, () => {}); // tanda baca bukan alasan untuk mengganggu pembacanya
      const t = $('#surat'); if (!t || D.contoh) return;
      const u = await D.lampiranPengumuman(p.lampiran).catch(() => null); if (t.isConnected) t.innerHTML = u ? `<a class="tautan" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Buka lampiran</a>` : 'Lampiran tidak bisa dimuat.';
    },
    'form-pengumuman': (d) => {
      const p = D.pengumuman.find((x) => sama(x.id, d.id)), sampai = p ? p.tayang ? p.sampai ?? '' : '' : D.tambah(D.HARI_INI, 30);
      formulir('pengumuman', `${medan('Judul', `<input name="judul" maxlength="120" value="${esc(p?.judul)}">`)}${medan('Isi', `<textarea name="isi" maxlength="5000" style="min-height:160px">${esc(p?.isi)}</textarea>`)}${pilihTujuan(p)}${medan('Tayang sampai', `<input type="date" name="sampai" min="${D.HARI_INI}" value="${sampai}">`, 'Kosongkan bila tayang terus.')}
        ${medan('Lampiran', '<input type="file" name="lampiran" accept="image/*,application/pdf">', p?.lampiran ? 'Sudah ada lampiran. Pilih berkas hanya bila ingin menggantinya.' : 'Tidak wajib. Gambar, atau PDF paling besar 1 MB.')}${p?.lampiran ? '<div class="pilihan" style="display:block"><label><input type="checkbox" name="lepas" value="1">Hapus lampiran yang ada</label></div>' : ''}`,
        !p ? 'Terbitkan' : p.tayang ? 'Simpan perubahan' : 'Tayangkan lagi', !p ? 'Buat pengumuman' : 'Ubah pengumuman', p ? `data-id="${p.id}"` : '');
      hitungTujuan();
    },
    'tarik-pengumuman': async (d) => { await D.tarikPengumuman(D.pengumuman.find((x) => sama(x.id, d.id)).id); tutup(); gambar(); kabar('Pengumuman ditarik. Karyawan tidak melihatnya lagi.'); },
    'form-dokumen': (d) => {
      const x = D.dokumen.find((y) => sama(y.id, d.id));
      formulir('dokumen', `${medan('Judul', `<input name="judul" maxlength="150" value="${esc(x?.judul)}" placeholder="Misalnya SOP penerimaan barang">`)}${medan('Tautan', `<input name="tautan" inputmode="url" autocomplete="off" maxlength="1000" value="${esc(x?.tautan)}" placeholder="https://drive.google.com/…">`, 'Akses berkasnya diatur di Google Drive. Pastikan pembacanya sudah diberi akses di sana.')}
        ${medan('Kategori', `<select name="kategori">${opsi(D.kategori.map((g) => [g.id, g.nama]), x?.kategori ?? (S.kategori || D.kategori[0]?.id))}</select>`)}${medan('Keterangan', `<textarea name="ket" maxlength="500">${esc(x?.ket)}</textarea>`, 'Tidak wajib.')}
        <fieldset class="medan"><legend>Terlihat oleh</legend><div class="pilihan baris-penuh">${radio('khusus', [['', 'Semua karyawan'], ['1', 'Hanya Human Growth dan Super Admin']], x?.khususHr ? '1' : '')}</div></fieldset>${x ? `<div><button class="tb bahaya" data-aksi="hapus-dokumen" data-id="${x.id}">Hapus dari arsip</button></div>` : ''}`, 'Simpan dokumen', x ? 'Ubah dokumen' : 'Tambah dokumen', x ? `data-id="${x.id}"` : '');
    },
    'hapus-dokumen': async (d) => {
      const x = D.dokumen.find((y) => sama(y.id, d.id));
      if (!d.yakin) return buka('Hapus dokumen ini?', `<p><b style="font-weight:600">${esc(x.judul)}</b> dihapus dari arsip dan tidak bisa dikembalikan. Berkasnya di Google Drive tetap ada.</p>`, `<button class="tb" data-aksi="tutup">Tidak jadi</button><button class="tb bahaya" data-aksi="hapus-dokumen" data-id="${x.id}" data-yakin="1">Ya, hapus</button>`);
      await D.hapusDokumen(x.id); tutup(); gambar(); kabar('Dokumen dihapus dari arsip.');
    },
    kategori: () => buka('Kategori dokumen', D.kategori.map((g) => `<button class="baris" style="padding-left:0;padding-right:0" data-aksi="form-kategori" data-id="${g.id}"><span>${esc(g.nama)}</span><span class="redup">${D.dokumen.filter((x) => sama(x.kategori, g.id)).length} dokumen</span></button>`).join(''), `<button class="tb utama" data-aksi="form-kategori">${ikon('tambah')}Tambah kategori</button>`),
    'form-kategori': (d) => { const g = D.kategori.find((x) => sama(x.id, d.id)), n = g ? D.dokumen.filter((x) => sama(x.kategori, g.id)).length : 0; formulir('kategori', `${medan('Nama kategori', `<input name="nama" maxlength="40" value="${esc(g?.nama)}" placeholder="Misalnya Formulir">`)}${g ? n ? `<p class="redup kecil">Berisi ${n} dokumen. Kategori hanya bisa dihapus bila sudah kosong.</p>` : `<div><button class="tb bahaya" data-aksi="hapus-kategori" data-id="${g.id}">Hapus kategori</button></div>` : ''}`, 'Simpan kategori', g ? 'Ubah kategori' : 'Tambah kategori', g ? `data-id="${g.id}"` : ''); },
    'hapus-kategori': async (d) => { const g = D.kategori.find((x) => sama(x.id, d.id)); await D.hapusKategori(g.id); S.kategori = ''; gambar(); A.kategori(); kabar(`Kategori ${g.nama} dihapus.`); },
    'saran-rinci': (d) => {
      const r = D.saran.find((x) => sama(x.id, d.id)), hari = (t) => tgl(t, { day: 'numeric', month: 'long', year: 'numeric' });
      formulir('saran-tangani', `<p class="redup kecil">Diterima ${hari(r.tanggal)}${r.superSaja ? '. Hanya terlihat oleh Super Admin' : ''}.</p><p style="white-space:pre-line;overflow-wrap:anywhere">${esc(r.isi)}</p>
        ${medan('Catatan tindak lanjut', `<textarea name="catatan" maxlength="1000">${esc(r.catatan)}</textarea>`, r.superSaja ? 'Hanya terbaca oleh Super Admin.' : 'Hanya terbaca oleh Human Growth dan Super Admin.')}<div class="pilihan baris-penuh"><label><input type="checkbox" name="selesai" value="1"${r.selesai ? ' checked' : ''}><span>Sudah selesai ditangani</span></label></div>${r.oleh ? `<p class="redup kecil">Terakhir diperbarui ${esc(D.orang(r.oleh)?.nama ?? 'Human Growth')}, ${hari(r.ditangani)}.</p>` : ''}`, 'Simpan', JENIS_SARAN[r.jenis], `data-id="${r.id}"`);
    },
    aset: (d) => {
      const a = D.aset.find((x) => sama(x.id, d.id)), hari = (t) => tgl(t, { day: 'numeric', month: 'short', year: 'numeric' }), bisa = ['baik', 'rusak'].includes(a.kondisi);
      buka(esc(a.nama), `<dl class="rinci"><dt>Kode</dt><dd>${esc(a.kode)}</dd>${a.seri ? `<dt>Nomor seri</dt><dd>${esc(a.seri)}</dd>` : ''}<dt>Kondisi</dt><dd>${capKondisi(a)}</dd><dt>Pemegang</dt><dd>${tempatAset(a)}${a.sejak ? `<br><span class="redup kecil">Sejak ${hari(a.sejak)}</span>` : ''}</dd>${a.catatan ? `<dt>Catatan</dt><dd>${esc(a.catatan)}</dd>` : ''}</dl>
        ${a.riwayat.length ? `<div class="bagian" style="margin-top:24px"><h3>Riwayat pemegang</h3>${a.riwayat.map((r) => `<div class="baris" style="padding:12px 0"><div class="orang"><div><b style="font-weight:500">${esc(D.orang(r.k)?.nama)}</b><small>${hari(r.mulai)} sampai ${r.selesai ? hari(r.selesai) : 'sekarang'}${r.catatan ? `<br>${esc(r.catatan)}` : ''}</small></div></div></div>`).join('')}</div>` : ''}`,
        `<button class="tb" data-aksi="form-aset" data-id="${a.id}">Ubah data</button>${a.k ? `<button class="tb utama" data-aksi="aset-kembali" data-id="${a.id}">Catat pengembalian</button>` : bisa ? `<button class="tb utama" data-aksi="aset-serah" data-id="${a.id}">Serahkan ke karyawan</button>` : ''}`);
    },
    'form-aset': (d) => {
      const a = D.aset.find((x) => sama(x.id, d.id)), pilihan = Object.entries(KONDISI).filter(([v]) => !a?.k || ['baik', 'rusak'].includes(v)).map(([v, l]) => [v, v === 'dilepas' ? 'Dilepas (dijual atau dibuang)' : l]);
      formulir('aset', `${medan('Nama aset', `<input name="nama" maxlength="100" value="${esc(a?.nama)}" placeholder="Misalnya Laptop 14 inci">`)}<div class="dua">${medan('Kode', `<input name="kode" maxlength="30" autocomplete="off" value="${esc(a?.kode)}" placeholder="Misalnya LPT-001">`)}${medan('Nomor seri', `<input name="nomor_seri" autocomplete="off" value="${esc(a?.seri)}">`)}</div>${medan('Kondisi', `<select name="kondisi">${opsi(pilihan, a?.kondisi ?? 'baik')}</select>`, a?.k ? 'Aset yang hilang dicatat lewat pengembalian.' : '')}${medan('Catatan', `<textarea name="catatan">${esc(a?.catatan)}</textarea>`)}`, 'Simpan aset', a ? 'Ubah aset' : 'Tambah aset', a ? `data-id="${a.id}"` : '');
    },
    'aset-serah': (d) => { const a = D.aset.find((x) => sama(x.id, d.id)); formulir('aset-serah', `<p>${esc(a.nama)} (${esc(a.kode)}). Pemegangnya diberi tahu dan melihatnya di Profil saya.</p>${medan('Diserahkan ke', `<select name="k">${opsi([['', 'Pilih karyawan'], ...aktif().sort((x, y) => x.nama.localeCompare(y.nama)).map((k) => [k.id, k.nama])])}</select>`)}${medan('Tanggal serah terima', `<input type="date" name="mulai" min="${a.riwayat[0]?.selesai ?? ''}" max="${D.HARI_INI}" value="${D.HARI_INI}">`)}${medan('Catatan', '<textarea name="catatan" placeholder="Misalnya lengkap dengan charger dan tas"></textarea>')}`, 'Serahkan', 'Serahkan aset', `data-id="${a.id}"`); },
    'aset-kembali': (d) => { const a = D.aset.find((x) => sama(x.id, d.id)); formulir('aset-kembali', `<p>${esc(a.nama)} (${esc(a.kode)}) dari ${esc(D.orang(a.k)?.nama)}.</p><div class="dua">${medan('Tanggal kembali', `<input type="date" name="selesai" min="${a.sejak}" max="${D.HARI_INI}" value="${D.HARI_INI}">`)}${medan('Kondisi', `<select name="kondisi">${opsi([['baik', 'Baik'], ['rusak', 'Rusak'], ['hilang', 'Hilang, tidak kembali']], a.kondisi)}</select>`)}</div>${medan('Catatan', '<textarea name="catatan"></textarea>')}`, 'Simpan pengembalian', 'Catat pengembalian', `data-id="${a.id}"`); },
    'hapus-absen': async (d) => {
      const k = D.orang(d.k);
      if (!d.yakin) return buka('Hapus absen ini?', `<p>${esc(k.nama)}, ${tglPanjang(d.t)}. Bila hari itu hari kerja dan tidak ada izin, statusnya menjadi alpa.</p>`, `<button class="tb" data-aksi="tutup">Tidak jadi</button><button class="tb bahaya" data-aksi="hapus-absen" data-k="${k.id}" data-t="${d.t}" data-yakin="1">Ya, hapus absen</button>`);
      await D.hapusAbsenImpor(k.id, d.t); tutup(); gambar(); kabar('Absen impor dihapus.');
    },
    'impor-absen': () => {
      S.impor = null; const p = per();
      formulir('impor-absen', `<p>Untuk absen dari mesin sidik jari atau catatan manual. Absen yang masuk lewat aplikasi tidak pernah ditimpa.</p><div class="tombol"><button class="tb" data-aksi="format-absen">${ikon('unduh')}Unduh format ${esc(p.nama)}</button></div><p class="redup kecil">Formatnya sudah berisi nama dan tanggal yang belum ada absennya, tinggal diisi jamnya. Untuk bulan lain, ganti dulu periodenya di halaman Kehadiran.</p>${medan('Berkas Excel atau CSV', '<input type="file" name="berkas" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet">')}<div id="hasil-impor" aria-live="polite"></div>`, 'Terapkan', 'Impor absensi');
      $('footer .utama', geser).disabled = true;
    },
    'format-absen': () => {
      const p = per(), akhir = p.selesai < D.HARI_INI ? p.selesai : D.HARI_INI, hari = D.rentang(p.mulai, akhir).filter((t) => D.jadwal(t));
      const kosong = (k, t) => t >= k.masuk && (!k.keluar || t <= k.keluar) && !D.absensi.has(D.kunci(k.id, t)) && !D.izin.some((i) => sama(i.k, k.id) && i.status === 'disetujui' && !i.setengah && i.mulai <= t && t <= i.selesai);
      unduh(`absensi-${p.nama.toLowerCase().replace(' ', '-')}.xlsx`, Berkas.formatAbsen(D.karyawan.filter((k) => bolehPutus(k.id)).sort((a, b) => a.nama.localeCompare(b.nama)).flatMap((k) => hari.filter((t) => kosong(k, t)).map((t) => [k.nip, k.nama, t]))));
    },
    'tambah-libur': () => formulir('libur', `${medan('Tanggal', `<input type="date" name="tanggal" min="${D.HARI_INI}">`)}${medan('Nama hari libur', '<input name="nama">')}`, 'Tambah', 'Tambah hari libur'),
    notifikasi: async () => { const n = D.notifikasi.filter((x) => x.k === D.sayaId); buka('Notifikasi', n.map((x) => `<a class="baris" style="padding:12px 0;color:inherit;text-decoration:none" href="#/${x.tautan}"><div><b style="font-weight:600">${esc(kapital(x.judul))}</b><p class="redup kecil">${esc(x.isi)}</p></div></a>`).join('') || '<p class="kosong">Tidak ada notifikasi baru.</p>'); if (n.some((x) => !x.dibaca)) { await D.bacaNotifikasi(); gambar(); } },
    absen: () => {
      const a = D.absensi.get(D.kunci(D.sayaId, D.HARI_INI)), j = D.jadwal(D.HARI_INI), judul = a ? 'Absen pulang' : 'Absen masuk';
      formulir('absen', `${a && j && D.jam < j.pulang ? `<p>Jam pulang ${jam(j.pulang)}. Anda pulang lebih awal.</p>` : ''}${D.contoh ? '<label class="medan"><span>Simulasi lokasi (hanya di pratinjau)</span><select name="luar"><option value="">Di dalam radius kantor</option><option value="1">Di luar radius kantor</option></select></label>' : ''}
        <div class="kamera" id="kamera" hidden>${D.contoh ? '<p>Di versi asli, kamera depan tampil di sini.</p>' : '<video playsinline muted aria-label="Kamera depan"></video>'}</div>
        <div id="pilih-foto" hidden>${medan('Foto', '<input type="file" name="foto" accept="image/*" capture="user">', 'Kamera tidak bisa dibuka langsung. Ambil foto lewat tombol ini, atau izinkan kamera di browser.')}</div>
        <div class="info" id="lokasi" aria-live="polite">Membaca lokasi…</div><div id="luar" hidden>${medan('Alasan', '<textarea name="alasan"></textarea>')}</div>`, judul, judul, `data-jenis="${a ? 'pulang' : 'masuk'}"`);
      return bacaLokasi();
    },
    'baca-lokasi': () => bacaLokasi(),
    'absen-rinci': async (d) => {
      const k = D.orang(d.k), a = D.absensi.get(D.kunci(k.id, d.t)), kabarnya = kabarPada(k.id, d.t), dari = (m) => m == null ? '' : `<br><span class="redup kecil">${esc(jarakDari(a, m))}</span>`;
      buka(tgl(d.t, { weekday: 'long', day: 'numeric', month: 'long' }), `${kartuOrang(k)}<dl class="rinci" style="margin:20px 0"><dt>Masuk</dt><dd>${jam(a.masuk)}${dari(a.jarak)}</dd><dt>Pulang</dt><dd>${jam(a.pulang)}${dari(a.jarakPulang)}</dd>${a.telat ? `<dt>Terlambat</dt><dd>${a.telat} menit${!kabarnya && wajibKabar(d.t) ? ', tanpa kabar' : ''}</dd>` : ''}${kabarnya ? `<dt>Kabar terlambat</dt><dd>Tiba sekitar ${jam(kabarnya.tiba)}<br><span class="redup kecil">${esc(kabarnya.alasan)}</span></dd>` : ''}${a.akurasi != null ? `<dt>Akurasi GPS</dt><dd>${id(a.akurasi)} m</dd>` : ''}${a.catatan ? `<dt>Catatan</dt><dd>${esc(a.catatan)}</dd>` : ''}${a.sumber === 'aplikasi' ? '' : `<dt>Sumber</dt><dd>${a.sumber === 'impor' ? 'Impor Excel' : 'Koreksi yang disetujui'}</dd>`}</dl><figure class="foto-absen" id="foto-absen"></figure>`,
        a.tinjau && hr() ? `<button class="tb utama" data-aksi="tinjau" data-k="${k.id}" data-t="${d.t}">Terima absen</button>` : a.sumber === 'impor' && bolehPutus(k.id) && !D.periode.some((p) => p.status === 'dikunci' && p.mulai <= d.t && d.t <= p.selesai) ? `<button class="tb bahaya" data-aksi="hapus-absen" data-k="${k.id}" data-t="${d.t}">Hapus absen ini</button>` : '');
      const w = $('#foto-absen'); if (!a.foto) return;
      if (a.foto === 'diganti') { w.innerHTML = '<figcaption>Fotonya sudah tertimpa foto absen berikutnya. Hanya foto terakhir setiap karyawan yang disimpan.</figcaption>'; return; }
      w.innerHTML = '<figcaption>Memuat foto…</figcaption>';
      const b = await D.foto(k.id).catch(() => null); if (!w.isConnected) return;
      if (!b) { w.innerHTML = '<figcaption>Foto tidak bisa dimuat.</figcaption>'; return; }
      const i = new Image(); i.alt = `Foto absen ${k.nama}`; i.onload = () => URL.revokeObjectURL(i.src); i.src = URL.createObjectURL(b); w.innerHTML = `<figcaption>Foto saat absen ${a.foto}</figcaption>`; w.prepend(i);
    },
    'ajukan-izin': (d) => {
      const t = d.t ?? D.rentang(D.HARI_INI, D.tambah(D.HARI_INI, 7)).find((x) => D.jadwal(x) && !D.absensi.has(D.kunci(D.sayaId, x)) && !izinMenutup(D.sayaId, x) && (x > D.HARI_INI || D.jam < D.jadwal(x).pulang)) ?? D.HARI_INI, q = kabarPada(D.sayaId, t);
      formulir('izin', `${medan('Jenis', `<select name="jenis">${opsi([...Object.entries(D.jenisIzin).filter(([, j]) => j.aktif !== false).map(([v, j]) => [v, j.nama]), ['terlambat', 'Terlambat']], d.jenis)}</select>`)}
        <div class="formulir" id="tgl-telat" hidden>${medan('Tanggal', `<input type="date" name="tanggal" value="${t}" min="${D.HARI_INI}" max="${D.tambah(D.HARI_INI, 7)}">`)}${medan('Perkiraan jam sampai kantor', `<input type="time" name="tiba" value="${q?.tiba ?? ''}">`)}</div>
        <div class="dua" id="tgl-izin">${medan('Mulai', '<input type="date" name="mulai">')}${medan('Selesai', '<input type="date" name="selesai">')}</div><div id="separuh" hidden>${medan('Lama', '<select name="setengah"><option value="">Sehari penuh</option><option value="pagi">Setengah hari, pagi</option><option value="siang">Setengah hari, siang</option></select>')}</div><div class="info" id="hitung" aria-live="polite"></div>${medan('Alasan', `<textarea name="alasan">${d.jenis === 'terlambat' ? esc(q?.alasan) : ''}</textarea>`)}<div id="lampir" hidden>${medan('Surat atau dokumen', '<input type="file" name="lampiran" accept="image/*,application/pdf">', 'Foto, atau PDF paling besar 2 MB. Hanya Anda dan Human Growth yang bisa membukanya.')}</div>`, 'Kirim pengajuan', 'Ajukan izin'); hitungIzin();
    },
    koreksi: (d) => { const t = d.t ?? '', a = D.absensi.get(D.kunci(D.sayaId, t)); formulir('koreksi', `${medan('Tanggal', `<input type="date" name="tanggal" value="${t}" min="${D.periode.filter((p) => p.status !== 'dikunci').at(-1)?.mulai ?? ''}" max="${D.HARI_INI}">`)}<div class="dua">${medan('Jam masuk', `<input type="time" name="masuk" value="${a?.masuk ?? ''}">`)}${medan('Jam pulang', `<input type="time" name="pulang" value="${a?.pulang ?? ''}">`)}</div>${medan('Alasan', '<textarea name="alasan"></textarea>')}`, 'Kirim koreksi', 'Ajukan koreksi absen'); },
    hari: (d) => { const c = sel(saya(), d.t), b = c.teks.split('\n'), bisa = d.t <= D.HARI_INI && per().status !== 'dikunci' && c.kelas !== 'L'; petunjuk.hidden = true; buka(b[0], `<p style="white-space:pre-line">${esc(b.slice(1).join('\n')) || 'Tidak ada catatan.'}</p>`, bisa ? `<button class="tb" data-aksi="koreksi" data-t="${d.t}">Ajukan koreksi</button>` : ''); },
    ekspor: () => {
      const p = per(), kolom = ['No', 'Nama Karyawan', ...kolomRekap().map((c) => c[1]), 'Ket'];
      const isi = saring(D.karyawan.filter((k) => k.masuk <= p.selesai)).map((k, i) => { const r = D.rekap(k, p); return [i + 1, k.nama, ...kolomRekap().map((c) => c[2](r) ?? 'Belum Dapat'), catatanRekap(k, r, p)]; });
unduhCsv(`rekap-${p.nama.toLowerCase().replace(' ', '-')}.csv`, [kolom, ...isi]); kabar('Rekap diunduh, bisa dibuka di Excel.');
    },
  };
  const unduh = (nama, isi) => { const u = URL.createObjectURL(isi), a = document.createElement('a'); a.href = u; a.download = nama; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
  // Titik koma dan BOM agar langsung terbaca rapi di Excel berbahasa Indonesia
  const unduhCsv = (nama, baris) => {
    const satu = (v) => { let t = typeof v === 'number' ? String(v).replace('.', ',') : String(v ?? ''); if (/^[=+\-@]/.test(t) && typeof v !== 'number') t = "'" + t; return /[";\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
    unduh(nama, new Blob(['\ufeff' + baris.map((b) => b.map(satu).join(';')).join('\r\n')], { type: 'text/csv' }));
  };
  // Pratinjau impor: yang bermasalah dulu, lalu perubahan, lalu orang baru
  const nilaiImpor = (kunci, v) => v === null || v === undefined ? 'kosong' : kunci.startsWith('tgl_') ? tgl(v, { day: 'numeric', month: 'short', year: 'numeric' }) : ['ikatan', 'mode_kerja', 'status'].includes(kunci) ? kapital(v) : v;
  const barisImpor = (h, nomor) => {
    const judul = (n) => Berkas.KOLOM.find((c) => c.kunci === n).judul, ubah = Object.fromEntries((h.perubahan ?? []).map((p) => [p.kolom, p])), k = D.karyawan.find((o) => o.nip === (ubah.nip?.lama ?? h.nip));
    const isi = h.hasil === 'gagal' ? `<p>${esc(h.pesan)}</p>` : h.hasil === 'baru' ? `<p>${esc([ubah.jabatan?.baru, ubah.departemen?.baru].filter(Boolean).join(', '))}${ubah.status?.baru === 'nonaktif' ? ', langsung nonaktif' : ''}</p>`
      : `<dl>${h.perubahan.map((p) => `<dt>${judul(p.kolom)}</dt><dd><span class="redup">${esc(nilaiImpor(p.kolom, p.lama))}</span> → ${esc(nilaiImpor(p.kolom, p.baru))}</dd>`).join('')}</dl>${ubah.nip ? '<p class="redup">NIP lama tidak ada di berkas, jadi dicocokkan lewat nama.</p>' : ''}${ubah.email && k?.akun ? '<p class="redup">Email untuk masuk baru berubah setelah kata sandinya direset.</p>' : ''}`;
    const tanda = h.hasil === 'gagal' ? ['tidak', 'Dilewati'] : h.hasil === 'baru' ? ['ya', 'Baru'] : ubah.status ? ubah.status.baru === 'nonaktif' ? ['tidak', 'Dinonaktifkan'] : ['ya', 'Diaktifkan'] : ['', 'Diperbarui'];
    return `<li><div><b>${esc(h.nama || h.nip || 'Tanpa nama')}</b><span class="cap ${tanda[0]}">${tanda[1]}</span></div><small class="redup">Baris ${nomor[h.baris - 1]}${h.nip ? ', NIP ' + esc(h.nip) : ''}</small>${isi}</li>`;
  };
  const daftarImpor = (hasil, nomor) => `<ul class="impor">${['gagal', 'berubah', 'baru'].flatMap((j) => hasil.filter((h) => h.hasil === j)).map((h) => barisImpor(h, nomor)).join('')}</ul>`;
  const hitungImpor = (hasil) => ['berubah', 'baru', 'sama', 'gagal'].map((j) => hasil.filter((h) => h.hasil === j).length);
  const periksaImpor = async (berkas) => {
    const tombol = $('footer .utama', geser), wadah = $('#hasil-impor'); S.impor = null; tombol.disabled = true; tombol.textContent = 'Terapkan'; wadah.innerHTML = ''; $('.galat', geser).textContent = ''; if (!berkas) return;
    wadah.innerHTML = '<p class="redup">Memeriksa berkas…</p>';
    try {
      const b = await Berkas.baca(berkas), hasil = await D.imporKaryawan(b.baris, true), [berubah, baru, tetap, gagal] = hitungImpor(hasil), n = berubah + baru;
      if (!wadah.isConnected) return;
      const ringkas = [berubah && `${berubah} diperbarui`, baru && `${baru} karyawan baru`, tetap && `${tetap} tidak berubah`, gagal && `${gagal} dilewati`].filter(Boolean).join(', ');
      wadah.innerHTML = `<p class="info">${n ? '' : 'Tidak ada yang perlu disimpan. '}${ringkas}.${n ? ' Belum ada yang tersimpan.' : ''}</p>${b.abaikan.length ? `<p class="redup kecil" style="margin-top:12px">Kolom yang tidak dikenal dan diabaikan: ${esc(b.abaikan.join(', '))}.</p>` : ''}${daftarImpor(hasil, b.nomor)}`;
      S.impor = b; tombol.disabled = !n; if (n) tombol.textContent = `Terapkan untuk ${n} orang`;
    } catch (e) { wadah.innerHTML = ''; throw e; }
  };
  // Ratusan baris diringkas: yang gagal per sebabnya, yang diperbaiki satu per satu, yang baru per orang
  const sebutBaris = (l) => l.length > 6 ? `${l.slice(0, 5).join(', ')}, dan ${l.length - 5} lainnya` : l.join(', ');
  const kelompok = (l, kunci) => [...l.reduce((m, h) => m.set(kunci(h), [...(m.get(kunci(h)) ?? []), h]), new Map()).values()];
  const daftarAbsenImpor = (hasil, nomor) => {
    const jenis = (j) => hasil.filter((h) => h.hasil === j), butir = (judul, tanda, sub, isi) => `<li><div><b>${esc(judul)}</b><span class="cap ${tanda[0]}">${tanda[1]}</span></div><small class="redup">${sub}</small>${isi}</li>`;
    return `<ul class="impor">${kelompok(jenis('gagal'), (h) => `${h.nip}|${h.nama}|${h.pesan}`).map((l) => butir(l[0].nama || (l[0].nip ? 'NIP ' + l[0].nip : 'Tanpa nama'), ['tidak', 'Dilewati'], 'Baris ' + sebutBaris(l.map((h) => nomor[h.baris - 1])), `<p>${esc(l[0].pesan)}</p>`)).join('')}${jenis('berubah').map((h) => butir(h.nama, ['', 'Diperbaiki'], tgl(h.tanggal, { day: 'numeric', month: 'long', year: 'numeric' }), `<p><span class="redup">${esc(h.lama.replaceAll(':', '.'))}</span> → ${jam(h.masuk)}${h.pulang ? '–' + jam(h.pulang) : ''}</p>`)).join('')}${kelompok(jenis('baru'), (h) => h.nip).map((l) => { const t = l.map((h) => h.tanggal).sort(), telat = l.filter((h) => h.telat).length; return butir(l[0].nama, ['ya', `${l.length} hari`], rentangTgl(t[0], t.at(-1)), telat ? `<p>${telat} kali terlambat</p>` : ''); }).join('')}</ul>`;
  };
  const periksaAbsen = async (berkas) => {
    const tombol = $('footer .utama', geser), wadah = $('#hasil-impor'); S.impor = null; tombol.disabled = true; tombol.textContent = 'Terapkan'; wadah.innerHTML = ''; $('.galat', geser).textContent = ''; if (!berkas) return;
    wadah.innerHTML = '<p class="redup">Memeriksa berkas…</p>';
    try {
      const b = await Berkas.bacaAbsen(berkas), hasil = await D.imporAbsensi(b.baris, true), [berubah, baru, tetap, gagal] = hitungImpor(hasil), n = berubah + baru;
      if (!wadah.isConnected) return;
      const ringkas = [baru && `${baru} absen baru`, berubah && `${berubah} diperbaiki`, tetap && `${tetap} sudah sama`, gagal && `${gagal} dilewati`].filter(Boolean).join(', ');
      wadah.innerHTML = `<p class="info">${n ? '' : 'Tidak ada yang perlu disimpan. '}${ringkas}.${b.kosong ? ` ${b.kosong} baris tanpa jam tidak dihitung.` : ''}${n ? ' Belum ada yang tersimpan.' : ''}</p>${b.abaikan.length ? `<p class="redup kecil" style="margin-top:12px">Kolom yang tidak dikenal dan diabaikan: ${esc(b.abaikan.join(', '))}.</p>` : ''}${daftarAbsenImpor(hasil, b.nomor)}`;
      S.impor = b; tombol.disabled = !n; if (n) tombol.textContent = `Simpan ${n} absen`;
    } catch (e) { wadah.innerHTML = ''; throw e; }
  };
  // ── Absen: lokasi dan kamera. Dimatikan begitu panel ditutup. ──
  let posisi = null, pantau = null, lensa = null, siapFoto = false;
  const matikan = () => { if (pantau !== null) navigator.geolocation.clearWatch(pantau); lensa?.getTracks().forEach((t) => t.stop()); posisi = pantau = lensa = null; siapFoto = false; };
  geser.addEventListener('close', matikan);
  const jarakM = (a, b) => { const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lng - a.lng) * r / 2) ** 2; return Math.round(12742000 * Math.asin(Math.sqrt(x))); };
  const nyalakanKamera = async () => {
    if (siapFoto) return; siapFoto = true; const kotak = $('#kamera'); if (D.contoh) { kotak.hidden = false; return; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } }, audio: false });
      if (!kotak.isConnected || !geser.open) return s.getTracks().forEach((t) => t.stop());
      lensa = s; kotak.hidden = false; const v = $('video', kotak); v.srcObject = s; await v.play();
    } catch { if (kotak.isConnected) { kotak.hidden = true; $('#pilih-foto').hidden = false; } }
  };
  const nilaiLokasi = () => {
    const f = $('#f'), e = $('#lokasi'); if (!e || !posisi) return;
    const k = saya(), kantor = k.mode === 'kantor', l = titikKantor(k), m = kantor ? D.contoh ? f.luar.value ? 640 : 18 : jarakM(posisi, l) : null, kabur = posisi.akurasi > D.gpsMaks, luar = kantor && (m > l.radius || kabur);
    e.textContent = !kantor ? `Lokasi terbaca, akurasi ${id(posisi.akurasi)} m.` : !luar ? `Anda ${id(m)} m dari ${l.nama}. Jam dicatat oleh server, bukan jam HP.`
      : `${m > l.radius ? `Anda ${id(m)} m dari ${l.nama}, di luar radius ${id(l.radius)} m.` : `Akurasi lokasi ${id(posisi.akurasi)} m, belum cukup untuk memastikan Anda di ${l.nama}.`} Absen tetap bisa dikirim dengan alasan, lalu ditinjau Human Growth.`;
    $('#luar').hidden = !luar; $('footer .utama', geser).disabled = false;
    if (D.fotoWajib || !kantor || luar) return nyalakanKamera();
  };
  const bacaLokasi = () => {
    const e = $('#lokasi'); if (D.contoh) { posisi = { akurasi: 12 }; return nilaiLokasi(); }
    if (pantau !== null) navigator.geolocation.clearWatch(pantau);
    $('footer .utama', geser).disabled = true; e.textContent = 'Membaca lokasi…'; if (D.fotoWajib || saya().mode !== 'kantor') nyalakanKamera();
    pantau = navigator.geolocation.watchPosition((p) => {
      const b = { lat: p.coords.latitude, lng: p.coords.longitude, akurasi: Math.round(p.coords.accuracy), waktu: Date.now() };
      if (!posisi || b.akurasi <= posisi.akurasi || b.waktu - posisi.waktu > 15000) { posisi = b; nilaiLokasi(); }
    }, (x) => { if (posisi || !e.isConnected) return; e.innerHTML = `${x.code === 1 ? 'Izin lokasi ditolak. Izinkan lokasi untuk alamat ini di pengaturan browser, lalu coba lagi.' : 'Lokasi belum terbaca. Pastikan GPS menyala, lalu coba lagi.'} <button class="tautan" data-aksi="baca-lokasi">Coba lagi</button>`; }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 5000 });
  };
  // Dikecilkan di HP: sisi terpanjang 640 piksel, sekitar 40–60 KB
  const ambilFoto = async (berkas) => {
    let sumber = $('#kamera video'), l = sumber?.videoWidth, t = sumber?.videoHeight;
    if (!lensa || !l) { if (!berkas?.size) return null; sumber = await createImageBitmap(berkas).catch(() => { throw new Error('Foto tidak terbaca. Pakai foto JPG atau PNG.'); }); l = sumber.width; t = sumber.height; }
    return kecilkan(sumber, l, t, 640, 180000);
  };
  const kecilkan = async (sumber, l, t, sisi, batas) => {
    const s = Math.min(1, sisi / Math.max(l, t)), c = document.createElement('canvas'); c.width = Math.round(l * s); c.height = Math.round(t * s); c.getContext('2d').drawImage(sumber, 0, 0, c.width, c.height);
    for (const mutu of [.7, .5, .3]) { const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', mutu)); if (b && b.size <= batas) return b; }
    throw new Error('Foto terlalu besar. Coba ambil lagi.');
  };
  // Surat: PDF dikirim apa adanya, foto dikecilkan ke 1.600 piksel agar tetap terbaca tetapi hemat ruang
  const siapkanSurat = async (b, mb = 2) => {
    if (b.type === 'application/pdf') { if (b.size > mb * 1048576) throw new Error(`PDF lebih dari ${mb} MB. Kecilkan dulu, atau kirim fotonya.`); return b; }
    const g = await createImageBitmap(b).catch(() => { throw new Error('Berkas tidak terbaca. Pakai foto JPG atau PNG, atau PDF.'); });
    return kecilkan(g, g.width, g.height, 1600, 900000);
  };
  // Sama dengan kabari_telat di database; database tetap yang memutuskan
  const cekKabar = (v) => {
    if (!v.tanggal) return { salah: '' }; const j = D.jadwal(v.tanggal);
    if (v.tanggal < D.HARI_INI || v.tanggal > D.tambah(D.HARI_INI, 7)) return { salah: 'Kabar terlambat hanya untuk hari ini sampai 7 hari ke depan.' };
    if (!j) return { salah: 'Tanggal yang dipilih bukan hari kerja Anda.' };
    if (D.absensi.has(D.kunci(D.sayaId, v.tanggal))) return { salah: 'Anda sudah absen masuk di tanggal itu.' };
    if (izinMenutup(D.sayaId, v.tanggal)) return { salah: 'Anda sudah mengajukan izin di tanggal itu.' };
    if (!v.tiba) return { salah: '', j };
    if (v.tiba <= j.masuk || v.tiba >= j.pulang) return { j, salah: `Perkiraan jam sampai harus di antara jam masuk dan jam pulang (${jam(j.masuk)}–${jam(j.pulang)}).` };
    return v.tanggal === D.HARI_INI && v.tiba < D.jam ? { j, salah: 'Perkiraan jam sampai sudah lewat.' } : { j };
  };
  const hitungIzin = () => {
    const f = $('#f'), v = Object.fromEntries(new FormData(f)), telat = v.jenis === 'terlambat'; $('#tgl-izin').hidden = telat; $('#tgl-telat').hidden = !telat; $('footer .utama', geser).textContent = telat ? 'Kirim kabar' : 'Kirim pengajuan';
    if (telat) {
      const c = cekKabar(v), lama = kabarPada(D.sayaId, v.tanggal); $('#separuh').hidden = $('#lampir').hidden = true; $('#hitung').hidden = false; $('.galat', f).textContent = c.salah ?? '';
      $('#hitung').textContent = `${lama ? `Mengganti kabar sebelumnya, tiba ${jam(lama.tiba)}. ` : ''}${c.j ? `Jam masuk ${jam(c.j.masuk)}. ` : ''}Langsung diterima Human Growth tanpa menunggu persetujuan. Keterlambatan tetap dihitung dari jam absen.`; return;
    }
    const j = D.jenisIzin[v.jenis]; $('#separuh').hidden = !(v.mulai && v.mulai === v.selesai); $('#lampir').hidden = !j.lampiran;
    const c = D.cekIzin(D.sayaId, v); $('.galat', f).textContent = c.salah ?? '';
    $('#hitung').hidden = !(c.hari && c.salah === undefined); $('#hitung').textContent = c.hari && c.salah === undefined ? `${id(c.hari)} hari kerja${c.hari !== .5 && c.kalender !== c.hari ? ` dari ${c.kalender} hari kalender` : ''}.${c.sisa != null ? ` Sisa cuti ${v.mulai.slice(0, 4)} menjadi ${id(c.sisa)} hari.` : !D.fitur('gaji') ? ' Tidak memotong saldo cuti.' : j.gaji ? ' Memotong gaji.' : ' Tidak memotong cuti maupun gaji.'}` : '';
  };

  // Sama dengan ajukan_lembur di database; database tetap yang memutuskan
  const cekLembur = (v) => {
    if (!v.tanggal || !v.mulai || !v.selesai) return { salah: '' };
    if (v.selesai <= v.mulai) return { salah: 'Jam selesai harus setelah jam mulai. Lembur yang melewati tengah malam diajukan dua kali, satu untuk setiap tanggal.' };
    const j = D.jadwal(v.tanggal); if (j && v.selesai > j.masuk && v.mulai < j.pulang) return { salah: `Jam lembur tidak boleh di dalam jam kerja (${jam(j.masuk)}–${jam(j.pulang)}).` };
    if (D.lembur.some((l) => l.k === D.sayaId && l.tanggal === v.tanggal && ['menunggu', 'disetujui'].includes(l.status) && l.mulai < v.selesai && v.mulai < l.selesai)) return { salah: 'Lembur di jam tersebut sudah diajukan.' };
    return { menit: D.menit(v.selesai) - D.menit(v.mulai), libur: !j };
  };
  const hitungLembur = () => {
    const f = $('#f'), c = cekLembur(Object.fromEntries(new FormData(f))); $('.galat', f).textContent = c.salah ?? '';
    $('#hitung').hidden = !c.menit; $('#hitung').textContent = c.menit ? `${id(c.menit / 60)} jam lembur${c.libur ? ' di hari libur' : ''}.` : '';
  };
  const alasanCukup = (t) => { if ((t ?? '').trim().length < 5) throw new Error('Tulis alasan, minimal 5 huruf.'); return t.trim(); };

  const F = {
    masuk: async (v) => { await D.masuk(v.email, v.sandi); S.per = kini()?.id; S.rute = rutePertama(); history.replaceState(null, '', '#/' + S.rute); gambar(); },
    sandi: async (v) => { if (v.baru.length < 8) throw new Error('Kata sandi minimal 8 karakter.'); if (v.baru !== v.ulang) throw new Error('Kedua kata sandi belum sama.'); await D.gantiSandi(v.baru); return 'Kata sandi diganti.'; },
    'ketik-sandi': async (v, d) => { if (v.sandi.length < 8) throw new Error('Kata sandi minimal 8 karakter.'); const k = D.orang(d.k); await D.buatAkun(k.id, v.sandi); return `Kata sandi ${k.nama} disimpan.`; },
    profil: async (v) => { await D.simpanProfil(v); return 'Kontak disimpan.'; },
    tolak: async (v, d) => { await D.putuskan(d.id, false, v.catatan); return 'Pengajuan ditolak. Alasannya dikirim ke karyawan.'; },
    absen: async (v, d) => {
      const luar = !$('#luar').hidden, alasan = (v.alasan ?? '').trim(); if (!posisi) throw new Error('Lokasi belum terbaca.');
      if (luar && alasan.length < 5) throw new Error('Tulis alasannya, minimal 5 huruf.');
      const foto = D.contoh ? null : await ambilFoto(v.foto); if (!foto && !D.contoh && (D.fotoWajib || luar || saya().mode !== 'kantor')) throw new Error('Foto wajib. Izinkan kamera, atau ambil foto lewat tombol di atas.');
      try { await D.absen({ jenis: d.jenis, ...posisi, luar, foto, alasan: luar ? alasan : '' }); }
      catch (x) { if (/alasan/.test(x.message)) $('#luar').hidden = false; throw x; }
      return `Absen ${d.jenis} tercatat ${jam(D.absensi.get(D.kunci(D.sayaId, D.HARI_INI))?.[d.jenis])}.`;
    },
    izin: async (v) => {
      if (v.jenis === 'terlambat') { const c = cekKabar(v); if (c.salah !== undefined) throw new Error(c.salah || 'Isi tanggal dan perkiraan jam sampai.'); await D.kabariTelat({ tanggal: v.tanggal, tiba: v.tiba, alasan: alasanCukup(v.alasan) }); return 'Kabar terkirim ke Human Growth.'; }
      const j = D.jenisIzin[v.jenis], setengah = v.mulai === v.selesai ? v.setengah || null : null, c = D.cekIzin(D.sayaId, { ...v, setengah });
      if (c.salah !== undefined) throw new Error(c.salah || 'Isi tanggal mulai dan selesai.'); const alasan = alasanCukup(v.alasan);
      if (j.lampiran && !v.lampiran?.size) throw new Error(`${j.nama} wajib melampirkan surat.`);
      await D.ajukanIzin({ jenis: v.jenis, mulai: v.mulai, selesai: v.selesai, setengah, alasan, surat: j.lampiran && !D.contoh ? await siapkanSurat(v.lampiran) : null }); return 'Pengajuan terkirim ke Human Growth.';
    },
    lembur: async (v) => { const c = cekLembur(v); if (!c.menit) throw new Error(c.salah || 'Isi tanggal dan jamnya.'); await D.ajukanLembur({ ...v, alasan: alasanCukup(v.alasan) }); return 'Pengajuan lembur terkirim ke Human Growth.'; },
    'sesuaikan-cuti': async (v, d) => {
      const k = D.orang(d.k), n = +v.jumlah * +v.arah, th = +v.tahun; if (!(+v.jumlah > 0 && +v.jumlah <= 60) || (+v.jumlah * 2) % 1) throw new Error('Isi jumlah hari, kelipatan setengah, paling banyak 60.');
      if (D.saldo(k.id, th) + n < 0) throw new Error(`Sisa cuti ${th} hanya ${id(D.saldo(k.id, th))} hari.`); if (v.ket.trim().length < 5) throw new Error('Tulis keterangan, minimal 5 huruf.');
      await D.sesuaikanCuti(k.id, th, n, v.ket.trim()); return `Sisa cuti ${th} ${k.nama} sekarang ${id(D.saldo(k.id, th))} hari.`;
    },
    koreksi: async (v) => {
      if (!v.tanggal || v.tanggal > D.HARI_INI) throw new Error('Koreksi hanya untuk hari ini atau sebelumnya.'); if (!v.masuk) throw new Error('Isi jam masuk.');
      if (v.pulang && v.pulang <= v.masuk) throw new Error('Jam pulang harus setelah jam masuk.'); if (v.alasan.trim().length < 5) throw new Error('Tulis alasan, minimal 5 huruf.');
      await D.ajukanKoreksi({ ...v, alasan: v.alasan.trim() }); return 'Koreksi terkirim ke Human Growth.';
    },
    karyawan: async (v, d) => { await D.simpanKaryawan(d.k ? D.orang(d.k).id : null, v); return `${v.nama.trim()} disimpan.`; },
    impor: async () => {
      if (!S.impor) throw new Error('Pilih berkasnya dulu.');
      const { baris, nomor } = S.impor, hasil = await D.imporKaryawan(baris, false), [berubah, baru, , gagal] = hitungImpor(hasil); S.impor = null; gambar();
      const pesan = [berubah && `${berubah} karyawan diperbarui`, baru && `${baru} ditambahkan`].filter(Boolean).join(', ') || 'Tidak ada yang berubah';
      if (!gagal) return pesan + '.';
      buka('Hasil impor', `<p>${pesan}. ${gagal} baris berikut dilewati. Perbaiki di Excel, lalu impor lagi berkas yang sama; yang sudah masuk tidak akan dobel.</p>${daftarImpor(hasil.filter((h) => h.hasil === 'gagal'), nomor)}`); return null;
    },
    nonaktif: async (v, d) => { if (v.alasan.trim().length < 5) throw new Error('Tulis alasan, minimal 5 huruf.'); await D.nonaktifkan(D.orang(d.k).id, v.alasan); return 'Karyawan dinonaktifkan. Riwayatnya tetap tersimpan.'; },
    'impor-absen': async () => {
      if (!S.impor) throw new Error('Pilih berkasnya dulu.');
      const { baris, nomor } = S.impor, hasil = await D.imporAbsensi(baris, false), [berubah, baru, , gagal] = hitungImpor(hasil); S.impor = null; gambar();
      const pesan = [baru && `${baru} absen ditambahkan`, berubah && `${berubah} diperbaiki`].filter(Boolean).join(', ') || 'Tidak ada yang berubah';
      if (!gagal) return pesan + '.';
      buka('Hasil impor', `<p>${pesan}. Baris berikut dilewati. Perbaiki di Excel, lalu impor lagi berkas yang sama; yang sudah masuk tidak akan dobel.</p>${daftarAbsenImpor(hasil.filter((h) => h.hasil === 'gagal'), nomor)}`); return null;
    },
    pengumuman: async (v, d, f) => {
      if (v.judul.trim().length < 3 || v.isi.trim().length < 3) throw new Error('Judul dan isi wajib diisi.'); if (v.sampai && v.sampai < D.HARI_INI) throw new Error('Tanggal akhir tayang sudah lewat.');
      const lama = D.pengumuman.find((x) => sama(x.id, d.id)), berkas = v.lampiran?.size && !D.contoh ? await siapkanSurat(v.lampiran, 1) : null;
      const t = isiTujuan(f); if (t.tujuan !== 'semua' && !t[t.tujuan].length) throw new Error(`Pilih minimal satu ${t.tujuan}.`);
      await D.simpanPengumuman(lama?.id ?? null, { ...t, judul: v.judul.trim(), isi: v.isi.trim(), sampai: v.sampai, berkas, lepas: !!v.lepas }); return !lama ? 'Pengumuman diterbitkan.' : lama.tayang ? 'Perubahan disimpan.' : 'Pengumuman tayang lagi.';
    },
    dokumen: async (v, d) => {
      if (v.judul.trim().length < 3) throw new Error('Tulis judulnya, minimal 3 huruf.'); let u = v.tautan.trim(); if (u && !/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u;
      if (!/^https?:\/\/[^\s/]+\.[^\s]+$/i.test(u)) throw new Error('Tautannya belum benar. Salin dari tombol Bagikan di Google Drive.'); if (!v.kategori) throw new Error('Pilih kategorinya. Bila belum ada, tambahkan dulu lewat tombol Kategori.');
      const x = D.dokumen.find((y) => sama(y.id, d.id)), kembar = D.dokumen.find((y) => y.tautan === u && y !== x); if (kembar) throw new Error(`Tautan ini sudah ada di arsip: ${kembar.judul}.`);
      await D.simpanDokumen(x?.id ?? null, { judul: v.judul.trim(), tautan: u, kategori: D.kategori.find((g) => sama(g.id, v.kategori)).id, ket: v.ket.trim(), khususHr: !!v.khusus }); return 'Dokumen disimpan.';
    },
    kategori: async (v, d) => {
      const nama = v.nama.trim(); if (nama.length < 2) throw new Error('Tulis nama kategorinya, minimal 2 huruf.'); if (D.kategori.some((g) => g.nama.toLowerCase() === nama.toLowerCase() && !sama(g.id, d.id))) throw new Error(`Kategori ${nama} sudah ada.`);
      await D.simpanKategori(D.kategori.find((g) => sama(g.id, d.id))?.id ?? null, nama); gambar(); A.kategori(); kabar('Kategori disimpan.');
    },
    saran: async (v) => { const isi = v.isi.trim(); if (isi.length < 10) throw new Error('Tulis minimal 10 huruf.'); await D.kirimSaran({ jenis: v.jenis, isi, superSaja: !!v.super }); S.draf = {}; return 'Terkirim tanpa nama. Terima kasih.'; },
    'saran-tangani': async (v, d) => { await D.tanganiSaran(D.saran.find((r) => sama(r.id, d.id)).id, !!v.selesai, v.catatan.trim()); return v.selesai ? 'Ditandai selesai.' : 'Catatan disimpan.'; },
    aset: async (v, d) => { if (!v.nama.trim() || !v.kode.trim()) throw new Error('Nama dan kode aset wajib diisi.'); await D.simpanAset(D.aset.find((x) => sama(x.id, d.id))?.id ?? null, v); return `${v.nama.trim()} disimpan.`; },
    'aset-serah': async (v, d) => { if (!v.k) throw new Error('Pilih karyawannya dulu.'); if (!v.mulai || v.mulai > D.HARI_INI) throw new Error('Isi tanggal serah terima, paling lambat hari ini.'); const k = D.orang(v.k); await D.serahkanAset(D.aset.find((x) => sama(x.id, d.id)).id, { ...v, k: k.id }); return `Diserahkan ke ${k.nama}.`; },
    'aset-kembali': async (v, d) => { if (!v.selesai) throw new Error('Isi tanggal kembalinya.'); await D.kembalikanAset(D.aset.find((x) => sama(x.id, d.id)).id, v); return 'Pengembalian dicatat.'; },
    libur: async (v) => { if (!v.tanggal || !v.nama.trim()) throw new Error('Tanggal dan nama wajib diisi.'); await D.tambahLibur({ tanggal: v.tanggal, nama: v.nama.trim() }); return 'Hari libur ditambahkan.'; },
    departemen: async (v, d) => { if (!v.nama.trim()) throw new Error('Nama departemen wajib diisi.'); await D.simpanDepartemen(d.id, v.nama.trim()); return 'Departemen disimpan.'; },
    jabatan: async (v, d) => { if (!v.nama.trim()) throw new Error('Nama jabatan wajib diisi.'); await D.simpanJabatan(d.id, v.nama.trim()); return 'Jabatan disimpan.'; },
    lokasi: async (v, d) => {
      const angka = (x) => x.trim() === '' ? NaN : +x.replace(',', '.'), lat = angka(v.lat), lng = angka(v.lng), radius = +v.radius; if (!v.nama.trim()) throw new Error('Nama lokasi wajib diisi.');
      if (!(Math.abs(lat) <= 90) || !(Math.abs(lng) <= 180)) throw new Error('Titik lokasi belum benar. Tekan "Pakai posisi saya sekarang" saat berada di kantor.'); if (!(radius >= 20 && radius <= 5000)) throw new Error('Radius harus 20 sampai 5.000 meter.');
      await D.simpanLokasi(d.id, { nama: v.nama.trim(), lat, lng, radius }); return 'Lokasi disimpan.';
    },
    jadwal: async (v, d, f) => {
      const hari = new FormData(f).getAll('hari').map(Number); if (!hari.length) throw new Error('Pilih minimal satu hari kerja.'); if (!v.mulai) throw new Error('Isi tanggal mulai berlaku.'); if (!(v.masuk && v.pulang > v.masuk)) throw new Error('Jam pulang harus setelah jam masuk.');
      if (D.versiJadwal.some((x) => x.mulai === v.mulai)) throw new Error('Sudah ada jam kerja yang mulai berlaku di tanggal itu. Pilih tanggal lain.');
      await D.simpanJadwal({ mulai: v.mulai, hari, masuk: v.masuk, pulang: v.pulang, toleransi: +v.toleransi }); return 'Jam kerja disimpan.';
    },
    aturan: async (v) => { const ubah = Object.fromEntries(aturanDipakai().filter((a) => v[a.kunci] !== String(a.nilai)).map((a) => [a.kunci, a.jenis === 'tanggal' ? v[a.kunci] : +v[a.kunci]])); if (!Object.keys(ubah).length) return 'Tidak ada yang berubah.'; await D.simpanAturan(ubah); return 'Aturan disimpan.'; },
  };

  // ── Peristiwa ──
  let sibuk = false;
  const jalankan = async (tombol, kerja, salah) => {
    if (sibuk) return; sibuk = true; const lambat = setTimeout(() => { if (tombol) { tombol.disabled = true; tombol.setAttribute('aria-busy', 'true'); } }, 150);
    try { await kerja(); } catch (x) { salah(x.message); } finally { sibuk = false; clearTimeout(lambat); if (tombol) { tombol.disabled = false; tombol.removeAttribute('aria-busy'); } }
  };
  document.addEventListener('click', (e) => {
    if (e.target === geser) return tutup();
    if (geser.contains(e.target) && e.target.closest('a[href^="#/"]')) tutup();
    const s = e.target.closest('[data-set]'); if (s) { S[s.dataset.set] = s.dataset.nilai; return gambar(); }
    const a = e.target.closest('[data-aksi]'); if (!a || a.disabled) return;
    if (a.tagName === 'BUTTON' && a.closest('form')) e.preventDefault();
    if (a.dataset.aksi === 'tutup') return tutup();
    jalankan(a.tagName === 'BUTTON' ? a : null, () => A[a.dataset.aksi](a.dataset, a), kabar);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches?.('tr[data-aksi]')) e.target.click(); });
  document.addEventListener('submit', (e) => {
    e.preventDefault(); const f = e.target, g = $('.galat', f); if (g) g.textContent = '';
    jalankan(e.submitter, async () => { const p = await F[f.dataset.form](Object.fromEntries(new FormData(f)), f.dataset, f); if (p) { if (geser.open) tutup(); gambar(); kabar(p); } }, (t) => { if (g) { g.textContent = t; g.scrollIntoView({ block: 'nearest' }); } else kabar(t); });
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.ubah === 'per') jalankan(null, async () => { await D.lihatPeriode?.(t.value); S.per = t.value; gambar(); }, kabar);
    else if (t.dataset.ubah) { S[t.dataset.ubah] = t.value; gambar(); }
    else if (t.dataset.peran) jalankan(t, async () => { await D.ubahPeran(D.orang(t.dataset.peran).id, t.value); gambar(); kabar('Peran diubah.'); }, (p) => { $('.galat', t.closest('.bagian')).textContent = p; t.value = D.orang(t.dataset.peran).peran; });
    else if (t.name === 'berkas') jalankan(null, () => (t.form.dataset.form === 'impor-absen' ? periksaAbsen : periksaImpor)(t.files[0]), (p) => { $('.galat', t.form).textContent = p; });
    else if (t.name === 'luar') nilaiLokasi(); else if (t.form?.dataset.form === 'izin') hitungIzin(); else if (t.form?.dataset.form === 'lembur') hitungLembur(); else if (t.form?.dataset.form === 'pengumuman') hitungTujuan();
  });
  document.addEventListener('input', (e) => {
    const t = e.target; if (t.form?.dataset.form === 'saran') S.draf = Object.fromEntries(new FormData(t.form)); // tulisan panjang tidak hilang saat halaman digambar ulang
    if ('saringCentang' in t.dataset) for (const l of t.parentElement.querySelectorAll('label')) l.hidden = !l.textContent.toLowerCase().includes(t.value.trim().toLowerCase());
  });
  document.addEventListener('input', (e) => { if (!('cari' in e.target.dataset)) return; S.cari = e.target.value; const p = e.target.selectionStart; gambar(); const c = $('[data-cari]'); c.focus(); c.setSelectionRange(p, p); });
  const bacaAlamat = () => { const [r, status] = location.hash.slice(2).split('/'); S.rute = r; if (status) { if (status === 'terlambat') { S.tab = status; S.per = kini()?.id; } else { S.status = status; S.tab = 'pengajuan'; } history.replaceState(null, '', '#/' + r); } }; // cuti/dibatalkan = halaman cuti dengan saringan itu
  addEventListener('hashchange', () => { bacaAlamat(); S.cari = ''; S.dep = ''; S.kategori = ''; petunjuk.hidden = true; if (geser.open) tutup(); gambar(); scrollTo(0, 0); });
  // Jam berjalan di halaman absen, dan data disegarkan saat aplikasi dibuka kembali
  const segarkan = async () => { if (document.hidden || !D.perluSegar || !D.sayaId || geser.open || sibuk || !['saya', 'riwayat', 'izin', 'ringkasan', 'kehadiran', 'cuti', 'lembur', 'pengumuman', 'dokumen', 'saran-masuk'].includes(S.rute) || !D.perluSegar()) return; try { await D.segar(); if (!geser.open) gambar(); } catch { /* sedang luring: tetap tampilkan yang ada */ } };
  document.addEventListener('visibilitychange', segarkan);
  setInterval(() => { const e = $('.absen .jam'); if (e) e.textContent = jam(D.jam); segarkan(); }, 15000);
  if (D.contoh) {
    $('.pratinjau').hidden = false; document.body.classList.add('contoh'); $('#p-peran').value = D.sayaId; $('#p-jam').value = D.jam;
    $('#p-peran').addEventListener('change', (e) => { D.sayaId = +e.target.value; S.cari = ''; S.dep = ''; if (geser.open) tutup(); S.rute = rutePertama(); history.replaceState(null, '', '#/' + S.rute); gambar(); });
    $('#p-jam').addEventListener('change', (e) => { D.jam = e.target.value; gambar(); });
  }
  D.saatKeluar = () => { if (geser.open) tutup(); S.rute = 'masuk'; history.replaceState(null, '', '#/masuk'); gambar(); };
  const mulai = async () => {
    try { await D.mulai(); } catch (x) { if (/terhubung\. Periksa/.test(x.message)) return gerbang(`<div style="text-align:center"><p style="margin-bottom:16px">${esc(x.message)}</p><button class="tb" data-aksi="muat-ulang">Coba lagi</button></div>`); S.rute = 'masuk'; gambar(); $('.galat').textContent = x.message; return; }
    S.per = kini()?.id; if (D.sayaId) bacaAlamat(); else S.rute = 'masuk'; if (S.rute === 'masuk' && D.sayaId && !D.contoh) S.rute = ''; gambar();
  };
  A['muat-ulang'] = () => location.reload();
  mulai();
})();
