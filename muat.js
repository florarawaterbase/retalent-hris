// Memilih sumber data: Supabase bila konfigurasi terisi, data contoh bila kosong atau alamatnya diakhiri ?contoh
if (top !== self) { document.body.remove(); throw new Error('Tidak boleh dibuka di dalam halaman lain.'); } // cegah halaman masuk ditempel di situs lain
const UMUM = ['excel.js', 'berkas-karyawan.js'];
(window.KONFIGURASI.alamat && location.search !== '?contoh' ? ['pustaka/supabase-2.121.0.js', ...UMUM, 'data-supabase.js', 'aplikasi.js'] : [...UMUM, 'data-contoh.js', 'aplikasi.js']).forEach((b) => {
  const s = document.createElement('script'); s.src = b; s.async = false; document.body.append(s);
});
