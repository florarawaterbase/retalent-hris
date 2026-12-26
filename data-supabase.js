// Sumber data asli: Supabase. Isinya sebanding dengan data-contoh.js, jadi halaman yang sama bisa memakai keduanya.
// Data dimuat ke memori saat masuk (26 karyawan itu kecil) dan dimuat ulang setelah setiap perubahan.
(() => {
  'use strict';
  const { alamat, kunciPublik } = window.KONFIGURASI;
  const sb = window.supabase.createClient(alamat, kunciPublik);
  const FITUR = new Set(['karyawan', 'log', 'pengaturan', 'profil', 'rekan', 'akun']); // Tahap 1

  const PESAN = [
    [/Invalid login credentials/i, 'Email atau kata sandi salah.'], [/Failed to fetch|NetworkError|Load failed/i, 'Tidak bisa terhubung. Periksa koneksi internet Anda.'],
    [/rate limit|too many/i, 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.'], [/JWT|session/i, 'Sesi Anda sudah habis. Masuk lagi.'],
    [/different from the old/i, 'Kata sandi baru harus berbeda dari yang lama.'], [/Password should/i, 'Kata sandi terlalu lemah. Pakai minimal 8 karakter.'],
    [/row-level security|permission denied/i, 'Anda tidak punya izin untuk tindakan ini.'], [/duplicate key/i, 'Data ini sudah ada.'],
  ];
  const periksa = ({ data, error }) => { if (error) { console.error(error); throw new Error(PESAN.find(([p]) => p.test(error.message))?.[1] ?? error.message); } return data; };
  const rpc = async (n, a) => periksa(await sb.rpc(n, a));

  const waktuWib = (t = new Date()) => new Date(t).toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 16); // 2026-12-26 08:12
  const D = {
    contoh: false, fitur: (n) => FITUR.has(n), sayaId: null, karyawan: [], lokasi: [], departemen: [], jabatan: [], libur: [], aturan: [], versiJadwal: [], log: [], notifikasi: [], periode: [], jenisIzin: {}, aset: [], pengumuman: [],
    get HARI_INI() { return waktuWib().slice(0, 10); }, get jam() { return waktuWib().slice(11); },
    tunggu: () => [], tinjau: () => [], orang: (id) => D.karyawan.find((k) => k.id === id),
  };

  const ATURAN = {
    cuti_jatah_hari: ['Jatah cuti tahunan', 'hari'], cuti_masa_kerja_bulan: ['Masa kerja sebelum dapat jatah cuti', 'bulan', true], lembur_tarif_per_jam: ['Tarif lembur per jam (0 = rumus 1/173 upah)', 'rupiah', true],
    gps_akurasi_maks_m: ['Batas akurasi GPS sebelum wajib foto', 'meter'], foto_absen_hapus_hari: ['Foto absen dihapus setelah', 'hari'],
  };
  const TABEL = { karyawan: 'Data', departemen: 'Departemen', jabatan: 'Jabatan', lokasi: 'Lokasi', pengaturan: 'Aturan', hari_libur: 'Hari libur', jadwal_hari: 'Jam kerja', karyawan_jadwal: 'Jadwal', periode: 'Periode', komponen_gaji: 'Komponen gaji', karyawan_komponen: 'Komponen gaji' };
  const KOLOM = { nama: 'nama', nip: 'NIP', email: 'email', hp: 'HP', alamat: 'alamat', pendidikan: 'pendidikan', peran: 'peran', aktif: 'aktif', ikatan: 'status kerja', mode_kerja: 'tempat kerja', tgl_masuk: 'tanggal bergabung', tgl_akhir_kontrak: 'akhir kontrak', tgl_keluar: 'tanggal keluar', alasan_keluar: 'alasan keluar', radius_m: 'radius', lat: 'garis lintang', lng: 'garis bujur', nilai: 'nilai', tanggal: 'tanggal', berlaku_mulai: 'berlaku mulai', jam_masuk: 'jam masuk', jam_pulang: 'jam pulang', toleransi_menit: 'toleransi', departemen_id: 'departemen', jabatan_id: 'jabatan', posisi_id: 'pekerjaan', lokasi_id: 'lokasi', atasan_id: 'atasan' };

  // Baris log → "Data Raka Setiawan", nilai lama, nilai baru
  const bacaLog = (l, nama) => {
    const isi = l.baru ?? l.lama ?? {}, siapa = ['karyawan', 'karyawan_jadwal'].includes(l.tabel) ? nama.get(isi.karyawan_id ?? l.baris) ?? isi.nama : isi.nama ?? (l.tabel === 'pengaturan' ? ATURAN[l.baris]?.[0] : null);
    const nilai = (k, v) => v === null || v === undefined ? 'kosong' : typeof v === 'boolean' ? (v ? 'ya' : 'tidak') : k.endsWith('_id') ? D.kamus[k]?.get(v) ?? '' : String(v);
    let lama = null, baru;
    if (l.aksi === 'INSERT') baru = 'ditambahkan';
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
  const kapital = (s) => s[0].toUpperCase() + s.slice(1);

  const muat = async () => {
    const semua = async (t, urut, ubah = (q) => q) => periksa(await ubah(sb.from(t).select('*')).order(urut));
    const [kar, dep, jab, pos, lok, jh, lib, atur] = await Promise.all([semua('karyawan', 'nama'), semua('departemen', 'nama'), semua('jabatan', 'urutan'), semua('posisi', 'nama'), semua('lokasi', 'id'), semua('jadwal_hari', 'berlaku_mulai'), semua('hari_libur', 'tanggal'), semua('pengaturan', 'kunci')]);
    const nama = (d) => new Map(d.map((x) => [x.id, x.nama]));
    const nd = nama(dep), nj = nama(jab), np = nama(pos);
    D.kamus = { departemen_id: nd, jabatan_id: nj, posisi_id: np, lokasi_id: nama(lok), atasan_id: nama(kar) };
    D.departemen = dep; D.jabatan = jab; D.posisi = pos.map((p) => p.nama);
    D.lokasi = lok.map((l) => ({ id: l.id, nama: l.nama, lat: l.lat, lng: l.lng, radius: l.radius_m }));
    D.libur = lib; D.aturan = atur.filter((a) => ATURAN[a.kunci]).map((a) => ({ kunci: a.kunci, nama: ATURAN[a.kunci][0], nilai: +a.nilai, satuan: ATURAN[a.kunci][1], tanya: ATURAN[a.kunci][2] }));
    D.versiJadwal = Object.values(jh.filter((h) => h.jadwal_id === 1).reduce((o, h) => { (o[h.berlaku_mulai] ??= { mulai: h.berlaku_mulai, hari: {}, toleransi: h.toleransi_menit }).hari[h.hari] = [h.jam_masuk.slice(0, 5), h.jam_pulang.slice(0, 5)]; return o; }, {}));
    D.karyawan = kar.map((k) => ({
      id: k.id, nip: k.nip, nama: k.nama, email: k.email ?? '', hp: k.hp ?? '', alamat: k.alamat ?? '', pendidikan: k.pendidikan ?? '', departemen: nd.get(k.departemen_id), jabatan: nj.get(k.jabatan_id), posisi: np.get(k.posisi_id) ?? '',
      ikatan: k.ikatan, masuk: k.tgl_masuk, akhir: k.tgl_akhir_kontrak, mode: k.mode_kerja, lokasi: k.lokasi_id, atasan: k.atasan_id, peran: k.peran, aktif: k.aktif, keluar: k.tgl_keluar, alasan: k.alasan_keluar, akun: !!k.auth_id, gantiSandi: k.ganti_sandi, authId: k.auth_id,
    }));
    if (D.karyawan.some((k) => k.id === D.sayaId && k.peran !== 'karyawan')) {
      D.log = periksa(await sb.from('log_audit').select('*').order('id', { ascending: false }).limit(100)).map((l) => bacaLog(l, nama(kar)));
      D.rekan = D.karyawan.filter((k) => k.aktif);
    } else { D.log = []; D.rekan = (await rpc('direktori')).map((r) => ({ ...r, posisi: r.posisi ?? '', aktif: true })); }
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
    keluar: async () => { D.sayaId = null; D.karyawan = []; D.rekan = []; D.log = []; await sb.auth.signOut({ scope: 'local' }); },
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
