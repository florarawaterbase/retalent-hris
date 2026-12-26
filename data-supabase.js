// Sumber data asli: Supabase. Isinya sebanding dengan data-contoh.js, jadi halaman yang sama bisa memakai keduanya.
// Data dimuat ke memori saat masuk (26 karyawan itu kecil) dan dimuat ulang setelah setiap perubahan.
(() => {
  'use strict';
  const { alamat, kunciPublik } = window.KONFIGURASI;
  const sb = window.supabase.createClient(alamat, kunciPublik);
  const FITUR = new Set(['karyawan', 'log', 'pengaturan', 'profil', 'rekan', 'akun', 'ringkasan', 'kehadiran', 'saya', 'riwayat', 'notifikasi', 'izin', 'cuti', 'lembur', 'pengumuman', 'aset', 'dokumen', 'saran', 'saran-masuk']); // gaji dan slip belum dipakai

  const PESAN = [
    [/Invalid login credentials/i, 'Email atau kata sandi salah.'], [/Failed to fetch|NetworkError|Load failed/i, 'Tidak bisa terhubung. Periksa koneksi internet Anda.'],
    [/rate limit|too many/i, 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.'], [/JWT|session/i, 'Sesi Anda sudah habis. Masuk lagi.'],
    [/different from the old/i, 'Kata sandi baru harus berbeda dari yang lama.'], [/Password should/i, 'Kata sandi terlalu lemah. Pakai minimal 8 karakter.'],
    [/row-level security|permission denied/i, 'Anda tidak punya izin untuk tindakan ini.'], [/duplicate key/i, 'Data ini sudah ada.'], [/foreign key/i, 'Masih dipakai data lain, jadi belum bisa dihapus.'],
  ];
  const periksa = ({ data, error }) => { if (error) { console.error(error); throw new Error(PESAN.find(([p]) => p.test(error.message))?.[1] ?? error.message); } return data; };
  const rpc = async (n, a) => periksa(await sb.rpc(n, a));

  const waktuWib = (t = new Date()) => new Date(t).toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 16); // 2026-12-26 08:12
  const mutasiTahun = (k, th) => D.mutasi.filter((m) => m.k === k && m.tahun === +th);
  const izinPada = (k, t) => D.izin.find((p) => p.k === k && p.status === 'disetujui' && p.mulai <= t && t <= p.selesai);
  const D = {
    contoh: false, fitur: (n) => FITUR.has(n), sayaId: null, karyawan: [], lokasi: [], departemen: [], jabatan: [], libur: [], aturan: [], versiJadwal: [], log: [], notifikasi: [], periode: [], jenisIzin: {}, aset: [], pengumuman: [], dokumen: [], kategori: [], saran: [], absensi: new Map(), koreksi: [], lembur: [], telat: [], izin: [], mutasi: [], fotoWajib: true, gpsMaks: 150, masaKerja: 12,
    get HARI_INI() { return waktuWib().slice(0, 10); }, get jam() { return waktuWib().slice(11); },
    ...window.Waktu, kunci: (k, t) => k + '|' + t, jadwal: (t) => window.Waktu.jadwal(t, D.versiJadwal, D.libur), hariKerja: (a, b) => D.rentang(a, b).filter(D.jadwal).length, cekTelat: () => izinPada(D.sayaId, D.HARI_INI)?.setengah === 'pagi' ? 0 : window.Waktu.terlambat(D.jam, D.jadwal(D.HARI_INI)), cekIzin: (k, f) => window.Waktu.cekIzin(D, k, f),
    saldo: (k, th = D.HARI_INI.slice(0, 4)) => mutasiTahun(k, th).reduce((s, m) => s + m.jumlah, 0), dapatCuti: (k, th = D.HARI_INI.slice(0, 4)) => mutasiTahun(k, th).length > 0,
    tunggu: () => [...D.izin, ...D.koreksi, ...D.lembur].filter((c) => c.status === 'menunggu').sort((a, b) => a.dibuat < b.dibuat ? -1 : 1), tinjau: () => [...D.absensi.values()].filter((a) => a.tinjau), orang: (id) => D.karyawan.find((k) => k.id === id),
  };

  const ATURAN = {
    cuti_jatah_hari: ['Jatah cuti tahunan', 'hari'], cuti_masa_kerja_bulan: ['Masa kerja sebelum dapat jatah cuti', 'bulan', true], lembur_tarif_per_jam: ['Tarif lembur per jam (0 = rumus 1/173 upah)', 'rupiah', true],
    gps_akurasi_maks_m: ['Batas akurasi GPS sebelum perlu alasan', 'meter'], foto_absen_wajib: ['Foto wajib di setiap absen', '', false, 'pilihan'], absen_mulai: ['Absen mulai dipakai', '', false, 'tanggal'],
  };
  const TABEL = { karyawan: 'Data', departemen: 'Departemen', jabatan: 'Jabatan', lokasi: 'Lokasi', pengaturan: 'Aturan', hari_libur: 'Hari libur', jadwal_hari: 'Jam kerja', karyawan_jadwal: 'Jadwal', periode: 'Periode', absensi: 'Absen', koreksi_absensi: 'Koreksi absen', pengajuan_izin: 'Izin', lembur: 'Lembur', kabar_telat: 'Kabar terlambat', cuti_mutasi: 'Saldo cuti', pengumuman: 'Pengumuman', aset: 'Aset', aset_pinjam: 'Aset', dokumen: 'Dokumen', dokumen_kategori: 'Kategori dokumen', komponen_gaji: 'Komponen gaji', karyawan_komponen: 'Komponen gaji' };
  const KOLOM = { nama: 'nama', nip: 'NIP', email: 'email', hp: 'HP', alamat: 'alamat', pendidikan: 'pendidikan', peran: 'peran', aktif: 'aktif', ikatan: 'status kerja', mode_kerja: 'tempat kerja', tgl_masuk: 'tanggal bergabung', tgl_akhir_kontrak: 'akhir kontrak', tgl_keluar: 'tanggal keluar', alasan_keluar: 'alasan keluar', radius_m: 'radius', lat: 'garis lintang', lng: 'garis bujur', nilai: 'nilai', tanggal: 'tanggal', berlaku_mulai: 'berlaku mulai', jam_masuk: 'jam masuk', jam_pulang: 'jam pulang', toleransi_menit: 'toleransi', departemen_id: 'departemen', jabatan_id: 'jabatan', posisi_id: 'pekerjaan', lokasi_id: 'lokasi', atasan_id: 'atasan', kode: 'kode', nomor_seri: 'nomor seri', kondisi: 'kondisi', catatan: 'catatan', judul: 'judul', tautan: 'tautan', keterangan: 'keterangan', kategori_id: 'kategori', khusus_hr: 'khusus Human Growth' };

  const STATUS = { menunggu_hr: 'menunggu', menunggu_atasan: 'menunggu atasan' };
  // Baris log → "Data Raka Setiawan", nilai lama, nilai baru
  const bacaLog = (l, nama) => {
    const isi = l.baru ?? l.lama ?? {}, siapa = ['karyawan', 'karyawan_jadwal', 'absensi', 'koreksi_absensi', 'pengajuan_izin', 'lembur', 'kabar_telat', 'cuti_mutasi'].includes(l.tabel) ? nama.get(isi.karyawan_id ?? l.baris) ?? isi.nama
      : l.tabel === 'pengumuman' ? isi.judul ?? D.pengumuman.find((p) => p.id === l.baris)?.judul : l.tabel === 'dokumen' ? isi.judul ?? D.dokumen.find((x) => x.id === l.baris)?.judul : l.tabel.startsWith('aset') ? namaAset(isi.aset_id ?? l.baris) ?? isi.nama : isi.nama ?? (l.tabel === 'pengaturan' ? ATURAN[l.baris]?.[0] : null);
    const nilai = (k, v) => v === null || v === undefined ? 'kosong' : typeof v === 'boolean' ? (v ? 'ya' : 'tidak') : k.endsWith('_id') ? D.kamus[k]?.get(v) ?? '' : String(v);
    let lama = null, baru;
    if (l.tabel === 'absensi' && isi.perlu_tinjau === false && l.lama?.perlu_tinjau && !l.lama.sumber) { lama = 'perlu ditinjau'; baru = 'diterima'; }
    else if (l.tabel === 'absensi' && l.baris === 'impor') return { waktu: waktuWib(l.waktu), oleh: l.oleh, teks: 'Impor absensi', lama, baru: `${isi.jumlah} absen, ${isi.mulai === isi.selesai ? hari(isi.mulai) : `${hari(isi.mulai)} sampai ${hari(isi.selesai)}`}` };
    else if (l.tabel === 'absensi') baru = `${hari(isi.tanggal)}: ${l.aksi === 'DELETE' ? 'dihapus' : isi.sumber === 'impor' ? 'diperbaiki lewat impor' : 'dikoreksi'}`;
    else if (l.tabel === 'pengumuman') baru = l.aksi === 'INSERT' ? 'diterbitkan' : Object.keys(isi).join() === 'tayang_sampai' && isi.tayang_sampai && new Date(isi.tayang_sampai) <= new Date(l.waktu) ? 'ditarik' : 'diubah';
    else if (l.tabel === 'aset_pinjam') baru = `${l.aksi === 'INSERT' ? 'diserahkan ke' : 'dikembalikan'} ${nama.get(isi.karyawan_id) ?? ''}`.trim();
    else if (['koreksi_absensi', 'pengajuan_izin', 'lembur'].includes(l.tabel)) {
      lama = STATUS[l.lama?.status] ?? l.lama?.status ?? null; baru = l.aksi === 'INSERT' ? 'diajukan' : STATUS[isi.status] ?? isi.status;
      if (l.tabel === 'pengajuan_izin') return { waktu: waktuWib(l.waktu), oleh: l.oleh, teks: `${D.jenisIzin[isi.jenis]?.nama ?? 'Izin'} ${siapa ?? ''}`.trim(), lama, baru };
    }
    else if (l.tabel === 'kabar_telat') baru = `${hari(isi.tanggal)}: ${isi.batal ? 'dibatalkan' : isi.tiba ? 'tiba sekitar ' + isi.tiba.slice(0, 5).replace(':', '.') : 'alasannya diubah'}`;
    else if (l.tabel === 'cuti_mutasi') baru = `${isi.jumlah > 0 ? '+' : '−'}${Math.abs(isi.jumlah).toLocaleString('id-ID')} hari (${isi.tahun}): ${isi.keterangan}`;
    else if (l.aksi === 'INSERT') baru = 'ditambahkan';
    else if (l.aksi === 'DELETE') baru = 'dihapus';
    else if ('auth_id' in isi) baru = isi.auth_id ? 'akun login dibuat' : 'akun login dilepas';
    else if (isi.ganti_sandi === true) baru = 'sandi direset';
    else if (isi.ganti_sandi === false) baru = 'sandi diganti sendiri';
    else {
      const k = Object.keys(isi).filter((x) => KOLOM[x]);
      const gabung = (o) => k.map((x) => (k.length > 1 ? KOLOM[x] + ' ' : '') + nilai(x, o[x])).join(', ');
      lama = gabung(l.lama ?? {}); baru = gabung(l.baru ?? {});
      if (k.length === 1) return { waktu: waktuWib(l.waktu), oleh: l.oleh, teks: `${kapital(KOLOM[k[0]])} ${siapa ?? ''}`.trim(), lama, baru };
    }
    return { waktu: waktuWib(l.waktu), oleh: l.oleh, teks: `${TABEL[l.tabel] ?? l.tabel} ${siapa ?? ''}`.trim(), lama, baru };
  };
  const namaAset = (id) => { const a = D.aset.find((x) => x.id === id); return a && `${a.nama} (${a.kode})`; };
  const hari = (t) => new Date(t + 'T12:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  const kapital = (s) => s[0].toUpperCase() + s.slice(1);

  // ── Absen: dimuat per periode, lalu ditukar sekaligus agar layar tidak pernah kosong di tengah jalan ──
  let lembar = new Map(), rekapan = new Map(), dilihat = null, dimuat = 0;
  const sekarang = () => D.periode.find((p) => p.mulai <= D.HARI_INI && D.HARI_INI <= p.selesai);
  const muatAbsen = async () => {
    const kemarin = D.tambah(D.HARI_INI, -1), perlu = D.periode.filter((p) => p === sekarang() || (p.mulai <= kemarin && kemarin <= p.selesai) || String(p.id) === String(dilihat)).map((p) => p.id);
    const isi = await Promise.all(perlu.map((id) => rpc('data_absen', { p_periode: id }))), l = new Map(), r = new Map(), a = new Map(), c = new Map();
    isi.forEach((h, i) => {
      if (!h) return;
      for (const [k, t, kode, kerja] of h.lembar ?? []) l.set(D.kunci(k, t), { kode: kode ?? '-', kerja });
      for (const x of h.rekap ?? []) r.set(D.kunci(x.karyawan_id, perlu[i]), { hariKerja: x.hari_kerja, hadir: x.hadir, terlambat: x.terlambat, dokter: x.izin_dokter, cuti: x.cuti, izin: x.izin_lain, dipotong: x.izin_dipotong, alpa: x.alpa, menitLembur: x.menit_lembur, sisaCuti: x.sisa_cuti });
      for (const x of h.absen ?? []) a.set(D.kunci(x.k, x.tanggal), x);
      for (const x of h.koreksi ?? []) c.set(x.id, { ...x, jns: 'koreksi' });
      D.gpsMaks = h.gps_maks; D.fotoWajib = h.foto_wajib;
    });
    lembar = l; rekapan = r; D.absensi = a; D.koreksi = [...c.values()]; dimuat = Date.now();
  };
  const NOL = { hariKerja: 0, hadir: 0, terlambat: 0, dokter: 0, cuti: 0, izin: 0, dipotong: 0, alpa: 0, menitLembur: 0, sisaCuti: 0 };
  D.kode = (k, t) => { const x = lembar.get(D.kunci(k.id, t)); if (!x) return { kode: '' };
    const huruf = Object.keys(D.jenisIzin).find((j) => D.jenisIzin[j].huruf === x.kode), izin = x.kerja ? izinPada(k.id, t) ?? (huruf ? { jenis: huruf } : null) : null; // riwayat lama hanya punya hurufnya
    return { ...x, a: D.absensi.get(D.kunci(k.id, t)), izin, nilai: izin ? izin.setengah ? .5 : 1 : 0, nama: D.libur.find((l) => l.tanggal === t)?.nama }; };
  D.rekap = (k, p) => rekapan.get(D.kunci(k.id, p.id)) ?? NOL;

  let tiketSaran;
  const muat = async () => {
    const semua = async (t, urut, ubah = (q) => q) => periksa(await ubah(sb.from(t).select('*')).order(urut));
    const [aju, duk, jns, per, notif, kar, dep, jab, pos, lok, jh, lib, atur] = await Promise.all([rpc('data_pengajuan'), rpc('data_pendukung'), semua('jenis_izin', 'kode'), semua('periode', 'mulai'), semua('notifikasi', 'id', (q) => q.is('dibaca', null)), semua('karyawan', 'nama'), semua('departemen', 'nama'), semua('jabatan', 'urutan'), semua('posisi', 'nama'), semua('lokasi', 'id'), semua('jadwal_hari', 'berlaku_mulai'), semua('hari_libur', 'tanggal'), semua('pengaturan', 'kunci')]);
    const nama = (d) => new Map(d.map((x) => [x.id, x.nama]));
    const nd = nama(dep), nj = nama(jab), np = nama(pos);
    D.kamus = { departemen_id: nd, jabatan_id: nj, posisi_id: np, lokasi_id: nama(lok), atasan_id: nama(kar) };
    D.departemen = dep; D.jabatan = jab; D.posisi = pos.map((p) => p.nama);
    D.lokasi = lok.map((l) => ({ id: l.id, nama: l.nama, lat: l.lat, lng: l.lng, radius: l.radius_m }));
    D.periode = per.filter((p) => p.mulai <= D.HARI_INI).reverse().map((p) => ({ id: p.id, nama: p.nama, mulai: p.mulai, selesai: p.selesai, status: p.status, dikunci: p.dikunci_pada?.slice(0, 10) }));
    D.notifikasi = notif.reverse().map((n) => ({ k: n.karyawan_id, judul: n.judul, isi: n.isi, tautan: n.tautan ?? '', dibaca: false }));
    D.jenisIzin = Object.fromEntries(jns.map((j) => [j.kode, { nama: j.nama, huruf: j.huruf, saldo: j.potong_saldo, gaji: j.potong_gaji, lampiran: j.wajib_lampiran, mundur: j.maks_mundur_hari, aktif: j.aktif }]));
    D.izin = (aju?.izin ?? []).map((p) => ({ ...p, jns: 'izin' })); D.lembur = (aju?.lembur ?? []).map((p) => ({ ...p, jns: 'lembur' })); D.telat = aju?.telat ?? []; D.mutasi = aju?.mutasi ?? []; D.masaKerja = aju?.masa_kerja ?? 12;
    D.pengumuman = (duk?.pengumuman ?? []).map((p) => ({ ...p, pembaca: p.pembaca ?? [] })); D.kategori = duk?.kategori ?? []; D.dokumen = duk?.dokumen ?? []; D.saran = duk?.saran ?? []; tiketSaran = duk?.tiketSaran; D.kamus.kategori_id = nama(D.kategori); D.aset = (duk?.aset ?? []).map((a) => ({ ...a, riwayat: a.riwayat ?? [] }));
    D.libur = lib; D.aturan = atur.filter((a) => ATURAN[a.kunci]).map((a) => ({ kunci: a.kunci, nama: ATURAN[a.kunci][0], nilai: ATURAN[a.kunci][3] === 'tanggal' ? a.nilai : +a.nilai, satuan: ATURAN[a.kunci][1], tanya: ATURAN[a.kunci][2], jenis: ATURAN[a.kunci][3] }));
    D.versiJadwal = Object.values(jh.filter((h) => h.jadwal_id === 1).reduce((o, h) => { (o[h.berlaku_mulai] ??= { mulai: h.berlaku_mulai, hari: {}, toleransi: h.toleransi_menit }).hari[h.hari] = [h.jam_masuk.slice(0, 5), h.jam_pulang.slice(0, 5)]; return o; }, {}));
    D.karyawan = kar.map((k) => ({
      id: k.id, nip: k.nip, nama: k.nama, email: k.email ?? '', hp: k.hp ?? '', alamat: k.alamat ?? '', pendidikan: k.pendidikan ?? '', departemen: nd.get(k.departemen_id), jabatan: nj.get(k.jabatan_id), posisi: np.get(k.posisi_id) ?? '',
      ikatan: k.ikatan, masuk: k.tgl_masuk, akhir: k.tgl_akhir_kontrak, mode: k.mode_kerja, lokasi: k.lokasi_id, atasan: k.atasan_id, peran: k.peran, aktif: k.aktif, keluar: k.tgl_keluar, alasan: k.alasan_keluar, akun: !!k.auth_id, gantiSandi: k.ganti_sandi, authId: k.auth_id,
    }));
    if (D.karyawan.some((k) => k.id === D.sayaId && k.peran !== 'karyawan')) {
      const catatan = sb.from('log_audit').select('*'); // catatan gaji ikut disembunyikan selama gaji belum dipakai
      D.log = periksa(await (FITUR.has('gaji') ? catatan : catatan.eq('rahasia', false)).order('id', { ascending: false }).limit(100)).map((l) => bacaLog(l, nama(kar)));
      D.rekan = D.karyawan.filter((k) => k.aktif);
    } else { D.log = []; D.rekan = (await rpc('direktori')).map((r) => ({ ...r, posisi: r.posisi ?? '', aktif: true })); }
    await muatAbsen();
  };
  const lalu = async (janji) => { const h = await janji; await muat(); return h; };

  const kenali = async (sesi) => {
    D.sayaId = null;
    if (!sesi) return false;
    const [k] = periksa(await sb.from('karyawan').select('id').eq('auth_id', sesi.user.id));
    if (!k) { await sb.auth.signOut({ scope: 'local' }); throw new Error('Akun ini belum terhubung ke data karyawan atau sudah nonaktif. Hubungi Human Growth.'); }
    D.sayaId = k.id; await muat(); return true;
  };

  Object.assign(D, {
    mulai: async () => kenali(periksa(await sb.auth.getSession()).session),
    masuk: async (email, sandi) => kenali(periksa(await sb.auth.signInWithPassword({ email: email.trim(), password: sandi })).session),
    keluar: async () => { D.sayaId = null; D.karyawan = []; D.rekan = []; D.log = []; D.absensi = new Map(); D.koreksi = []; D.izin = []; D.lembur = []; D.telat = []; D.mutasi = []; D.notifikasi = []; D.pengumuman = []; D.aset = []; D.dokumen = []; D.kategori = []; D.saran = []; tiketSaran = null; dilihat = null; await sb.auth.signOut({ scope: 'local' }); },
    gantiSandi: async (baru) => { periksa(await sb.auth.updateUser({ password: baru })); await lalu(rpc('sandi_diganti')); },
    simpanProfil: (f) => lalu(rpc('perbarui_profil', { p_hp: f.hp, p_alamat: f.alamat })),
    simpanKaryawan: (id, f) => lalu(rpc('simpan_karyawan', { p_id: id, p_data: f })),
    imporKaryawan: (baris, uji) => { const hasil = rpc('impor_karyawan', { p_baris: baris, p_uji: uji }); return uji ? hasil : lalu(hasil); }, // uji = hanya melihat apa yang akan berubah
    nonaktifkan: (id, alasan) => lalu(rpc('nonaktifkan_karyawan', { p_id: id, p_tgl_keluar: D.HARI_INI, p_alasan: alasan })),
    aktifkan: (id) => lalu(rpc('aktifkan_karyawan', { p_id: id })),
    ubahPeran: (id, peran) => lalu(rpc('ubah_peran', { p_id: id, p_peran: peran })),
    buatAkun: async (id, sandi) => { // tanpa sandi: dibuatkan acak oleh server
      const { data, error } = await sb.functions.invoke('buat-akun', { body: { karyawan_id: id, sandi } });
      if (error) { const isi = await error.context?.json?.().catch(() => null); throw new Error(isi?.pesan ?? 'Fungsi server "buat-akun" belum terpasang atau tidak bisa dihubungi.'); }
      await muat(); return data;
    },
    // Foto dikirim lebih dulu dan menimpa foto sebelumnya; jam, jarak, dan keterlambatan dihitung database
    absen: async ({ jenis, lat, lng, akurasi, foto, alasan }) => {
      const jalur = `${D.sayaId}/absen.jpg`;
      if (foto) periksa(await sb.storage.from('foto-absen').upload(jalur, foto, { upsert: true, contentType: 'image/jpeg', cacheControl: '0' }));
      return lalu(rpc('absen_' + jenis, { p_lat: lat, p_lng: lng, p_akurasi: akurasi, p_foto: foto ? jalur : null, p_alasan: alasan || null }));
    },
    foto: async (k) => periksa(await sb.storage.from('foto-absen').download(`${k}/absen.jpg`)),
    tandaiDitinjau: (k, t) => lalu(rpc('tandai_ditinjau', { p_absensi: D.absensi.get(D.kunci(k, t)).id })),
    ajukanKoreksi: (f) => lalu(rpc('ajukan_koreksi', { p_tanggal: f.tanggal, p_masuk: f.masuk, p_pulang: f.pulang || null, p_alasan: f.alasan })),
    ajukanIzin: async (f) => {
      const jalur = f.surat ? `${D.sayaId}/${crypto.randomUUID()}.${f.surat.type === 'application/pdf' ? 'pdf' : 'jpg'}` : null;
      if (jalur) periksa(await sb.storage.from('lampiran').upload(jalur, f.surat, { contentType: f.surat.type }));
      return lalu(rpc('ajukan_izin', { p_jenis: f.jenis, p_mulai: f.mulai, p_selesai: f.selesai, p_alasan: f.alasan, p_setengah: f.setengah, p_lampiran: jalur }));
    },
    surat: async (jalur) => periksa(await sb.storage.from('lampiran').createSignedUrl(jalur, 300)).signedUrl, // berlaku 5 menit
    batalkanIzin: (id) => lalu(rpc('batalkan_izin', { p_id: id })),
    kabariTelat: (f) => lalu(rpc('kabari_telat', { p_tanggal: f.tanggal, p_tiba: f.tiba, p_alasan: f.alasan })),
    batalkanTelat: (id) => lalu(rpc('batalkan_kabar_telat', { p_id: id })),
    ajukanLembur: (f) => lalu(rpc('ajukan_lembur', { p_tanggal: f.tanggal, p_mulai: f.mulai, p_selesai: f.selesai, p_alasan: f.alasan })),
    batalkanLembur: (id) => lalu(rpc('batalkan_lembur', { p_id: id })),
    imporAbsensi: (baris, uji) => { const hasil = rpc('impor_absensi', { p_baris: baris, p_uji: uji }); return uji ? hasil : lalu(hasil); },
    hapusAbsenImpor: (k, t) => lalu(rpc('hapus_absen_impor', { p_karyawan: k, p_tanggal: t })),
    simpanPengumuman: async (id, f) => { // tanpa kunci "lampiran", lampiran lamanya dibiarkan
      const isi = { judul: f.judul, isi: f.isi, tujuan: f.tujuan, departemen: f.departemen, karyawan: f.karyawan, sampai: f.sampai || null }, jalur = f.berkas ? `${crypto.randomUUID()}.${f.berkas.type === 'application/pdf' ? 'pdf' : 'jpg'}` : null;
      if (jalur) { periksa(await sb.storage.from('pengumuman').upload(jalur, f.berkas, { contentType: f.berkas.type })); isi.lampiran = jalur; } else if (f.lepas) isi.lampiran = null;
      return lalu(rpc('simpan_pengumuman', { p_id: id, p_data: isi }));
    },
    tarikPengumuman: (id) => lalu(rpc('tarik_pengumuman', { p_id: id })),
    bacaPengumuman: async (id) => { await rpc('baca_pengumuman', { p_id: id }); const p = D.pengumuman.find((x) => x.id === id); if (p) { p.sudah = true; p.pembaca.push(D.sayaId); } }, // cukup ditandai, tidak perlu memuat ulang
    lampiranPengumuman: async (jalur) => periksa(await sb.storage.from('pengumuman').createSignedUrl(jalur, 300)).signedUrl,
    simpanDokumen: (id, f) => lalu((async () => { const isi = { judul: f.judul, tautan: f.tautan, kategori_id: f.kategori, keterangan: f.ket || null, khusus_hr: f.khususHr }; return periksa(id ? await sb.from('dokumen').update(isi).eq('id', id) : await sb.from('dokumen').insert(isi)); })()),
    hapusDokumen: (id) => lalu((async () => periksa(await sb.from('dokumen').delete().eq('id', id)))()),
    simpanKategori: (id, nama) => lalu((async () => periksa(id ? await sb.from('dokumen_kategori').update({ nama }).eq('id', id) : await sb.from('dokumen_kategori').insert({ nama })))()),
    hapusKategori: (id) => lalu((async () => periksa(await sb.from('dokumen_kategori').delete().eq('id', id)))()),
    // Klien terpisah tanpa sesi login: akun pengirim tidak pernah ikut terkirim. Data juga tidak dimuat ulang sesudahnya.
    kirimSaran: async (f) => { const tamu = window.supabase.createClient(alamat, kunciPublik, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'kotak-saran' } }); periksa(await tamu.rpc('kirim_saran', { p_tiket: tiketSaran, p_jenis: f.jenis, p_isi: f.isi, p_super: f.superSaja })); },
    tanganiSaran: (id, selesai, catatan) => lalu(rpc('tangani_saran', { p_id: id, p_selesai: selesai, p_catatan: catatan })),
    simpanAset: (id, f) => lalu(rpc('simpan_aset', { p_id: id, p_data: { nama: f.nama, kode: f.kode, nomor_seri: f.nomor_seri, kondisi: f.kondisi, catatan: f.catatan } })),
    serahkanAset: (id, f) => lalu(rpc('serahkan_aset', { p_aset: id, p_karyawan: f.k, p_mulai: f.mulai, p_catatan: f.catatan })),
    kembalikanAset: (id, f) => lalu(rpc('kembalikan_aset', { p_aset: id, p_selesai: f.selesai, p_kondisi: f.kondisi, p_catatan: f.catatan })),
    sesuaikanCuti: (k, tahun, jumlah, ket) => lalu(rpc('sesuaikan_cuti', { p_karyawan: k, p_tahun: tahun, p_jumlah: jumlah, p_keterangan: ket })),
    putuskan: (id, setuju, catatan) => lalu(rpc('putuskan_' + (D.izin.some((p) => p.id === id) ? 'izin' : D.lembur.some((p) => p.id === id) ? 'lembur' : 'koreksi'), { p_id: id, p_setuju: setuju, p_catatan: catatan ?? null })),
    lihatPeriode: async (id) => { dilihat = id; if (![...rekapan.keys()].some((k) => k.endsWith('|' + id))) await muatAbsen(); },
    bacaNotifikasi: async () => { periksa(await sb.from('notifikasi').update({ dibaca: new Date().toISOString() }).is('dibaca', null)); D.notifikasi.forEach((n) => { n.dibaca = true; }); },
    segar: () => muat(), perluSegar: () => Date.now() - dimuat > 3e5 || waktuWib(dimuat).slice(0, 10) !== D.HARI_INI,
    simpanDepartemen: (id, nama) => lalu((async () => periksa(id ? await sb.from('departemen').update({ nama }).eq('id', id) : await sb.from('departemen').insert({ nama })))()),
    simpanJabatan: (id, nama) => lalu((async () => periksa(id ? await sb.from('jabatan').update({ nama }).eq('id', id) : await sb.from('jabatan').insert({ nama })))()),
    simpanLokasi: (id, f) => lalu((async () => { const isi = { nama: f.nama, lat: f.lat, lng: f.lng, radius_m: f.radius }; return periksa(id ? await sb.from('lokasi').update(isi).eq('id', id) : await sb.from('lokasi').insert(isi)); })()),
    simpanJadwal: (f) => lalu((async () => periksa(await sb.from('jadwal_hari').insert(f.hari.map((h) => ({ jadwal_id: 1, berlaku_mulai: f.mulai, hari: h, jam_masuk: f.masuk, jam_pulang: f.pulang, toleransi_menit: f.toleransi })))))()),
    tambahLibur: (f) => lalu((async () => periksa(await sb.from('hari_libur').insert(f)))()),
    hapusLibur: (tanggal) => lalu((async () => periksa(await sb.from('hari_libur').delete().eq('tanggal', tanggal)))()),
    simpanAturan: (isi) => lalu(Promise.all(Object.entries(isi).map(async ([kunci, nilai]) => periksa(await sb.from('pengaturan').update({ nilai }).eq('kunci', kunci))))),
  });
  // Sesi berakhir di luar tombol Keluar: kedaluwarsa, atau keluar dari tab lain
  sb.auth.onAuthStateChange((kejadian) => { if (kejadian === 'SIGNED_OUT' && D.sayaId) { D.sayaId = null; D.saatKeluar?.(); } });
  window.Data = D;
})();
