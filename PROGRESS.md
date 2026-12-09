# PROGRESS.md ? Status Pekerjaan

Catatan progres agar pekerjaan dapat dilanjutkan antar sesi. Perbarui file ini setiap selesai tugas.

## Status saat ini

- **Tanggal update terakhir:** 2026-12-09
- **Deploy (2026-12-09):** Actions *Deploy to GitHub Pages* **run #56** (head `536e4a0`, conclusion `success`) - situs live menyajikan `assets/index-EYHg3GMy.js` + `assets/index-BaRbr7xO.css` (CSS sama dengan build lokal, jadi perubahan modal ikut ter-deploy); bundle `sb_publishable_` 2x, `eyJ` 0x. Fitur penampil Uraian SPM (zoom piksel, modal tidak terpotong) sudah live. Tanpa migrasi database baru.
- **Penampil Uraian SPM foto: zoom berbasis piksel + modal tidak terpotong (2026-12-09):** perbaikan dua bug. (1) Tombol zoom tidak berefek karena memakai properti CSS `zoom`; sekarang `onLoad` menyimpan `naturalWidth` dan lebar gambar dihitung `${Math.round(naturalWidth * zoom)}px` (25–400%, langkah 1.25, fungsi `changeZoom`), default otomatis **pas layar tanpa melebihi resolusi asli** (`min(1, lebar area / naturalWidth)`, fungsi `fitToScreen`), `Ukuran asli` = 100%. (2) Tombol Unduh/Tutup terpotong karena tinggi modal `calc(100vh - 32px)` sementara backdrop ber-padding 24px; sekarang `.dictionary-modal.is-image` memakai `width: min(100%, 1440px)` + `height/max-height: calc(100vh - 48px)` + `overflow: hidden`, `.dictionary-modal`/`.dictionary-body` `min-width: 0`, `.dictionary-actions` `flex-shrink: 0`. Efek fokus tombol tutup dipisah agar tidak merebut fokus tiap klik zoom. Tes diperbarui: `naturalWidth` 1200 → lebar `1200px`, `+` → `1500px`/125%, `Ukuran asli` → `1200px`/100%. PDF tetap iframe 900px. Tanpa migrasi database. Verifikasi lokal: lint ok, test ok (**132 lolos**, 1 todo, 13 berkas), build ok (`dist/assets/index-_xkajNx-.js` + `index-BaRbr7xO.css`).
- **Deploy (2026-12-08):** Actions *Deploy to GitHub Pages* **run #55** (head `734bbf3`, conclusion `success`) - situs live menyajikan `assets/index-D0L8dfqk.js` + `assets/index-DE0YjtIa.css`; bundle `sb_publishable_` 2x, `eyJ` 0x. Fitur filter tahun, salin otomatis indikator, audit indikator, dan koreksi tahun mulai sudah live. Migrasi `202612080002_indicator_audit.sql` sudah dijalankan pengguna; `202612080003_indicator_year_rollover.sql` + `202612080004_indicator_usage_first_year.sql` perlu dipastikan sudah dijalankan.
- **Koreksi tahun mulai indikator (2026-12-08):** radio versi manual `Berlaku mulai 2027/2026` dihapus. Input **Tahun mulai berlaku** di modal Edit kini bisa diubah untuk baris yang belum ditutup, termasuk indikator yang sudah ber-entri — kasus typo UMUM-04 yang tercatat `2024` bisa dibetulkan menjadi `2026` tanpa membuat baris baru (entri tetap menempel lewat `indicator_id`). Pengaman: tahun baru tidak boleh setelah tahun entri pertama; RPC `spm_indicator_usage()` ditambah `first_year` lewat migrasi baru `supabase/migrations/202612080004_indicator_usage_first_year.sql` (`drop` + `create`, karena return type berubah). Notifikasi edit kembali `<kode> diperbarui[ di database].` Tes: `membetulkan tahun mulai indikator yang sudah dipakai tanpa membuat baris baru`, `menolak tahun mulai setelah tahun entri pertama`; tes versi manual lama diganti. Verifikasi lokal: lint ok, test ok (**131 lolos**, 1 todo, 13 berkas), build ok (`dist/assets/index-CTpVozIN.js` + `index-DE0YjtIa.css`). **Migrasi `202612080004_indicator_usage_first_year.sql` (dan `202612080003_indicator_year_rollover.sql` bila belum) wajib dijalankan pengguna.**
- **Filter tahun + salin otomatis indikator (2026-12-08):** halaman Indikator SPM kini punya dropdown **Filter tahun** (default tahun berjalan) di samping filter unit; pilihan tahun = tahun berjalan + tahun pada data (rentang diuraikan), urut terbaru, sehingga 2025 tidak muncul karena tidak ada data. Tabel menampilkan indikator yang berlaku pada tahun itu, kolom BERLAKU ditulis `2026` atau `2025–2026` (bukan `s.d.`), kartu Total indikator menghitung kode unik tahun terpilih, dan form Tambah memakai tahun filter aktif. Migrasi baru `supabase/migrations/202612080003_indicator_year_rollover.sql` menambah `public.spm_ensure_indicator_versions()`: baris berjalan yang mulai sebelum 1 Januari tahun berjalan ditutup `${tahun-1}-12-31` lalu disalin `${tahun}-01-01` (berkas uraian + status aktif/nonaktif ikut; `on conflict (code, effective_from) do nothing`). Baris tertutup/dihapus tidak disalin; baris yang sudah punya entri tahun berjalan tidak disentuh. Dijadwalkan `pg_cron` (`spm-ensure-indicator-versions`, 00:10) dan dipanggil `App.tsx` saat aplikasi dibuka. Tes baru `memfilter indikator berdasarkan tahun berlaku`. Verifikasi lokal: lint ok, test ok (**130 lolos**, 1 todo, 13 berkas), build ok (`dist/assets/index-*.js`). **Migrasi `202612080003_indicator_year_rollover.sql` wajib dijalankan pengguna**; `select public.spm_ensure_indicator_versions();` harus `0` pada 2026.
- **Koreksi indikator tahun berjalan + audit indikator (2026-12-08):** indikator yang sudah ber-entri boleh **dikoreksi di tahun berjalannya** bila barisnya mulai tahun ini (`effective_from` = tahun berjalan). Modal Edit menampilkan dua radio `Berlaku mulai <tahun depan>` (default, alur versi baru) dan `Berlaku mulai <tahun ini>` (update baris yang sama). Baris yang mulai tahun lampau tetap hanya boleh versi baru. Notifikasi koreksi: `<kode> direvisi untuk <tahun>. Data tahun sebelumnya tidak berubah.`; notifikasi versi diubah menjadi `<kode> diperbarui mulai <tahun>. Versi lama tetap tersimpan.` Audit indikator baru: migrasi `supabase/migrations/202612080002_indicator_audit.sql` (tabel `indicator_audit`, trigger `indicators_audit_after_change` mencatat snapshot `old_values`/`new_values` + aksi `indicator_created`/`updated`/`closed`/`deleted`, RLS baca `view_audit`/`manage_users`/`manage_indicators`). `AuditPage` membaca `report_audit` + `indicator_audit` dan mengurutkan gabungan per `created_at`; query `indicator_audit` toleran bila migrasi belum jalan. Teks dialog konfirmasi tutup/hapus dipermudah (tanpa tanda kutip ganda dan garis pisah). Verifikasi lokal: lint ok, test ok (**129 lolos**, 1 todo, 13 berkas), build ok (`dist/assets/index-DkUXQYMU.js` + `index-CuCMAPgE.css`). **Migrasi `202612080002_indicator_audit.sql` wajib dijalankan pengguna** agar jejak indikator tercatat.
- **Indikator berversi per tahun (2026-12-08):** indikator kini punya versi berdasarkan `indicators.effective_from`/`effective_until`. Indikator yang **tidak diubah otomatis berlaku terus** (tanpa tombol salin). Mengubah indikator yang **belum punya entri** = update baris itu. Mengubah indikator yang **sudah punya entri** = baris lama ditutup `${tahunBaru-1}-12-31` dan **baris versi baru** di-insert mulai `${tahunBaru}-01-01`; nama/standar laporan lama tidak berubah (3A). Tahun versi ditentukan aplikasi: `max(tahunEntriTerakhir + 1, tahunBerjalan)`. Menghapus indikator yang sudah dipakai = **menutup** (`effective_until`), bukan delete; yang belum dipakai = delete permanen. Kode unik **per tahun** (`unique (code, effective_from)` + exclusion `indicators_no_overlap` memakai `btree_gist`). Baris versi lama tidak bisa diedit/dihapus (tombol aksi disembunyikan, ditandai `s.d. YYYY`). Migrasi **WAJIB dijalankan pengguna sebelum deploy**: `supabase/migrations/202612080001_indicator_versions.sql` (menghapus unique global `indicators_code_key`, menambah unique per tahun + exclusion + fungsi `spm_indicator_usage()`). `loadIndicators(client, unitId?, asOf)` memfilter versi berlaku pada tanggal JS (`asOf = null` = semua versi); Input memakai `periodStart`, Rekap & cetak memakai `31 Des tahun`, Ringkasan/Rekap lintas unit memakai `periodStart`, halaman Indikator memakai `null`. `spm_indicator_usage()` (security invoker, grant authenticated) memberi jumlah entri + tahun terakhir; bila RPC gagal (migrasi belum jalan) UI menampilkan peringatan dan bersikap konservatif (tidak menimpa baris lama). Tes: `tests/IndicatorsPage.test.tsx` (versi baru + tutup + kode per tahun), `tests/spm-data.test.ts` (filter `asOf`), `tests/support/fake-supabase.ts` (stub `rpc` + unique per `(code, effective_from)`). Verifikasi lokal: lint ok, test ok (**128 lolos**, 1 todo, 13 berkas), build ok (`dist/assets/index-B5KccsC-.js` + `index-Du6e1J59.css`).
- **Deploy (2026-12-08): Actions Deploy to GitHub Pages **run #54** (head `691b2e0`, conclusion `success`) - situs live menyajikan `assets/index-CZ8bpaGg.js` + `assets/index-Du6e1J59.css`; bundle `sb_publishable_` 2x, `eyJ` 0x. Fitur versi indikator sudah live, tetapi **migrasi `202612080001_indicator_versions.sql` belum dijalankan** sehingga edit indikator yang sudah dipakai masih akan gagal sampai SQL dijalankan pengguna.
- **Deploy (2026-12-03): Actions Deploy to GitHub Pages **run #53** (head `d561091`, conclusion `success`) - situs live menyajikan `assets/index-Cs-nxJPG.js` + `assets/index-CZod8aqf.css`; CSS live memuat `strong:first-child` (14pt), `13pt`, dan `9pt`; bundle `sb_publishable_` 2x, `eyJ` 0x. Ukuran font kop sudah live. Tanpa migrasi baru.
- **Commit (2026-12-03):** commit `d561091` *Set letterhead font sizes for official reports* (3 berkas) sudah di-push ke `main` dan ter-deploy (run #53).
- **Ukuran font kop laporan (2026-12-03):** permintaan Direktur - `PEMERINTAH KUTAI KARTANEGARA` **14pt**, `DINAS KESEHATAN` s.d. `RUMAH SAKIT UMUM DAERAH AJI MUHAMMAD IDRIS` **13pt**, alamat instansi (2 baris) **9pt**. Sebelumnya semua baris tebal 12.5pt dan alamat 7.5pt (belum sesuai). Perubahan CSS saja: `.report-print-identity strong` = 13pt + `.report-print-identity strong:first-child` = 14pt + `.report-print-identity span` = 9pt. Berlaku untuk **Cetak PDF** dan **Cetak semua unit** (blok kop dipakai bersama, di luar `printMode`); Excel tidak memuat kop. Verifikasi lokal: lint ok, test ok (**124 lolos**, 1 todo, 13 berkas), build ok (`dist/assets/index-CbCWmwJU.js` + `index-CZod8aqf.css`).
- **Deploy (2026-12-03): Actions Deploy to GitHub Pages **run #52** (head `67b45b0`, conclusion `success`) - situs live menyajikan `assets/index-idpfEHY9.js` + `assets/index-CBJabBBI.css`; bundle memuat `report-print-signature-slot` 2x, `sb_publishable_` 2x, `eyJ` 0x. Penyejajaran nama penanda tangan cetak semua unit sudah live. Tanpa migrasi baru.
- **Commit (2026-12-03):** commit `67b45b0` *Align all-units signature names on one line* (5 berkas) sudah di-push ke `main` dan ter-deploy (run #52).
- **Sejajarkan nama penanda tangan (2026-12-03):** permintaan Direktur - garis bawah nama Direktur dan Kasubbag TU harus sejajar. Sebabnya: kotak gambar ttd tidak sama tinggi (Direktur 108px dengan margin `-22/-16` = 70px; Kasubbag 72px dengan `-10/-8` = 54px, selisih 16px). Perbaikan: gambar dibungkus **slot bertinggi tetap** `div.report-print-signature-slot` (flex center, `height: 96px`, margin `-18px 0 -12px`), margin negatif dipindah dari gambar ke slot sehingga kedua kolom memakai ruang 66px yang sama; ukuran cap (108px), ttd Kasubbag (72px), dan geser `left: -44px` tidak berubah. Tes: `tests/ReportsPage.test.tsx` +assert 2 slot. Verifikasi lokal: lint ok, test ok (**124 lolos**, 1 todo, 13 berkas), build ok (`dist/assets/index-h8E86ake.js` + `index-CBJabBBI.css`).
- **Deploy (2026-12-03): Actions Deploy to GitHub Pages **run #51** (head `eeacdca`, conclusion `success`) - situs live menyajikan `assets/index-B7Ft5CTa.js` + `assets/index-DRSzNrgw.css`; aset `assets/ttd-direktur-CAjFK82s.png` (380418 B) dan `assets/ttd-kasubbag-BxYE9aTL.png` (95202 B) HTTP 200; bundle memuat `sb_publishable_` 2x dan `eyJ` 0x. Tanda tangan gambar, meta satu baris, dan geser cap `-44px` sudah live. Tanpa migrasi baru. Catatan: pengguna sempat mengunggah kedua PNG lewat web GitHub (commit `f859a97` *Add files via upload*), sehingga push lokal sempat ditolak dan commit di-rebase ke atas `f859a97` sebelum di-push.
- **Commit (2026-12-03):** commit `eeacdca` *Print signature images and single-line period meta for all units* (7 berkas) sudah di-push ke `main` dan ter-deploy (run #51).
- **Geser gambar ttd Direktur (2026-12-03):** `.report-print-signature-image.is-stamp` diberi `position: relative; left: -44px` agar tanda tangan (bagian kanan gambar) lebih di tengah cap dan cap sedikit keluar ke kiri dari teks `Mengetahui,`/`Direktur`. Hanya CSS, tanpa ubah berkas gambar.
- **Tanda tangan gambar + baris meta cetak semua unit (2026-12-03):** permintaan Direktur - (1) tanda tangan pada **Cetak semua unit** langsung tercetak memakai gambar, bukan ruang kosong tanda tangan basah; (2) `PERIODE : Triwulan 4 2026` dan `JUMLAH UNIT : 20` ditulis satu baris (kiri/kanan), bukan dua baris bertumpuk. Perubahan: `ReportsPage.tsx` mengimpor `src/assets/ttd-direktur.png` (cap + ttd Direktur) dan `src/assets/ttd-kasubbag.png` (ttd Kasubbag TU) ke `allUnitsSignatories[].image`, lalu `<i />` spacer diganti `<img className="report-print-signature-image">` (Direktur dapat kelas tambahan `is-stamp`). Meta mode `all` tetap `<dl>` agar ekspor Excel tetap membaca `dt`/`dd`, tetapi diberi kelas `report-print-meta-line`: flex `space-between`, `dt` tebal + `dt::after { content: ' : ' }` sehingga tampil `PERIODE : ...`. CSS: gambar ttd tinggi 72px (stempel Direktur 108px) dengan margin negatif (`-22px` atas, `-16px` bawah untuk stempel) agar **menumpuk sedikit** ke jabatan/nama seperti dokumen asli, plus `mix-blend-mode: multiply` supaya latar putih menyatu dengan kertas dan teks tetap terbaca; nama tetap dicetak setelah gambar sehingga berada di atas cap. Excel tidak berubah (helper hanya membaca teks). Tes: `tests/ReportsPage.test.tsx` +assert meta line & 2 gambar ttd (stempel). Verifikasi lokal: lint ok, test ok (**124 lolos**, 1 todo, 13 berkas), build ok (`dist/assets/index-Cqaxc9kS.js` + `index-DA9bvhYV.css`, aset `ttd-direktur-CAjFK82s.png` + `ttd-kasubbag-BxYE9aTL.png`). Sudah di-commit (`eeacdca`) & ter-deploy (run #51).
- **Deploy (2026-12-03): Actions Deploy to GitHub Pages **run #50** (head `7711251`, conclusion `success`) - situs live menyajikan `assets/index-Dya_Q_23.js` + `assets/index-CsYb7_RB.css`; bundle memuat `Uraian SPM` 4x, `Alat bantu` 4x, `Rekap & unduh` 4x, `simple_view` 12x, `sb_publishable_` 2x, `eyJ` 0x. Fitur berkas Uraian SPM, menu Rekap & unduh untuk Direktur, dan gaya tombol biru/amber sudah live. Migrasi `202612010001_indicator_dictionary_files.sql` sudah dijalankan pengguna 2026-12-03 (termasuk patch policy storage).
- **Commit fitur (2026-12-03):** commit `7711251` *Add SPM calculation file uploads and director reports menu* (19 berkas, +486/-58) sudah di-push ke `main` dan ter-deploy (run #50).
- **Tombol Uraian SPM & Alat bantu dibuat jelas sebagai tombol (2026-12-03):** keluhan pengguna - kedua tombol sulit dikenali karena latar hijau pucat mirip badge rumus (`.calculation-badge`). Perubahan CSS saja (tanpa ubah TSX): **Uraian SPM** kini biru tenang (teks `#235d8f`, latar `#eaf2fb`, garis `#c6dcf2`) di Input laporan (`.helper-open.dictionary-open`) dan di tabel Indikator SPM (`.dictionary-indicator-button`); **Alat bantu** amber (teks `#8a5a12`, latar `#fdf3e2`, garis `#f0dcb8`). Ditambah font 9px, padding `3px 8px`, bayangan tipis, hover menggelap, `:active` turun 1px, dan `:focus-visible` outline 2px. Ikon tombol **Alat bantu** diganti dari `Wrench` ke **`Clock`** (jam) karena fungsinya menghitung waktu/sampel. Tombol Edit/Hapus tidak diubah. Verifikasi lokal: lint ok, test ok (**124 lolos**, 1 todo, 13 berkas), build ok (`dist/assets/index-B-cCPK9J.js` + `index-CsYb7_RB.css`). Sudah di-commit (`7711251`) & ter-deploy (run #50).
- **Menu Rekap & unduh untuk akun Direktur (2026-12-03, sudah di-commit `7711251` & ter-deploy run #50):** permintaan pengguna - akun Direktur (`leadership` + izin `simple_view`) sebelumnya hanya punya 2 menu (Ringkasan + Rekap lintas unit), sehingga tidak bisa mengunduh laporan semua unit dari halaman Rekap & unduh. Perubahan: `allowedPages` di `src/lib/access.ts` untuk `simple_view` kini `['dashboard', 'reports', 'crossunit']` (admin & mode pratinjau tetap semua halaman); label izin di `UsersPage` menjadi "Tampilan Pimpinan (Ringkasan + Rekap & unduh + Rekap lintas unit)" dan catatan modal menyebut tiga halaman. Tidak ada perubahan DB/migrasi. Halaman Rekap & unduh sudah aman untuk Direktur tanpa kode tambahan: `leadership` tanpa `unit_ids` mendapat semua unit, menu **Cetak semua unit** (PDF + Excel) muncul karena akses `crossunit`, dan blok tanda tangan cetak semua unit tetap Direktur + Kasubbag TU. **Catatan:** agar RLS mengizinkan baca laporan semua unit, profil Direktur harus punya izin `view_all_reports` (default peran `leadership` sudah `true`). Tes: `tests/access.test.ts` (3 halaman + `reports` boleh) dan `tests/UsersPage.test.tsx` (catatan menyebut Rekap & unduh). Verifikasi lokal: lint ok, test ok (**124 lolos**, 1 todo, 13 berkas), build ok (`dist/assets/index-DPqmuolu.js` + `index-B9LIWdsB.css`). Sudah di-commit (`7711251`) & ter-deploy (run #50).
- **Perbaikan unggah berkas Uraian SPM (2026-12-03):** pengguna mengunggah PNG dan muncul toast `Indikator tersimpan, tetapi berkas uraian SPM gagal diperbarui: new row violates row-level security policy.` Akar masalah: unggahan memakai `upsert: true`, sedangkan migrasi `202612010001` hanya membuat policy insert/update/delete tanpa policy **SELECT** (Supabase Storage memerlukannya untuk alur unggah) dan policy tulis memakai `spm_can('manage_indicators')`. Perbaikan: (1) migrasi `202612010001_indicator_dictionary_files.sql` ditulis ulang - policy **select untuk `public`** + **insert/update/delete untuk `authenticated`**; (2) kode **tidak lagi memakai `upsert`** - berkas baru selalu ditulis ke path `<id>/uraian-<stempel>.<ext>`, path baru disimpan ke DB dulu, berkas lama dihapus setelahnya (best-effort), dan berkas baru dibersihkan bila unggah/update path gagal; (3) `describeDictionaryError()` memetakan galat RLS ke saran menjalankan migrasi; (4) fake Supabase punya `storageState.uploadError` + tes kegagalan unggah. Verifikasi lokal: lint ok, test ok (**124 lolos**, 1 todo, 13 berkas), build ok (`dist/assets/index-DY2oZSYK.js` + `index-B9LIWdsB.css`). Sudah di-commit (`7711251`) & ter-deploy (run #50). **Patch SQL untuk database yang sudah berjalan (jalankan sekali di SQL Editor):**
  ```sql
  drop policy if exists "spm dictionary read" on storage.objects;
  create policy "spm dictionary read" on storage.objects
  for select to public using (bucket_id = 'spm-dictionaries');

  drop policy if exists "spm dictionary upload" on storage.objects;
  create policy "spm dictionary upload" on storage.objects
  for insert to authenticated with check (bucket_id = 'spm-dictionaries');

  drop policy if exists "spm dictionary update" on storage.objects;
  create policy "spm dictionary update" on storage.objects
  for update to authenticated
  using (bucket_id = 'spm-dictionaries')
  with check (bucket_id = 'spm-dictionaries');

  drop policy if exists "spm dictionary delete" on storage.objects;
  create policy "spm dictionary delete" on storage.objects
  for delete to authenticated using (bucket_id = 'spm-dictionaries');
  ```
- **Cara Perhitungan Uraian SPM per indikator (2026-12-01, BELUM di-commit & BELUM ter-deploy):** permintaan Direktur - setiap indikator punya **berkas PDF/foto** berisi uraian perhitungan. Fitur: kolom `indicators.dictionary_path` + `dictionary_updated_at` (migrasi `supabase/migrations/202612010001_indicator_dictionary_files.sql`, **wajib dijalankan pengguna sebelum deploy**), bucket publik Supabase Storage `spm-dictionaries` (maks 10 MB; PDF/JPG/PNG), unggah/ganti/hapus dari modal Tambah/Edit indikator, tombol `Uraian SPM` di baris Indikator SPM dan Input laporan, modal `src/components/dictionary/DictionaryFileModal.tsx` (iframe PDF / img foto + buka/unduh). Helper `dictionaryExtension`/`dictionaryFilePath`/`dictionaryUrl`/`dictionaryIsPdf`/`dictionaryFileName` di `src/lib/spm-data.ts`. Tes: **123 lolos**, 1 todo (13 berkas) - 3 kasus baru (unggah+simpan path, tolak berkas non-PDF/foto, tombol Uraian muncul/hilang + modal). Verifikasi lokal: lint ok, build ok (`dist/assets/index-DRrkRNr5.js` + `index-B9LIWdsB.css`). Tanpa commit/push/deploy.
- **Deploy (2026-11-18): Actions Deploy to GitHub Pages **run #46** (head `6e1382f`, conclusion `success`) - situs live menyajikan `assets/index-BNrkfi7-.js` + `assets/index-D8jLX-v0.css`; bundle memuat `Cetak Excel` 1x, `xl-kop` 2x, `FitToPage` 1x, `vnd.ms-excel` 1x, `sb_publishable_` 2x, `eyJ` 0x. Fitur cetak Excel semua unit sudah live. Tanpa migrasi DB.
- **Deploy (2026-11-18): Actions Deploy to GitHub Pages **run #47** (head `b04ba53`, conclusion `success`) - situs live menyajikan `assets/index-YxyGBL8e.js` + `assets/index-D8jLX-v0.css`; bundle memuat `Cetak Excel` 1x, `xl-head` 2x, `xl-kop` 0x, `xl-logo` 0x, `sb_publishable_` 2x, `eyJ` 0x (`data:image` 1x berasal dari supabase-js QR MFA, bukan helper Excel). Tanpa migrasi DB.
- **Deploy (2026-11-18): Actions Deploy to GitHub Pages **run #48** (head `31eb0c9`, conclusion `success`) - situs live menyajikan `assets/index-DsenxPJS.js` + `assets/index-B3H0iAYc.css`; bundle memuat `print-menu` 3x, `Cetak semua unit` 1x, `Pilih PDF atau Excel` 1x, `sb_publishable_` 2x, `eyJ` 0x; CSS memuat `.print-menu` 15x. Tanpa migrasi DB.
- **Deploy (2026-11-18): Actions Deploy to GitHub Pages **run #49** (head `3a8cee8`, conclusion `success`) - situs live menyajikan `assets/index-CrZdFRe1.js` + `assets/index-BL72dEQo.css`; bundle memuat `helper-print` 13x, `Cetak PDF` 3x, `ALAT BANTU PERHITUNGAN` 2x, `A4 portrait` 1x, `sb_publishable_` 2x, `eyJ` 0x; CSS memuat `helper-print` 16x + `body:has(.helper-print)` 2x. Tanpa migrasi DB.
- **Cetak PDF alat bantu perhitungan (2026-11-18):** permintaan Direktur - kartu **Alat bantu perhitungan** kini punya tombol **Cetak PDF** di `.helper-actions` (sebelah "Tutup", tampil juga untuk mode lihat-saja, `disabled` saat data masih dimuat). Alur: `printRequested` -> `useEffect` + `requestAnimationFrame` -> `window.print()` (pola sama dengan laporan). Blok cetak `.helper-print` di-**`createPortal` ke `document.body`** karena `.helper-modal` ber-`max-height` + tabel scroll (blok di dalam modal akan terpotong); blok **hanya dirender saat `printRequested`** agar teks ringkasan tidak duplikat di query tes. Isi: `ALAT BANTU PERHITUNGAN`, nama indikator, `unitName` + `periodLabel(periodStart)`, tabel baris terisi (`rowTouched`) dengan kolom NO / NAMA PASIEN / [RUANGAN] / TANGGAL / JAM atau TANGGAL DILAYANI / HASIL, ringkasan Sampel-Total-Rata-rata, dan `<style>@page { size: A4 portrait }</style>` (di dalam portal, jadi `@page` F4 landscape milik `ReportsPage.css` tidak terganggu). `@media print` di `InputReportPage.css`: `body:has(.helper-print) .app-frame { display: none !important }`. Keputusan pengguna: **tanpa kop/logo**, **nama pasien ikut dicetak**. Prop baru `unitName` dikirim `InputReportPage` (`selectedUnit?.name`). Tes: **119 lolos**, 1 todo (13 berkas) - `tests/InputReportPage.test.tsx` +1 kasus (spy `window.print`, HTML blok cetak ditangkap saat print: parent `BODY`, memuat indikator/nama pasien/hasil/ringkasan/`@page`, 1 baris data, blok hilang setelah print). Verifikasi lokal: lint ok, build ok (`dist/assets/index-BpJDJKM-.js` + `index-BL72dEQo.css`). Tanpa migrasi DB.
- **Tombol cetak semua unit digabung jadi menu (2026-11-18):** permintaan pengguna - dua tombol (**Cetak semua unit** + **Cetak Excel**) diganti **satu** tombol `Cetak semua unit` berupa `<details class="print-menu">`: klik membuka menu kecil berisi **Cetak PDF** (seluruh unit dalam satu PDF) dan **Cetak Excel** (`.xls`). Tanpa state JS baru - `printMenuRef` menutup menu (`open = false`) di awal `printAllUnits()`/`exportAllUnitsExcel()`; saat `allLoading` klik `<summary>` di-`preventDefault`. CSS baru ~15 baris (`.print-menu*`), mobile menu selebar tombol rata kiri. Tombol **Cetak PDF** unit terpilih tetap terpisah. Tes: **118 lolos**, 1 todo - tes cetak semua unit & Excel kini membuka menu dulu, plus assert menu tertutup setelah memilih (`open` true -> false). Verifikasi lokal: lint ok, build ok (`dist/assets/index-CS5fnW48.js` + `index-B3H0iAYc.css`). Tanpa migrasi DB.
- **Perbaikan Excel: kop dihapus (2026-11-18):** tangkapan layar pengguna setelah uji live = kop Excel berantakan ("The linked image cannot be displayed" + teks instansi terkurung di kolom B). Penyebab: Excel **tidak merender gambar data-URI** pada file HTML-`.xls`, dan kop/meta/tanda tangan memakai tabel sendiri sehingga ikut lebar kolom sheet (kolom A hanya 36 px). Keputusan pengguna: **kop dihapus untuk Excel**. `src/lib/spm-excel.ts`: `inlineLogo()` + blok kop dibuang (kop & logo hanya di PDF); judul, meta, dan tanda tangan kini **sel gabungan `colspan`** di atas kolom tabel laporan - judul selebar tabel, meta 2 sel dibagi di batas kolom terdekat 50% lebar, tanggal rata tengah di separuh kanan, 2 sel tanda tangan dengan nama bergaris bawah (`<u>`). Tes: **118 lolos**, 1 todo - `tests/ReportsPage.test.tsx` menolak `data:image`/`xl-kop` dan mengunci `colspan` judul (8), meta (3|5), tanda tangan (3|5). Verifikasi lokal: lint ok, build ok (`dist/assets/index-UEII0bCw.js`). Contoh berkas untuk cek manual sebelum deploy: `%TEMP%\spm-excel-preview.xls`.
- **Cetak Excel semua unit (2026-11-18):** permintaan Direktur - "Cetak semua unit" kini punya **dua opsi**: **Cetak semua unit** (PDF, perilaku lama) dan **Cetak Excel** (baru, ikon `FileSpreadsheet`, hanya untuk pemegang akses `crossunit` seperti tombol PDF-nya). Berkas Excel = **HTML ber-MIME `application/vnd.ms-excel`** (`.xls`, tanpa dependensi baru) yang dibangun `src/lib/spm-excel.ts` dari **DOM cetak `.report-print` mode `all`** (bukan data kedua). Helper mengonversi tiga blok `display:flex` yang diabaikan Excel jadi tabel: kop 3 kolom (logo di-inline jadi data-URI 100x100, identitas per `<div>`), meta 1 baris, tanda tangan 2 kolom dengan tanggal di atas kolom kanan; `colgroup` persen -> atribut `width` px (x9), judul unit & warna status diberi gaya inline, `@page` F4 landscape + `<x:FitToPage>` agar kolom tidak terpotong. Alur: `prepareAllUnits()` (memuat `fetchAllUnitsData` + `setPrintMode('all')`) lalu `setExcelFile(nama)` -> `useEffect` + `requestAnimationFrame` memanggil `exportPrintBlockAsExcel(printRef.current, nama)` **tanpa** `window.print`. Nama berkas: `Laporan-SPM-Semua-Unit-<Bulanan/Triwulan-I-IV/Tahunan>-<tahun>.xls`. Tes: **118 lolos**, 1 todo (13 berkas) - `tests/ReportsPage.test.tsx` +1 kasus (blob `.xls` memuat kop/meta/tanda tangan + tabel semua unit, struktur hasil di-parse ulang, `window.print` tidak terpanggil). Verifikasi lokal: lint ok, build ok (`dist/assets/index-DnfbW3QT.js` + `index-D8jLX-v0.css`). Tanpa migrasi DB. **Batas:** lebar kolom Excel mirip tapi tidak identik PDF; Excel menampilkan sekali peringatan "format file berbeda" (pilih Yes, lalu Enable Editing bila Protected View) dan tampilan akhir perlu dicek pengguna di Excel. Sudah di-commit (`6e1382f`), di-push, & ter-deploy (run #46).
- **Perapian dokumentasi (2026-11-18):** entri 2026-11-11 yang masih tertulis "Belum di-commit" diperbarui menjadi sudah di-commit/di-push/ter-deploy (`a98e86d`, `fbc5b1e`, `47f098f`, run #45), dua baris "Kondisi repo" ganda digabung menjadi satu, dan catatan "deploy Actions belum dijalankan" pada `7c5f33b` dikoreksi (sudah ter-deploy run #37). Tanpa perubahan kode; lint/test/build tidak dijalankan ulang.
- **Label tanda tangan unit terpilih (2026-11-11):** di modal cetak unit terpilih, label "Pengumpul Data" dihapus - fieldset kini **"Kepala Ruangan"** dengan field **"Nama kepala ruangan"** (fieldset "Mengetahui � Kepala Instalasi" tetap). Blok tanda tangan cetak ikut menampilkan **Kepala Ruangan** saja di kolom kanan (baris kosong tetap dijaga agar nama sejajar dengan kolom kiri). Nilai tetap disimpan di `collectorName`/`collectorNip` agar localStorage `spm-report-signatures` lama tetap terbaca. Tes tetap **117 lolos**, 1 todo. Verifikasi lokal: lint ok, build ok (`dist/assets/index-CoVu4VXF.js`). Sudah di-commit (`47f098f`), di-push, & ter-deploy (run #45).
- **Deploy (2026-11-11): Actions Deploy to GitHub Pages **run #45** (head `47f098f`, conclusion `success`) - situs live menyajikan `assets/index-Dx31gOn3.js` + `assets/index-D8jLX-v0.css`; bundle memuat `Kepala Ruangan` 4x, `Pengumpul Data` 0x, `sb_publishable_` 2x, `eyJ` 0x. Tanpa migrasi DB.
- **Kolom Status di cetak unit terpilih (2026-11-11):** dokumen cetak **Cetak PDF (unit terpilih saja)** kini juga punya kolom **Status** seperti cetak semua unit. `ReportsPage` menambah helper `getMonthlyStatus`/`getPeriodStatus` (bulanan = bulan terpilih; triwulan/tahunan = gabungan bulan via `aggregatePeriodEntry`), kolom Status di `thead`/`tbody` + `colgroup` disamakan pola tabel semua unit (Tercapai hijau / Tidak tercapai merah / Tercatat / Belum diisi / Tanpa standar). Tes: **117 lolos**, 1 todo - `tests/ReportsPage.test.tsx` mengunci kolom Status (gabungan triwulan & bulan terpilih). Fake Supabase kini mengimplementasikan `.or()` (filter `is.null`/`eq`/`in`) agar `loadIndicators(unitId)` benar-benar tersaring per unit. Verifikasi lokal: lint ok, build ok (`dist/assets/index-GC0rEzF0.js`). Sudah di-commit (`a98e86d`), di-push, & ter-deploy (run #45).
- **Perapian teks halaman Input laporan (2026-11-10):** keluhan pengguna = terlalu banyak teks berulang (paragraf pengantar di bawah judul + callout arahan tepat di atas tabel). Perbaikan: paragraf `<p>` di `.input-heading` **dihapus** (judul "Laporan SPM" kini langsung diikuti kontrol unit/periode), dan satu callout `.input-help` dipertahankan dengan kalimat lebih ringkas (`Jumlah` = bagian yang dihitung, `Total` = pembanding; baris Jumlah/Nilai akhir cukup satu angka; Teks bebas diketik langsung). Tidak ada perubahan logika/tes; tes tetap **115 lolos**, 1 todo. Verifikasi lokal: lint ok, build ok (`dist/assets/index-D1TDF0DX.js`). Sudah di-commit (`fbc5b1e`), di-push, & ter-deploy (run #45).
- **Pekerjaan terbaru (2026-11-10): input 0 dihitung sebagai capaian 0 (bukan "Belum dihitung").** Permintaan pengguna: bila Jumlah dan Total diisi 0, kolom Capaian di *Input laporan* harus menampilkan **0 %** (sebelumnya "Belum dihitung"). Perubahan: `achievement()` (`src/lib/spm-achievement.ts`) kini mengembalikan **0** bila `numerator === 0` dan `denominator === 0` (rumus persentase/rata-rata/skala); denominator 0 dengan numerator > 0 tetap `null` (tidak terdefinisi). `aggregatePeriodEntry()` ikut mempertahankan entri 0/0 (dulu dilewati) agar rekap triwulan/tahunan & cetak menampilkan 0. `InputReportPage.getAchievement` dan `ReportsPage.getAchievement` kini memakai helper bersama `achievement()`/`formatAchievement()` (tidak ada rumus lokal lagi); sel Numerator/Denominator di Rekap & cetak memakai `?? '-'` sehingga angka 0 tampil (dulu `|| '-'` menyembunyikannya). Tes: **115 lolos**, 1 todo (13 berkas) - tambah kasus 0/0 di `tests/spm-achievement.test.ts` (termasuk agregasi) dan `tests/InputReportPage.test.tsx` (UI menampilkan `0 %`). Verifikasi lokal: lint ok, build ok (`dist/assets/index-DaWXW-MJ.js` + `index-D8jLX-v0.css`). Tanpa migrasi DB.
- **Deploy (2026-11-10): Actions Deploy to GitHub Pages **run #44** (head `07761e2`, conclusion `success`) - situs live menyajikan `assets/index-BBDy51UV.js` + `assets/index-D8jLX-v0.css`; bundle memuat `sb_publishable_` 2x, `eyJ` 0x. Tanpa migrasi DB.
- **Deploy Tahap 2 (2026-11-10):** Actions Deploy to GitHub Pages **run #43** (head `2ebf709`, conclusion `success`) - situs live menyajikan `assets/index-DXipIru-.js` + `assets/index-D8jLX-v0.css`; bundle memuat `report-print-unit-title`, CSS memuat `is-baik` + `#1a7f37` (status Tercapai hijau), `sb_publishable_` 2x, `eyJ` 0x.
- **Pekerjaan terbaru - Tahap 2 (commit `2ebf709`, 2026-11-10): cetak semua unit jadi satu tabel + judul unit + status (permintaan Direktur poin 1 & 3).** `ReportsPage` mode `printMode === 'all'` merender **satu `table.report-print-all-table`**: setiap unit diawali **baris judul unit `colSpan` penuh** (`.report-print-unit-title`, nama unit, nomor urut ulang) lalu **baris header kolom diulang per unit** (`.report-print-unit-head`), tanpa kolom Unit dan **tanpa `rowSpan`** (keputusan 2026-11-10: `rowSpan` membuat Chromium mendorong blok unit ke halaman berikutnya sehingga kop terpisah dari tabel); unit tanpa indikator = baris "Belum ada indikator". Kolom **Status** paling kanan memakai `indicatorResult` (Tercapai **hijau** `#1a7f37` / Tidak tercapai merah / Tercatat / Belum diisi / Tanpa standar); status triwulan/tahunan memakai `aggregatePeriodEntry()` (jumlah numerator & denominator entri tiap bulan lalu hitung ulang). CSS: `.report-print-unit`/`break-before: page` dihapus, `.report-print-unit-title`/`.report-print-unit-head` diberi `break-after: avoid` agar tak terpisah dari datanya; keterangan tombol "Semua unit dalam satu tabel". Tes: **112 lolos**, 1 todo (13 berkas) - `tests/ReportsPage.test.tsx` mengunci urutan judul unit -> header -> data, tanpa `rowspan`, status `is-baik`, dan status triwulan gabungan; `aggregatePeriodEntry` diuji di `tests/spm-achievement.test.ts`; fake Supabase mendukung `gte`/`lte`. Verifikasi lokal: lint ok, build ok (`dist/assets/index-dx83q74F.js` + `index-D8jLX-v0.css`). Tanpa migrasi baru. **Pengguna 2026-11-10 mengonfirmasi hasil cetak: kop+judul+tabel menyatu di halaman 1 dan Tercapai berwarna hijau.**
- **Deploy Tahap 1 (2026-11-10):** Actions Deploy to GitHub Pages **run #42** (head `f3eaf8e`, conclusion `success`) - situs live menyajikan `assets/index-Dm_iU2fn.js` + `assets/index-DoJuZlXl.css`; bundle memuat teks `unit Anda` (kode scoping baru), `sb_publishable_` 2x, `eyJ` 0x. Migrasi `202611100001_scope_read_by_unit.sql` sudah dijalankan pengguna 2026-11-10.
- **Pekerjaan terbaru - Tahap 1 (commit `f3eaf8e`, 2026-11-10): pembatasan baca per unit (permintaan Direktur poin 2).** `officer`/`unit_head` kini hanya melihat unit yang dipegang; `leadership`/`admin`/pemegang `view_all_reports`/`manage_users` tetap semua unit. Perubahan: `DashboardPage` kembali memakai `loadProfile` + `scopedUnitIds` (Ringkasan ter-scope), `InputReportPage` hanya menampilkan unit yang dipegang di dropdown (unit lain disembunyikan), dan migrasi baru `supabase/migrations/202611100001_scope_read_by_unit.sql` membatasi RLS SELECT `reports`/`report_entries`/`indicators` ke unit scope (kecuali izin lintas unit). Tes: **106 lolos**, 1 todo (12 berkas) - tambah kasus scoping Ringkasan (officer vs pimpinan) dan dropdown Input. Verifikasi lokal: lint ok, build ok (`dist/assets/index-Cnz710YT.js`). **Migrasi sudah dijalankan pengguna 2026-11-10** dan pembatasan unit sudah dicek berhasil di aplikasi. Tahap 2 (cetak semua unit satu tabel + kolom status) sudah dikerjakan - lihat entri Tahap 2.
- **Kondisi repo (2026-11-18):** HEAD **`7a9483d`** (*Record deploy run 45 in PROGRESS*) � `main` sinkron dengan `origin/main`, working tree bersih; deploy terakhir run #45.
- **Commit `cfdf73f` (alat bantu perhitungan):** ? **sudah di-commit, di-push, & ter-deploy** (run #39). Working tree **bersih**. Commit `cfdf73f` membawa fitur **alat bantu perhitungan** (20 berkas: +898/-60).
- **Deploy terakhir terverifikasi:** Actions ? Deploy to GitHub Pages **run #40** (head `b48b167`, conclusion `success`, 2026-11-05) � menyajikan `assets/index-CA3eK6rB.js` + `assets/index-DoJuZlXl.css`; bundle memuat `Tercapai`/`Tidak tercapai` **0� `Memenuhi`** & **0� `Di bawah standar`**, **2� `sb_publishable_`**, **0� `eyJ`**. Sebelumnya run #39 (`cfdf73f`), #38 (`7f37590`), #37 (`7c5f33b`).
- **Deploy terbaru (2026-11-09):** Actions Deploy to GitHub Pages **run #41** (head `83fee4f`, conclusion `success`) � hanya pembaruan dokumentasi; situs live tetap menyajikan `assets/index-CA3eK6rB.js` + `assets/index-DoJuZlXl.css` karena isi kode tidak berubah.
- **Verifikasi terakhir (2026-11-05, commit `cfdf73f`):** `npm run lint` ?, `npx vitest run --no-file-parallelism` ? (**103 lolos**, 1 todo, **12 berkas**), `npm run build` ? (`dist/assets/index-DoJuZlXl.css` + `index-CZ3CDaa6.js`). Migrasi keamanan, `free_text`, serta `202611050001` + `202611050002` (alat bantu perhitungan) **sudah dijalankan pengguna** (konfirmasi 2026-11-09).
- **Pekerjaan terbaru ? SUDAH di-commit (`7c5f33b`, 2026-11-02/03): (1) Rekap lintas unit dirapikan** ? `unitFilter` satu-satunya penentu unit, mode Semua unit = tabel datar "Indikator per unit", pilih unit ? detail unit, tombol Tutup; tes `tests/CrossUnitPage.test.tsx`. **(2) Rumus capaian "Teks bebas" (`free_text`)** ? migrasi `202611020001` (kolom `result_text`, check `free_text`, audit), helper `entryAchievementText()`/`entryHasValue()`, UI Input/Rekap/lintas unit/notifikasi/Ringkasan/audit. **(3) Tampilan Pimpinan (`simple_view`)** ? izin per akun ? dua menu (Ringkasan + Rekap lintas unit), admin & pratinjau tetap semua halaman; `DashboardPage` panel "Capaian indikator per unit"; `UsersPage` checkbox izin + kunci izin lain. **(4) Pemilih "Rumus capaian" mudah dipahami** ? `src/lib/spm-calculation.ts`, kartu radio berbahasa awam + pratinjau + kotak pembeda Jumlah vs Nilai akhir; Input memakai JUMLAH (PEMBILANG)/TOTAL (PENYEBUT).
- **Pekerjaan sebelumnya:** perbaikan bug Edit indikator + toolbar `f1c7c9b` (run #36), cetak semua unit multi-halaman `62cfdf5` (run #35), Ringkasan semua unit `ef4dfc4` (run #34), topbar/routing/menu pengguna `30c706d`+`573dae1` (run #33).
- **Pekerjaan terbaru (SUDAH DI-COMMIT `cfdf73f` & TER-DEPLOY run #39, 2026-11-05): alat bantu perhitungan per indikator.** Indikator ber-`helper_kind` kini punya tombol **Alat bantu** di *Input laporan* (hanya unit pemilik, periode terbuka atau `edit_locked_periods`). Dua jenis: `time_span` (jam mulai/selesai ? menit, atau jam bila `unit_label = 'jam'`) dan `date_span` (tanggal daftar/dilayani ? hari, plus kolom **Ruangan**). Modal mencatat data pasien (nama, tanggal, jam/tanggal selesai, catatan), 15 baris + scroll, ringkasan pasien/total/rata-rata; simpan mengganti seluruh record `(report_id, indicator_id)` lalu meng-upsert `report_entries` (`numerator` = total, `denominator` = jumlah pasien). Migrasi: `supabase/migrations/202611050001_indicator_helper_records.sql` dan `202611050002_indicator_helper_min_sample.sql` (**sudah dijalankan pengguna** 2026-11-09). Kode: `src/lib/spm-helper.ts`, `src/features/reports/HelperRecordsModal.tsx`, field **Alat bantu perhitungan** di `IndicatorsPage` (hanya untuk rumus Rata-rata), badge "alat bantu" di Input. **Perbaikan bug:** sebelumnya `onSaved()` memicu reload seluruh tabel dan menghapus ketikan baris lain; kini `HelperSaveResult` dikembalikan dan hanya baris indikator diperbarui lokal. Tes: `tests/spm-helper.test.ts` (11), `InputReportPage` (+7 kasus termasuk regresi pemeliharaan ketikan baris lain), `IndicatorsPage` (+2 kasus) ? **103 lolos, 1 todo** (12 berkas). **Perbaikan 2026-11-05:** total & rata-rata alat bantu kini dibulatkan 2 desimal (`roundHelperValue`) ? sebelumnya total jam desimal berulang tersimpan mentah ke numerator. Verifikasi: lint ?, build ? (`dist/assets/index-DoJuZlXl.css` + `index-CZ3CDaa6.js`).
- **Alat bantu perhitungan - SUDAH DIUJI PENGGUNA (2026-11-10) dan berjalan:** pengguna menguji alat bantu pada indikator dan hasilnya normal (simpan record pasien, total/rata-rata masuk ke `report_entries`, baris lain tidak hilang). Tidak ada bug baru yang dilaporkan; tidak ada perubahan kode. Indikator lain tetap bisa dipasangi alat bantu kapan saja (FARM-01/02, IGD-05, LAB-01, RM-03/04, AMB-02/03, JNZ-01, RAD-01) - cukup Edit indikator > pilih jenis Alat bantu (hanya untuk rumus Rata-rata).
- **Menunggu dari pengguna (uji fungsional manual setelah deploy):** (1) login **Kepala Instalasi** (`unit_head`) ? Indikator SPM hanya unitnya (+ global); (2) **Tampilan Pimpinan**: admin centang izin pada profil Direktur ? Direktur login ulang ? hanya **Ringkasan + Rekap lintas unit**; (3) **Teks bebas**: tambah indikator `free_text` ? Input ? ketik capaian teks ? simpan ? cek Rekap lintas unit (**Tercatat**), cetak, audit; (4) **akun tanpa profil / nonaktif** ? ditolak dengan pesan yang sesuai; (5) input periode masa depan ? hanya-baca.
- **Langkah berikutnya:** tidak ada pekerjaan kode yang menggantung; situs live sudah memuat semua perubahan (run #45). Yang tersisa hanya uji manual di atas bila pengguna ingin memastikannya.
- **Label peran (tampilan):** `unit_head` ? **Kepala Instalasi**, `officer` ? **Kepala Ruangan** (`553ba4a`) ? **sudah ter-deploy** (run #31+). Kode peran di DB tidak berubah.
- **Perbaikan bug izin akses?menu (`ab06e73`) ? sudah ter-deploy** (run #32+): izin akses kini **menggerakkan menu** (`allowedPages(role, permissions, isPreview)` di `src/lib/access.ts`) + `edit_locked_periods` di `InputReportPage` + tes `tests/access.test.ts`.
- **Pekerjaan topbar/routing SUDAH di-commit, di-push, & ter-deploy (`30c706d`+`573dae1`, run #33):** (1) **routing hash** agar tombol Back/Forward menelusuri menu lalu kembali ke layar login ? `src/lib/routes.ts`, `src/lib/router.tsx`, `src/lib/routerContext.ts`, `main.tsx`, `AuthGate.tsx`, `App.tsx`; (2) **sidebar menetap** di desktop + hanya konten kanan bergulir (`AppShell.css`); (3) **menu pengguna** dipindah ke topbar dengan badge nama peran (hijau muda), avatar, dan nama dari `profiles.full_name`, dropdown **Log Out** (`src/components/layout/UserMenu.tsx`/`.css`, `AuthContext.fullName`). Penyesuaian lanjutan: **notifikasi paling kanan**, label `SESI AKTIF` dihapus (pill kini hanya `MODE PRATINJAU`), badge teks `Role` dihapus, blok `Sesi terlindungi / Pengguna terautentikasi` dihapus, **chip avatar+nama diberi garis 3D** dengan jarak presisi (**8px** antar aksi, 10px peran?chip, 9px dalam chip), tombol notifikasi 36?36 dibuat **bulatan 3D** seragam, dan dropdown **beranimasi** (panel meluncur turun dari avatar + item Log Out menyusul, hanya transform/opacity, dimatikan saat `prefers-reduced-motion`). Verifikasi lokal: lint ? (tanpa warning), `npm test` ? (**56 lolos**, 1 todo), `npm run build` ? (`index-BHVZOD8u.js` + `index-DBTFti1m.css`).

- **Ringkasan = menu monitoring semua unit (`DashboardPage`) ? SUDAH di-commit, di-push, & ter-deploy (`ef4dfc4`, run #34; ikut run #35) (2026-10-16):** semua pengguna (termasuk `officer`/`unit_head`) kini melihat **semua unit** di Ringkasan. Scope unit dihapus dari `DashboardPage` (tidak lagi memakai `loadProfile`/`scopedUnitIds`) ? tanpa perubahan DB (RLS baca lintas unit sudah ada). Verifikasi lokal: lint ? (tanpa warning), `npm test` ? (**56 lolos**, 1 todo), `npm run build` ? (`index-B8kGQ4ip.js` + `index-DBTFti1m.css`).

- **Perbaikan cetak "Cetak semua unit" terpotong 1 halaman ? SUDAH di-commit, di-push, & ter-deploy (`62cfdf5`, run #35) (2026-10-16):** akar masalah = aturan sidebar menetap `@media (min-width: 681px)` (`.app-frame{height:100vh;overflow:hidden}`, `.main-column{height:100vh}`, `.page-content{overflow-y:auto}`) ikut berlaku di media cetak dan **tidak** di-reset oleh blok `@media print` lama ? hasil cetak terpotong setinggi 1 viewport halaman. Perbaikan di `ReportsPage.css`: kontainer layout diberi `height:auto`/`overflow:visible` di blok print. Verifikasi harness headless: 1 ? 9 halaman. Lokal: lint ?, `npm test` ? (56 lolos, 1 todo), `npm run build` ? (`index-C75_m8ZO.css` + `index-qM3EKnoF.js`).

- **Tombol "Tambah indikator" dipindah ke baris toolbar ? SELESAI DIVERIFIKASI & TER-DEPLOY (commit `f1c7c9b`, run #36) (2026-10-16):** permintaan pengguna = perbaiki posisi tombol "Tambah indikator" di halaman **Indikator SPM** karena setelah kartu/filter "Rumus capaian" dihapus, tombol di pojok kanan-atas judul terlihat "kurang pas". Keputusan pengguna (dikonfirmasi): pindah ke **baris toolbar** (pilihan 1 dari 3), mengikuti pola halaman **Unit & pengguna**. Perubahan: `IndicatorsPage.tsx` (tombol dihapus dari `.indicators-heading`, ditambahkan di `.indicator-toolbar` **setelah** `.indicator-result-count`, dengan `disabled={saving}`), `IndicatorsPage.css` (`.indicator-toolbar` + `flex-wrap: wrap`; di = 800px `.indicator-toolbar .primary-button { flex: 1 1 100%; justify-content: center }`). Verifikasi geometri headless (harness `indicators-fixed-measure.html` + CSS hasil build `index-akR9hb8Y.css`): desktop 1440 ? tombol `x=1246, y=304, right=1382` (sebaris toolbar, **rata kanan tepat** dengan tepi tabel, 9px dari penghitung); sempit 480 ? tombol **penuh lebar** (`w=480`) di baris sendiri, toolbar membungkus rapi tanpa meluber. Lokal: lint ? (tanpa warning), `npm test` ? (naik ke **59 lolos**, 1 todo), `npm run build` ? (`index-akR9hb8Y.css` + `index-DDBGeHFt.js`). Tanpa perubahan DB.

## Audit Keamanan & Perbaikan Bug (2026-11-03) ? SUDAH DI-COMMIT (`7f37590`)

**Tahap 1 ? akun tanpa profil:** `AuthGate.tsx` kini menolak akun Supabase Auth yang tidak punya baris `profiles` dengan pesan "Akun Anda belum terdaftar di sistem profil. Hubungi administrator." lalu `signOut()`.

**Tahap 2 ? `profiles.active` ditegakkan di database:**
- `supabase/migrations/202610110003_profiles_active.sql` (file yang sebelumnya hilang) dibuat idempoten: menambah kolom `active` bila belum ada, mengisi `true` untuk nilai kosong, lalu `default true` + `not null`.
- `supabase/migrations/202611030001_enforce_active_profiles.sql` mengganti helper `spm_current_role`, `spm_current_unit`, `spm_can`, dan `spm_current_units` agar hanya membaca profil `active`. Akun nonaktif langsung kehilangan izin/unit pada query RLS berikutnya, meskipun sesi JWT lama masih valid.

**Tahap 3 ? input periode masa depan diblokir:**
- `supabase/migrations/202611030002_block_future_period_entries.sql`: `spm_ensure_periods()` hanya membuat periode **sampai bulan berjalan** (tidak lagi Jan?Des); policy insert `reports`/`report_entries` dan update `report_entries` menambah syarat `period_start <= date_trunc('month', current_date)::date` untuk semua jalur, termasuk `edit_locked_periods`.
- `InputReportPage.tsx` menandai `isFuture` sebagai hanya-baca (badge "Periode belum berjalan", input & tombol simpan nonaktif).
- `loadPeriods()` menyaring periode setelah bulan berjalan, sehingga periode masa depan lama yang masih `open` di DB tidak lagi tampil di Ringkasan, Input, Rekap, Periode, maupun notifikasi.
- Tes regresi `tests/InputReportPage.test.tsx` memastikan periode masa depan tidak muncul di pilihan periode.

**Temuan manual yang masih disarankan:** nonaktifkan **Public Signup** di Supabase Auth. Izin `manage_users` memang memberi akses penuh ke profil (termasuk mengubah peran sendiri) ? ini konsekuensi desain izin admin, bukan eskalasi tanpa izin.

**Status migrasi:** tiga migrasi di atas **sudah dijalankan pengguna** pada 2026-11-03. Kode & dokumen sudah di-commit pada `7f37590` (2026-11-03) dan sudah di-push.

**Verifikasi repo setelah patch:** `npm run lint` ?, `npx vitest run --no-file-parallelism` ? (**81 lolos**, 1 todo, **11 berkas**), `npm run build` ? (`dist/assets/index-DcfuCKcG.css` + `index-CP9s9XvA.js`).

## Tugas Tampilan Pimpinan / `simple_view` (2026-11-02) ? SUDAH DI-COMMIT (`7c5f33b`)

**Permintaan pengguna:** akun Direktur hanya perlu **dua menu: Ringkasan dan Rekap lintas unit**; menu lain tidak perlu tampil. Ringkasan langsung menampilkan semua indikator SPM dan capaiannya, dengan pemilih periode dan pencarian.

**Keputusan pengguna (dikonfirmasi):** pendekatan **izin per akun `simple_view`** (?Tampilan Pimpinan (Ringkasan + Rekap lintas unit)?); isi Ringkasan = kartu metrik + progres unit + tabel capaian indikator per unit; notifikasi tetap tampil.

**Perubahan:**
- **`src/lib/access.ts`:** `isSimpleView(role, permissions, isPreview)` baru; `allowedPages` ? pratinjau = semua halaman, `admin` = semua halaman, `simple_view` = `['dashboard', 'crossunit']`. **Admin & pratinjau sengaja tidak bisa terkunci.**
- **`src/features/users/UsersPage.tsx` + `.css`:** izin `simple_view` di `rolePermissions`/`permissionLabels`; saat dicentang, `view_dashboard` dipaksa `true` dan checkbox izin lain dinonaktifkan + catatan; gaya `.permission-item-wide`, `.permission-note`, dan checkbox disabled.
- **`src/lib/spm-achievement.ts`:** helper bersama `indicatorResult(indicator, entry)` + tipe `IndicatorResultTone`/`IndicatorResult`/`IndicatorResultIndicator`; status `Tercapai`/`Tidak tercapai` (label pengguna 2026-11-05, sebelumnya `Memenuhi`/`Di bawah standar`)/`Tercatat`/`Belum diisi`/`Tanpa standar`.
- **`src/features/reports/CrossUnitPage.tsx`:** menghapus fungsi lokal `indicatorResult`, kini memakai helper bersama (tidak ada duplikasi aturan status).
- **`src/features/dashboard/DashboardPage.tsx` + `.css`:** mode `simple_view` dengan panel **"Capaian indikator per unit"** (Indikator/Unit/Standar/Capaian/Status), pencarian, dan pemilih periode; indikator global diulang per unit. Tombol Input, panel "Perlu perhatian"/"Data terbaru", dan callout Rekap disembunyikan.
- **Tes:** `tests/DashboardPage.test.tsx` (baru, 3 tes: tabel semua indikator + status, pencarian, dashboard lama tetap), `tests/access.test.ts` (+kasus simple_view hanya `dashboard` + `crossunit`, admin/pratinjau), `tests/UsersPage.test.tsx` (+izin tersimpan, izin lain terkunci, `view_dashboard` dipaksa) dengan mock Supabase stabil.

**Verifikasi repo:** `npm run lint` ?, `npx vitest run --no-file-parallelism` ? (**80 lolos**, 1 todo, **11 berkas**), `npm run build` ? (`dist/assets/index-BR5N6HHE.css` + `index-C1WWT-TF.js`). **Tanpa perubahan DB/migrasi.**

**Langkah berikutnya:** admin membuka **Unit & pengguna** ? Edit profil Direktur (Ns. Achmad Fauzan) ? centang **Tampilan Pimpinan** ? simpan; Direktur **login ulang** agar menu **Ringkasan + Rekap lintas unit** berlaku. Kode sudah di-commit, di-push, & ter-deploy (`7c5f33b`, run #37).

## Tugas rumus capaian "Teks bebas" / `free_text` (2026-11-02) ? SUDAH DI-COMMIT (`7c5f33b`)

**Permintaan pengguna:** indikator yang capaiannya berupa kata/keterangan (mis. **Biru**, **Hijau**, **Merah**) tidak cocok dengan rumus angka yang ada; perlu pilihan capaian yang diketik bebas.

**Perubahan:**
- **Migrasi baru `supabase/migrations/202611020001_allow_free_text_calculation.sql`:** tambah kolom `report_entries.result_text text`; nilai `'free_text'` pada check `indicators.calculation_method`; `spm_audit_entry_change` menyertakan `result_text` (old/new). `supabase/setup/01_repair_direct_entry_audit.sql` ikut diperbarui. **Migrasi sudah dijalankan pengguna** (2026-11-03).
- **`src/lib/spm-calculation.ts`:** pilihan keenam **Teks bebas (capaian diketik)** (nama, penjelasan, contoh "Capaian Proper: Biru", pratinjau "Ketik capaian: Biru ? Biru").
- **`src/lib/spm-achievement.ts`:** `achievement()` ? `null` untuk `free_text`; `achievementUnit()` ? `''`; helper baru **`entryAchievementText()`** dan **`entryHasValue()`** (terisi bila `result_text` tidak kosong) dipakai lintas halaman.
- **`src/lib/spm-data.ts` / `src/data/sample-indicators.ts`:** tipe `calculation_method` + `SpmReportEntry.result_text` + `IndicatorEntry.resultText`.
- **`src/features/indicators/IndicatorsPage.tsx`:** kartu rumus keenam; saat `free_text` tidak menampilkan "Satuan hasil" dan menyimpan `unit_label: ''`.
- **`src/features/reports/InputReportPage.tsx`:** baris `free_text` memakai input **teks** Capaian; kolom Jumlah/Total `?`; simpan `result_text` (numerator/denominator `null`); hitungan terisi memakai `result_text`.
- **`src/features/reports/CrossUnitPage.tsx`:** capaian teks tampil **Tercatat** (tone netral), tidak masuk rasio kepatuhan; tetap tampil di tabel "Indikator per unit" dan detail.
- **`src/features/reports/ReportsPage.tsx`:** `result_text` dibaca di Rekap & cetak; kolom Capaian mencetak teks, N/D `-`.
- **`src/components/layout/NotificationBell.tsx`:** `entryHasValue()` untuk kelengkapan; indikator teks dilewati dari penilaian standar.
- **`src/features/dashboard/DashboardPage.tsx`:** `entryHasValue()` untuk kelengkapan unit.
- **`src/features/audit/AuditPage.tsx`:** label `result_text` ? "Capaian teks".
- **Tes:** `tests/InputReportPage.test.tsx` (baru ? simpan teks ke `result_text`), `tests/spm-achievement.test.ts` (+1 tes teks bebas), `tests/CrossUnitPage.test.tsx` (+1 tes Tercatat), `tests/IndicatorsPage.test.tsx` (+1 tes simpan `free_text`), fake Supabase diperluas (`upsert`, filter `.in()`, tabel periode/laporan/entri).

**Verifikasi repo:** `npm run lint` ? (tanpa warning), `npm test` ? (**73 lolos**, 1 todo, 10 berkas), `npm run build` ? (`dist/assets/index-xq4CxqQL.css` + `index-BjPYc7wG.js`). Build sempat gagal karena `fetchAllUnitsData` belum menyeleksi `result_text` ? sudah diperbaiki.

**Langkah berikutnya:** migrasi `202611020001_allow_free_text_calculation.sql` sudah dijalankan; uji manual: Indikator SPM ? Tambah ? pilih **Teks bebas** ? simpan; Input Laporan ? ketik capaian teks ? simpan; cek Rekap lintas unit (Tercatat), cetak, notifikasi, audit. Kode sudah di-commit, di-push, & ter-deploy (`7c5f33b`, run #37).

## Tugas perbedaan "Jumlah" vs "Nilai akhir" (2026-11-02) ? SUDAH DI-COMMIT (`7c5f33b`)

**Laporan pengguna (via tangkapan layar):** masih bingung membedakan pilihan **"Jumlah saja"** dan **"Nilai langsung"** ? keduanya sama-sama diisi satu angka dan tidak dihitung, sehingga terasa identik.

**Keputusan pengguna:** Opsi **A ? pertajam nama & penjelasan** (bukan menggabungkan pilihan); data lama tidak diubah.

**Perubahan:**
- `src/lib/spm-calculation.ts`: `numerator` ? nama **Jumlah (hitung banyaknya)** (deskripsi: menghitung banyaknya orang/benda/kejadian; contoh "12 orang dilatih ? 12 orang"); `direct` ? nama **Nilai akhir (skor/angka jadi)** (deskripsi: mencatat skor/nilai yang sudah ditetapkan dari penilaian/pengukuran; contoh "Skor audit = 92"). Field `contrast` baru untuk keduanya; pratinjau diubah menjadi "Hitung banyaknya: 12 ? 12 orang" dan "Salin nilai akhir: 92 ? 92 skor" (kata "langsung" dihapus agar tidak menyamakan keduanya).
- `src/features/indicators/IndicatorsPage.tsx` + `.css`: saat pilihan **Jumlah** atau **Nilai akhir** aktif, kotak kuning `.calculation-compare` muncul tepat di bawah daftar kartu berisi pembeda eksplisit dan saran pilihan alternatif.
- `src/features/reports/InputReportPage.tsx`: teks header & bantuan memakai nama baru; badge rumus per indikator otomatis ikut berubah.
- Tes: `tests/spm-calculation.test.ts` diperbarui (nama & pratinjau baru, +1 tes pembeda); `tests/IndicatorsPage.test.tsx` diperbarui (nama kartu baru + verifikasi kotak pembeda muncul untuk kedua pilihan). **64 lolos, 1 todo.**

**Tanpa perubahan DB/migrasi** ? nilai tersimpan tetap `numerator`/`direct`.

**Verifikasi repo:** `npm run lint` ? (tanpa warning), `npm test` ? (**64 lolos**, 1 todo, 8 berkas), `npm run build` ? (`dist/assets/index-DesW1Mtx.css` + `index-BLayS8mX.js`).

**Langkah berikutnya:** sudah di-commit (`7c5f33b`). Uji manual: Indikator SPM ? Tambah/Edit ? pilih **Jumlah** (kotak pembeda menyarankan Nilai akhir bila isinya skor) dan sebaliknya ? simpan; cek badge di Input Laporan.

## Tugas pemilih "Rumus capaian" lebih mudah dipahami (2026-11-02) ? SUDAH DI-COMMIT (`7c5f33b`)

**Permintaan pengguna:** saat menambah indikator, pilihan **Rumus capaian** membingungkan ? pengguna tidak tahu arti rumusnya dan rumus mana yang harus dipilih untuk indikator yang dimasukkan. Diharapkan tampilannya lebih mudah dipahami.

**Keputusan pengguna (dikonfirmasi via pertanyaan):** (1) bentuk tampilan = **kartu pilihan + penjelasan + contoh** (bukan dropdown teknis); (2) sekaligus perjelas istilah **Numerator/Denominator** di halaman **Input Laporan**.

**Perubahan:**
- **`src/lib/spm-calculation.ts` (baru):** sumber teks tunggal untuk 5 rumus ? `calculationOptions` (nama awam, ringkasan, deskripsi, contoh, panduan, `inputHint`, placeholder satuan, angka contoh), `calculationOption()`, `calculationName()`, dan `calculationPreview()` yang menghitung pratinjau lewat `achievement()`/`formatAchievement()` agar konsisten dengan capaian sebenarnya.
- **`src/features/indicators/IndicatorsPage.tsx`:** dropdown teknis diganti `fieldset` berisi 5 **kartu radio** (**Persentase (%)**, **Rata-rata**, **Rasio per 1.000**, **Jumlah saja**, **Nilai langsung**), panduan `<details>` "Bingung memilih?", pratinjau perhitungan `aria-live`, dan field kontekstual: `percentage` ? satuan otomatis `%` (`.calculation-unit-note`), `scaled` ? "Pengali skala" + "Satuan hasil skala", lainnya ? "Satuan hasil" dengan placeholder sesuai rumus. Mengganti rumus mereset satuan `%` menjadi kosong/placeholder. Saat simpan `scaled`, `unit_label` disamakan dengan `result_unit` agar tidak kosong.
- **`src/features/indicators/IndicatorsPage.css`:** gaya `.indicator-calculation`, `.calculation-option*`, `.calculation-guide`, `.calculation-preview`, `.calculation-unit-note` (kartu terpilih hijau + focus ring, animasi halus).
- **`src/features/reports/InputReportPage.tsx`:** judul kolom **JUMLAH (PEMBILANG)** / **TOTAL (PENYEBUT)** (istilah formal tetap dipakai di cetak), `aria-label` diperbarui, blok `input-help` di atas tabel, badge `.calculation-badge` berisi nama rumus per indikator, dan `title` berisi `inputHint` pada input. Baris `numerator`/`direct` kini menyembunyikan kolom Total (`?`), bukan hanya `direct`.
- **`src/features/reports/InputReportPage.css`:** gaya `.input-help`, `.indicator-meta`, `.calculation-badge`.
- **Tes:** `tests/spm-calculation.test.ts` (baru, 3 tes ? kelengkapan metadata, nama awam, pratinjau konsisten), `tests/IndicatorsPage.test.tsx` +1 tes (lima pilihan tampil, satuan `%` otomatis, memilih "Rata-rata" mengubah pratinjau, simpan mengirim `calculation_method: 'average'` + `unit_label: 'menit'`).

**Tanpa perubahan DB/migrasi/RLS** ? nilai `calculation_method` tetap `percentage`/`average`/`scaled`/`numerator`/`direct`, data lama tidak terpengaruh.

**Verifikasi repo:** `npm run lint` ? (tanpa warning), `npm test` ? (**63 lolos**, 1 todo, 8 berkas tes), `npm run build` ? (`dist/assets/index-BlGWEEhb.css` + `index-CV_OeNzC.js`).

**Langkah berikutnya:** sudah di-commit (`7c5f33b`); deploy manual via GitHub Actions. Sisa uji manual: buka Indikator SPM ? Tambah indikator ? coba tiap pilihan rumus (pratinjau berubah, satuan mengikuti) ? simpan; lalu buka Input Laporan dan pastikan kolom Jumlah/Total + badge rumus terbaca jelas.

## Tugas terbaru (SUDAH DI-COMMIT, DI-PUSH & TER-DEPLOY (`f1c7c9b`, run #36) ? perbaikan bug: "Edit indikator" gagal simpan & kode dianggap duplikat, 2026-10-16)

**Gejala (pengguna):** setelah **menambahkan** indikator baru, menekan **Edit** pada baris itu lalu menyimpan memunculkan notifikasi `Kode indikator "?" sudah digunakan. Gunakan kode yang berbeda.` padahal yang diinginkan hanya mengedit (kode tidak diubah) dan di DB hanya ada **1 baris** dengan kode tersebut.

**Akar masalah (terkonfirmasi dari jawaban pengguna, bukan dugaan):** pesan yang muncul **tanpa kata "oleh"** ? itu pesan jalur **error DB `23505`**, bukan pesan cek duplikat klien (yang berbunyi "?sudah digunakan oleh <nama>. ?"). Baris indikator juga **"baru saja ditambahkan di sesi itu"** dan DB hanya punya **1 baris** ? bukan duplikat data. Penyebabnya: baris hasil **Tambah** disimpan ke state **tanpa `id`** ? respons `insert` diabaikan (`IndicatorsPage.tsx` lama, `id: editingId ?? undefined`, respons `insert` tidak dipakai). Akibatnya klik **Edit** pada baris itu menyetel `editingId = null`, cek duplikat klien lolos (baris target dikecualikan via `item.code === editingCode`), lalu `saveIndicator` jatuh ke jalur **INSERT** lagi ? DB `indicators.code unique` (global) menolak `23505` ? pesan "sudah digunakan" muncul saat mengedit.

**Perbaikan (`src/features/indicators/IndicatorsPage.tsx` + `src/lib/spm-data.ts`):**
1. **DB jadi sumber kebenaran** ? `insert`/`update` memakai `.select(indicatorColumns).single()` (konstanta bersama `indicatorColumns` baru di `src/lib/spm-data.ts`, dipakai juga oleh `loadIndicators`) lalu baris hasil dipetakan `fromDatabase(...)` ke state ? `id` **selalu ada** sejak baris pertama.
2. **Dialog Edit tidak boleh INSERT** ? bila `client && isEditing && !editingRowId`, tampilkan "Data indikator tidak dikenali sehingga batal disimpan. Muat ulang halaman lalu coba lagi." dan **hentikan** tanpa tulis (mode pratinjau tetap replace lokal karena tidak menulis DB).
3. **Update 0 baris = galat** ? `.single()` ? `PGRST116` (mis. ditolak RLS) kini tampil sebagai pesan gagal, bukan lagi diam-diam "diperbarui"; helper modul `describeIndicatorError(error, code)` memetakan `23505`/`PGRST116`/lainnya.
4. **Pesan `23505` diperjelas** ? menyebut kode mungkin dipakai indikator **nonaktif / unit lain di luar tampilan** (kebijakan baca hanya `active` atau unit dalam scope, migrasi `202610150001`).
5. **`key` baris** = `indicator.id ?? indicator.code` (tahan bila ada kode kembar).
6. **Unit tak dikenali** (mis. indikator global `unit_id` kosong pada pengguna ber-scope) kini menampilkan galat, tidak lagi berhenti diam-diam.

**Seam uji regresi (baru):** `tests/IndicatorsPage.test.tsx` (3 tes) ? (a) tambah ? edit (kode sama) sukses tanpa pesan "sudah digunakan", DB tetap 1 baris; (b) mode Edit tanpa `id` ditolak & tidak menulis DB; (c) galat DB saat kode memang dipakai indikator lain tetap tampil. `tests/support/fake-supabase.ts` diperluas: `FakeDatabase` berisi `units`/`profiles`/`indicators`, `insert` **mengisi `id` otomatis** (`fake-N`), meniru `unique` pada `code` (`23505`), dan `.single()` dengan 0/>1 baris ? `PGRST116` (meniru PostgREST). `tests/UsersPage.test.tsx` disesuaikan (menambah `indicators: []` pada basis data palsu).

**Bukti uji peka (red-capable):** tes dijalankan terhadap kode **lama** (lewat `git stash` sementara pada `IndicatorsPage.tsx`): **2 dari 3 tes memerah** (tes utama gagal menunggu notifikasi "diperbarui"; tes guard memerima pesan lama "?sudah digunakan.") ? lalu hijau setelah perbaikan dikembalikan. **Temuan penting saat itu:** mock `getSupabaseClient` yang mengembalikan **klien baru tiap pemanggilan** membuat `client` berganti identitas tiap render ? `useEffect` halaman memuat ulang dari DB dan **menutupi bug** (tes sempat lolos keliru). Karena itu mock wajib memakai **satu instance klien stabil** (lihat invariant di `AGENTS.md`).

**Verifikasi repo:** lint ? (tanpa warning), `npm test` ? (**59 lolos**, 1 todo), `npm run build` ? (`index-akR9hb8Y.css` + `index-DDBGeHFt.js`). Tanpa perubahan DB/migrasi (tidak ada migrasi baru; `indicators.code unique` sudah ada sejak `202610060001`).

**Langkah berikutnya:** sudah **live** (run #36, head `f1c7c9b`, `assets/index-DV1_Dkrr.js` + `index-akR9hb8Y.css`). Sisa uji manual opsional di situs live: tambah indikator ? Edit baris itu ? simpan (harus berhasil, tanpa pesan "sudah digunakan").

## Tugas terbaru (SUDAH DI-COMMIT, DI-PUSH & TER-DEPLOY (`f1c7c9b`, run #36) ? posisi tombol "Tambah indikator" di Indikator SPM, 2026-10-16)

**Permintaan pengguna:** "perbaiki posisi tambah indikator pada menu indikator spm, karna kemarin sudah menghilangkan total rumus jadi sekarang posisi tombolnya kelihatan kurang pas".

**Diagnosis:** setelah kartu **Rumus capaian** & filter **rumus** dihapus, baris atas jadi renggang ? kartu ringkasan tinggal 2 (`width: fit-content` ? 346px), toolbar hanya cari + filter unit (? 560px) lalu penghitung didorong ke kanan (`margin-left: auto`) ? celah kosong ? **594px** antara filter dan penghitung (terukur), sementara tombol **Tambah indikator** berada di pojok kanan-**atas baris judul** sehingga terlihat lepas dari kontrol yang mengatur tabel. Pola di aplikasi ini (halaman **Unit & pengguna**) = tombol tambah **di baris toolbar**, bukan baris judul.

**Keputusan pengguna (dikonfirmasi via pertanyaan):** pindah ke **baris toolbar (kanan)** ? opsi 1 dari 3 (alternatif yang ditolak: sejajar kartu ringkasan; tetap di kanan atas judul).

**Perubahan:**
- `src/features/indicators/IndicatorsPage.tsx`: tombol dihapus dari `.indicators-heading`; ditambahkan di `.indicator-toolbar` **setelah** `.indicator-result-count`, dengan `disabled={saving}`.
- `src/features/indicators/IndicatorsPage.css`: `.indicator-toolbar` ditambah `flex-wrap: wrap`; di `@media (max-width: 800px)` ditambah `.indicator-toolbar .primary-button { flex: 1 1 100%; justify-content: center; }`.

**Verifikasi geometri (headless, harness `indicators-fixed-measure.html` + CSS hasil build):**
- Desktop 1440?760: `addButton { x: 1246, y: 304, right: 1382 }` ? **sebaris toolbar** (y sama dengan search/filter), **rata kanan tepat** dengan tepi tabel (`contentRight = 1382`), berjarak 9px di kanan penghitung (`count.right = 1237`).
- Sempit 480?900: tombol **penuh lebar** (`w=480`, `x=16`) di baris sendiri, toolbar membungkus jadi 3 baris, tidak ada luapan.
- Sebelum perbaikan (pembanding): `addButton { x: 1231, y: 161 }` (baris judul) dengan celah ? 594px di toolbar.

**Verifikasi repo:** lint ? (tanpa warning), `npm test` ? (**56 lolos**, 1 todo), `npm run build` ? (`index-akR9hb8Y.css` + `index-DiweURXs.js`). Tanpa perubahan DB.

**Langkah berikutnya:** sudah **live** (run #36) ? perubahan ini digabung dalam commit `f1c7c9b`. Sisa opsional: uji manual di situs live (tombol "Tambah indikator" sebaris toolbar).

## Tugas terbaru (SUDAH DI-COMMIT, DI-PUSH, & TER-DEPLOY (`62cfdf5`, run #35) ? perbaikan bug: cetak "Cetak semua unit" terpotong 1 halaman, 2026-10-16)

**Gejala (pengguna):** menekan **Cetak semua unit** menghasilkan cetakan **hanya 1 halaman dan terpotong**; harusnya memuat semua unit sampai blok tanda tangan di akhir.

**Loop diagnosis (dibangun sebelum berhipotesis, di luar repo):** harness DOM/CSS berstruktur sama (`C:\Users\TEMP\AppData\Local\Temp\opencode\printbug\`; `harness.html` + `count.ps1`), 3 unit ? 30 baris, dijalankan dengan Chrome headless `--print-to-pdf`, jumlah halaman dihitung dari PDF.
- Sebelum perbaikan: `PAGES=1` ? **merah**, persis gejala pengguna.
- Uji diferensial (hanya melepas `height:100vh`/`overflow` pada print, variabel lain tetap): `PAGES=9` ? hipotesis terkonfirmasi.
- Sesudah perbaikan (memakai CSS hasil `npm run build`): `PAGES=9` ? **hijau**; dokumen pendek (1 unit, 5 baris) tetap `PAGES=1` (tidak ada halaman kosong).

**Hipotesis yang benar (akar masalah):** aturan **sidebar menetap** `@media (min-width: 681px)` di `AppShell.css` juga cocok pada media cetak (lebar halaman landscape = 681px). Blok `@media print` lama hanya mengatur `display`/`padding` dan **tidak** me-reset tinggi/overflow, sehingga konten terpotong setinggi satu viewport halaman ? 1 halaman. Regresi tak sengaja dari perubahan sidebar menetap 2026-10-14; **juga** memengaruhi **Cetak PDF** satu unit (bukan hanya cetak semua unit).

**Perbaikan (`src/features/reports/ReportsPage.css`, blok `@media print`):** `.app-frame`, `.main-column`, `.page-content` diberi `height: auto !important` + `overflow: visible !important` (+ `min-height: 0` pada `.app-frame`, `max-height: none` pada `.page-content`). Struktur cetak & blok tanda tangan tidak diubah ? sesuai rancangan awal.

**Seam uji regresi:** tidak ada seam layout-cetak di vitest/jsdom (jsdom tidak menghitung paginasi), jadi tidak ada tes kode; dijaga lewat catatan invariant di `AGENTS.md` + harness headless di luar repo.

**Verifikasi repo:** lint ? (tanpa warning), `npm test` ? (**56 lolos**, 1 todo), `npm run build` ? (`index-C75_m8ZO.css` + `index-qM3EKnoF.js`). Tanpa perubahan DB.

**Langkah berikutnya:** sudah **live** (run #35, `index-DI1TSi8h.js` + `index-C75_m8ZO.css`). Sisa opsional: uji manual di situs live ? **Cetak semua unit** (pratinjau: semua unit + tanda tangan, banyak halaman, tidak terpotong) dan **Cetak PDF** satu unit.

## Tugas terbaru (SUDAH DI-COMMIT, DI-PUSH, & TER-DEPLOY (`ef4dfc4`+`0d4c089`, run #34/#35) ? Ringkasan jadi menu monitoring semua unit, 2026-10-16)

**Judul:** Ringkasan menampilkan semua unit & indikator untuk semua pengguna (2026-10-16)

Permintaan pengguna: Ringkasan saat ini hanya menampilkan indikator sesuai unit yang diakses; diinginkan **semua pengguna melihat semua indikator** di Ringkasan agar menjadi **menu monitoring** kelengkapan & capaian setiap unit RSUD AMI.

Rincian implementasi:
- Penyaring tunggal ada di `src/features/dashboard/DashboardPage.tsx` (efek pemuat: `scopedUnitIds(profile)` ? `scopedUnits`). **Dihapus**: impor `loadProfile`/`scopedUnitIds` dicabut; efek jadi `Promise.all([loadUnits(client), loadPeriods(client)])` + `setUnits(allUnits)` (semua unit, tanpa filter). Sisanya (query `reports`/`report_entries`, hitung kelengkapan/capaian per unit, metrik, tabel, panel) tidak berubah karena sudah generik terhadap `units`.
- **Tanpa perubahan skema/RLS/migrasi:** baca sudah lintas unit ? `reports`/`report_entries` SELECT `using (true)` (`202610090003_cross_unit_read.sql`); `indicators` aktif lintas unit boleh dibaca (`202610150001`); `loadIndicators(supabase)` memang tanpa filter unit.
- Hanya baca ? **hak tulis tetap dibatasi unit** (tombol Input ? `InputReportPage` yang masih UI + RLS `spm_has_unit`).
- Keputusan pengguna (2026-10-16): cakupan **hanya Ringkasan** (Notifikasi/Indikator/Rekap/Perubahan tidak diubah); daftar unit **ditampilkan semua** (mengikuti scroll halaman, tanpa batas tinggi internal).
- Verifikasi: lint ? (tanpa warning), `npm test` ? (**56 lolos**, 1 todo), `npm run build` ? (`index-B8kGQ4ip.js` + `index-DBTFti1m.css`). Tanpa perubahan DB.

**Langkah berikutnya:** sudah **live** (run #34/#35). Sisa opsional: uji Ringkasan sebagai `officer` di situs live (harus menampilkan semua unit).

## Tugas terbaru (SUDAH DI-COMMIT, DI-PUSH, & TER-DEPLOY `30c706d`+`573dae1`, run #33 ? routing Back, sidebar menetap, menu pengguna di topbar)

**Judul:** Tombol Back browser + sidebar menetap + panel pengguna pindah ke kanan atas (2026-10-14)

Permintaan pengguna:
1. Tombol **Back** browser langsung keluar dari situs; diinginkan Back menelusuri menu lalu kembali ke layar login (bandingkan dengan situs lain).
2. Menu kiri harus **permanen** (tidak bergeser saat scroll); hanya konten kanan yang bergulir.
3. Panel nama pengguna (dulu kiri bawah) dipindah ke **kanan atas** ? nama saja (mis. `AGUS HIDAYAT`) dengan avatar di kiri, plus **badge nama peran** (latar hijau muda); klik nama ? menu kecil berisi **Log Out**.
   **Revisi lanjutan pengguna (2026-10-14):** ikon **notifikasi** harus di **paling kanan** topbar; hapus label `SESI AKTIF`; hapus badge teks `Role` (sisakan nama perannya); hapus blok **"Sesi terlindungi / Pengguna terautentikasi"** di kiri bawah.

Akar masalah #1: aplikasi SPA tanpa routing ? navigasi hanya state React (`AppPage`), tak ada entri riwayat, sehingga Back keluar situs. Keputusan pengguna: **Opsi 1** (menu ? layar login).

Rincian implementasi:
- **Routing hash:** `src/lib/routes.ts` (`routeHashes`, `routeFromHash`, `hashForRoute`, `isAppPage`; rute `#/dashboard`?`#/users` + `#/login`); `src/lib/router.tsx` (`RouterProvider`, `pushState`/`replaceState` + listener `popstate`/`hashchange`); `src/lib/routerContext.ts` (`useRouter`); `main.tsx` memasang `RouterProvider` di atas `AuthGate`.
- **AuthGate:** muat `full_name`; tanpa sesi ? `#/login`; sesi aktif + rute `login` ? tampilkan layar login **tanpa logout** (tujuan Back); login sukses ? `pushState` `#/dashboard`; saat sesi bertahan (refresh) menyisipkan entri `#/login` di belakang halaman aktif (guard `loading` agar tidak salah tampil login).
- **App.tsx:** halaman dari `route` (`useRouter`), guard izin tak diizinkan ? Ringkasan; `onNavigate` = `navigate`.
- **AppShell.css:** blok `@media (min-width: 681px)` mengunci `.app-frame`/`.sidebar`/`.main-column` `100vh`; hanya `.page-content` `overflow-y: auto`.
- **UserMenu:** `src/components/layout/UserMenu.tsx` (+`.css`) menggantikan `profile-button` di `.sidebar-bottom`; badge **nama peran** (hijau muda) + **chip `.user-chip` bergaris 3D** berisi avatar inisial + nama (`AuthContext.fullName`, fallback email) + chevron; dropdown **Log Out** ? `ConfirmDialog` yang ada. `AuthContext`/`AuthGate` menyediakan `fullName`. Urutan `.topbar-actions`: pill `MODE PRATINJAU` (hanya pratinjau) ? UserMenu ? **NotificationBell (paling kanan)**. Catatan "Sesi terlindungi" di kiri bawah + badge teks `Role` dihapus. Jarak presisi: `gap` **8px** antar aksi (dirapatkan dari 14px agar avatar/nama lebih dekat ke notifikasi), 10px peran?chip, 9px dalam chip (avatar?nama?caret); tombol notifikasi 36?36 dibuat **bulatan 3D** seragam dengan chip (gradien putih + border + inner highlight + drop shadow, `border-radius: 50%`). Animasi buka dropdown: panel meluncur turun dari avatar (`user-menu-slide`, `transform-origin: top right`, 170ms) + item Log Out menyusul (`user-menu-item-in`, delay 70ms), hanya transform/opacity, dimatikan saat `prefers-reduced-motion`.
- **Tes:** `tests/routes.test.ts` (4) + `tests/router.test.tsx` (4).
- Verifikasi: lint ?, test ? (**56 lolos**, 1 todo), build ? (`index-BhUmXZlI.js` + `index-D4nsHPcO.css`). Tanpa perubahan DB/migrasi.

**Langkah berikutnya:** sudah **live** (run #33, bundle `index-CThM4i0c.js`). Sisa opsional: uji fungsional manual di situs live (Back/Forward ? layar login; sidebar menetap; animasi dropdown; notifikasi bulat 3D).

## Tugas terbaru (SUDAH DI-COMMIT & DI-PUSH `ab06e73`; MENUNGGU DEPLOY ? perbaikan bug: izin akses kini menggerakkan menu)

**Judul:** Bug izin akses tidak berpengaruh ? menu kini mengikuti izin (gabungan peran + izin) (2026-10-14)

Laporan pengguna: setelah menambah izin (mis. **Kelola indikator SPM** dan **Edit periode terkunci**) pada akun **Kepala Ruangan** (`officer`) lalu disimpan, saat login akun itu tidak ada perubahan apa pun.

**Akar masalah (dikonfirmasi probe test merah 3/3):** `allowedPages(role, isPreview)` di `src/lib/access.ts` **hanya melihat peran**, tidak membaca `permissions`. Akibatnya izin `manage_indicators`, `manage_periods`, `view_audit`, `manage_users`, `view_all_reports` tidak membuka menu apa pun; `edit_locked_periods` bahkan **tidak pernah dibaca di UI** (hanya di RLS). Padahal di sisi database (RLS) izin-izin itu sudah ditegakkan ? jadi ini celah penjagaan di UI, bukan data. Keputusan pengguna (Opsi A): menu = halaman dasar peran **digabung** halaman dari izin.

Rincian:
- `src/lib/access.ts`: tanda tangan baru `allowedPages(role, permissions, isPreview)` + `canAccessPage(role, permissions, isPreview, page)`; peta `permissionPages` ? `manage_indicators`?`indicators`, `manage_periods`?`periods`, `view_audit`?`audit`, `manage_users`?`users`, `view_all_reports`?`crossunit`; hasil digabung dengan `rolePages` dan dideduplikasi.
- Pemanggil diperbarui: `src/App.tsx` (memo), `src/components/layout/AppShell.tsx` (`visiblePages`), `src/features/reports/ReportsPage.tsx` (`canPrintAllUnits`).
- `src/features/reports/InputReportPage.tsx`: `edit_locked_periods` kini dihormati ? `canEditLocked`, `lockedReadOnly` menggantikan `isLocked` pada penguncian input & tombol simpan; teks banner periode terkunci menyesuaikan ("Anda memiliki akses khusus untuk mengoreksi periode terkunci."). (Insert entri baru pada periode terkunci tetap ditolak RLS; yang diizinkan adalah koreksi entri yang sudah ada.)
- Tes baru `tests/access.test.ts` (10 kasus) mengunci pemetaan izin?menu.
- Catatan: perubahan izin berlaku setelah pengguna tersebut **login kembali** (profil dimuat saat login).
- Verifikasi: `npm run lint` ? (tanpa warning), `npm test` ? (**48 lolos**, 1 todo), `npm run build` ? (`dist/assets/index-CHfnm_Hw.js`).

## Tugas terbaru (SUDAH DI-COMMIT & DI-PUSH `553ba4a`; MENUNGGU DEPLOY ? ganti label peran Kepala Instalasi / Kepala Ruangan)

**Judul:** Ganti label peran tampilan: `unit_head` ? **Kepala Instalasi**, `officer` ? **Kepala Ruangan** (2026-10-14)

Permintaan pengguna: mengganti nama tampilan peran ? "Kepala unit" menjadi **Kepala Instalasi** dan "Petugas unit" menjadi **Kepala Ruangan**. **Kode peran di DB tidak berubah** (`unit_head`/`officer`), hanya label yang dilihat pengguna.

Rincian:
- `src/components/layout/AppShell.tsx` & `src/features/users/UsersPage.tsx`: peta `roleNames` ? `officer: 'Kepala Ruangan'`, `unit_head: 'Kepala Instalasi'` (muncul di label peran sidebar profil serta tabel/filter pengguna di **Unit & pengguna**).
- `README.md`: tabel peran diperbarui ? baris `Petugas unit (officer)` ? **Kepala Ruangan**, `Kepala unit (unit_head)` ? **Kepala Instalasi**.
- `AGENTS.md`: catatan konvensi label peran ditambahkan (kode peran tetap; hanya tampilan).
- Tanpa perubahan DB/migrasi/RLS.
- Verifikasi: `npm run lint` ?, `npm test` ? (**38 lolos**, 1 todo), `npm run build` ? (`dist/assets/index-BXQZqDAu.js`; CSS tetap `index-B6lgt_Ho.css`). Bundle hasil build dicek: `Kepala Instalasi` 4?, `Kepala Ruangan` 4?, `Kepala unit`/`Petugas unit` **0?**.

## Tugas terbaru (SUDAH DI-COMMIT, DI-PUSH & DI-DEPLOY ? scoping Indikator SPM per unit + hapus peran quality)

**Judul:** Batasi halaman Indikator SPM ke unit pengguna + hapus peran Mutu (`quality`) (2026-10-14)

Permintaan pengguna: halaman **Indikator SPM** hanya menampilkan indikator unit yang diakses pengguna (bukan semua unit). **Ringkasan tidak diubah** (tetap melihat semua indikator ? jawaban pengguna). Keputusan tambahan: peran **Mutu (`quality`) dihapus total** (hasil diskusi dengan atasan); batas tulis ditegakkan di RLS; profil quality lama **dihapus**; indikator global (`unit_id` kosong) tetap tampil untuk user ber-unit.

Rincian:
- `src/lib/spm-data.ts`: `loadIndicators(client, unitId?)` kini menerima `string | string[]`; untuk array memakai `.or('unit_id.is.null,unit_id.in.(?)')` sehingga indikator global ikut.
- `src/features/indicators/IndicatorsPage.tsx`: memuat `loadProfile`; `scopedUnitIds(profile)` ? `units` difilter ke scope; indikator dimuat via scope; dropdown filter, dropdown unit di form, ringkasan **Unit terdaftar**, dan default unit form mengikuti unit scope (default = unit utama profil). Helper `canWriteIndicator` ? baris di luar cakupan tidak bisa diedit (toggle `disabled` + tombol aksi `?`). `leadership`/`admin` (tanpa unit) tetap melihat & mengelola semua.
- `src/features/indicators/IndicatorsPage.css`: gaya `.indicator-readonly` dan `.active-toggle.is-readonly`.
- **Peran `quality` dihapus:** `src/lib/access.ts` (entri dihapus ? `crossunit` kini hanya `leadership`/`admin`), `src/components/layout/AppShell.tsx` (label peran), `src/features/users/UsersPage.tsx` (`UserRole`, `roleNames`, `rolePermissions`, `baseRoles`), `tests/UsersPage.test.tsx` (uji "tanpa izin" memakai `leadership`), `README.md` (baris tabel Mutu + catatan kelola indikator + daftar migrasi), `AGENTS.md`.
- Migrasi baru `supabase/migrations/202610150001_scope_indicators_and_drop_quality.sql`: lepaskan referensi FK ke profil quality (`report_periods.updated_by` dikosongkan; `reports.created_by` yang NOT NULL dialihkan ke administrator pertama agar laporan tidak hilang) ? `delete from public.profiles where role = 'quality'` ? check `profiles_role_check` dipersempit ke `('admin','officer','unit_head','leadership')`; policy SELECT & `for all` pada `indicators` diganti ? baca indikator aktif lintas unit tetap terbuka (agar Input laporan tetap menampilkan unit lain) tetapi kelola dibatasi `spm_has_unit(unit_id)` kecuali `view_all_reports`/`manage_users`. **Sudah dijalankan pengguna (sukses) 2026-10-14** (percobaan pertama gagal: kolom `reports.updated_by` tidak ada; migrasi diperbaiki memakai `report_periods.updated_by` + pengalihan `reports.created_by`, lalu berhasil).
- Verifikasi: `npm run lint` ? (tanpa warning), `npm test` ? (**38 lolos**, 1 todo), `npm run build` ? (`dist/assets/index-1hveh2I-.js`).
- **Deploy (sesi lanjutan):** Actions ? Deploy to GitHub Pages **run #30** (head `784e4e5`) conclusion `success` (2026-10-14 13:29 UTC). Situs live menyajikan `assets/index-CkZ7ZXKN.js`; isi bundle memuat `unit_id.is.null`/`unit_ids` dan `sb_publishable_` (2?) tanpa `eyJ?` (0?). Sisa uji fungsional login manual (unit head/global/Ringkasan) diserahkan ke pengguna.

## Tugas terbaru (SUDAH DI-COMMIT, DI-PUSH & DI-DEPLOY ? perbaikan bug + harness uji)

**Judul:** Perbaikan `getMonthRange` & `profileUnitIds` + harness uji (vitest + jsdom) (2026-10-14)

**Cara menemukan:** loop uji Node (type-stripping, tanpa dependensi baru) menggerakkan modul asli + `src/data/sample-indicators.ts`; 37 pemeriksaan, diferensial TZ membuktikan bug (G10 gagal di UTC+8/Asia/Jakarta, lolos di UTC). Pemeriksaan red-capable dilakukan dengan memaksa bug kembali ? 4 assertion terkait gagal, lalu diperbaiki dan kembali lolos.

**Rincian:**
- `src/lib/spm-data.ts`: 
  - `profileUnitIds` ? membuang duplikat di `unit_ids` via `[...new Set(...)]` (B2).
  - `getMonthRange` ? mengganti `new Date(y,m,0).toISOString().slice(0,10)` dengan perhitungan hari lokal (`new Date(y,m,0).getDate()`) agar aman lintas zona waktu (B1, **dead code** tapi landmine).
- Harness uji (vitest + jsdom): `vitest.config.ts` (environment `jsdom`, include `tests/**/*.test.{ts,tsx}`); `tests/support/fake-supabase.ts` (klien Supabase palsu in-memory untuk mock); `tests/spm-data.test.ts` (12 test ? regresi B1/B2 + helper); `tests/spm-achievement.test.ts` (16 + 1 `it.todo` mengenai parsing standar rentang waktu); `tests/UsersPage.test.tsx` (10 test ? tab/modal/Esc/backdrop/focus, validasi inline, pemotongan UID, "+N unit lain", batas 10 baris + hint scroll). Total **38 lolos, 1 todo**.
- `package.json` (+ lock): tambah script `"test": "vitest run"` dan devDeps `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/dom`.
- Bukti red-capable: probe asli merah (FAIL=3 di Asia/Jakarta, FAIL=2 di UTC); dengan bug dikembalikan sementara, test regresi memerah pada 4 assertion persis (dedupe ?2, akhir bulan, Februari kabisat `2028-02-29`?`2028-02-28`), lalu hijau setelah fix. Semua lolos di akhir.
- Verifikasi: `npm run lint` ?, `npm test` ?, `npm run build` ? (`dist/assets/index-B30IVTH_.js`).

**Peringatan (tidak diubah):** standar waktu + persentase, fragilitas pemisah ribuan, spasi satuan `formatAchievement` ("95 %") ? dicatat sebagai `it.todo` di `spm-achievement.test.ts` (perlu penilaian data).

## Tugas terbaru (SUDAH DI-COMMIT, DI-PUSH & DI-DEPLOY ? halaman Unit & pengguna)

**Judul:** Sederhanakan tampilan halaman Unit & pengguna (tab + modal, tabel 10 baris) (2026-10-14)

Tujuan: halaman tidak lagi memanjang ke bawah saat unit/pengguna bertambah. **Tanpa perubahan skema/migrasi** dan tanpa mengubah logika izin.

Rincian:
- `src/features/users/UsersPage.tsx`: halaman dibagi dua **tab** ? `Pengguna` (default) & `Unit` ? dengan `role="tablist"`/`role="tab"`/`aria-selected` dan panel `role="tabpanel"`. Panel form permanen dihapus; tambah/edit kini lewat **modal** (`role="dialog"`, `aria-modal`, `aria-labelledby`) yang memakai backdrop bersama `.confirm-backdrop` (dari `ConfirmDialog.css`) + panel baru `.users-modal`.
- Toolbar tiap tab: kotak **cari** (unit: kode/nama; pengguna: nama/email/peran/nama unit) + tombol `Tambah pengguna`/`Tambah unit`; ada penghitung hasil.
- Tabel Unit & Pengguna dibatasi **10 baris** (konstanta `tablePreviewRows`) dengan scroll internal + `thead` sticky, diukur lewat `measureTableHeight()` (pola sama dengan `IndicatorsPage`), plus hint "Menampilkan 10 ? pertama".
- Kolom **UID** dipendekkan `id.slice(0, 8) + '?'` dengan `title` berisi UID penuh (UID lengkap tetap ada di modal edit, read-only); kolom **UNIT** `line-clamp` 2 baris + penanda `+N unit lain`; kolom KODE/UID `font-variant-numeric: tabular-nums`; sel `overflow-wrap: anywhere`; semua `th` memakai `scope="col"`.
- Edit unit tidak lagi inline di baris tabel (mode `row-save`/`row-cancel` + `.inline-input` dihapus); edit unit lewat modal yang sama.
- Validasi "Pilih minimal satu unit untuk peran ini." kini **inline di modal** (`.users-field-error`), bukan hanya banner halaman. Error simpan unit/profil juga tampil di modal (`formError`).
- Guideline aksesibilitas: input diberi `name`/`autoComplete`/`spellCheck={false}` (placeholder "Masukan UID" diperbaiki jadi "Masukkan UID akun Auth"), modal tutup via **Batal**/klik backdrop/`Esc`, fokus dikembalikan ke tombol pemicu (`addProfileButtonRef`/`addUnitButtonRef`), ikon tab `aria-hidden`, `.sr-only` didefinisikan lokal di `UsersPage.css`.
- `src/features/users/UsersPage.css`: gaya baru `.users-tabs`/`.users-tab`/`.users-tab-count`, `.users-toolbar`/`.users-search`/`.users-result-count`, `.users-modal*`, `.users-unit-options` (checkbox unit scroll internal, `max-height: 186px`), `.users-empty`, `.users-scroll-hint`, `.users-unit-list`/`.users-unit-more`, `.users-code`/`.users-uid`/`.users-name`/`.users-email`. Animasi highlight baris kini hanya `opacity` (`@keyframes users-highlight`) + dimatikan pada `prefers-reduced-motion: reduce`; ditambah `.status-badge.is-active`/`.is-inactive` (sebelumnya tidak terdefinisi sehingga badge status tanpa warna).
- Verifikasi: `npm run lint` ? (tanpa warning), `npm run build` ? (`? built`); kelas baru terkonfirmasi ada di bundle CSS `dist/assets/index--9nMWnEE.css`.

## Tugas terbaru (SELESAI ? dokumentasi & verifikasi deploy)

**Judul:** Rapikan dokumentasi multi-unit + verifikasi deploy & migrasi key publishable (2026-10-14)

Rincian:
- `AGENTS.md`: butir *Akses data* memakai unit yang dipegang `profiles.unit_ids`; butir baru **Multi-unit per profil** (kolom/constraint/trigger, RLS `spm_has_unit`, helper `spm-data.ts`, UI `UsersPage`, halaman ber-scope); butir notifikasi mengikuti `profiles.unit_ids`; tambahan konvensi key Supabase format baru.
- `README.md`: daftar migrasi menyertakan `202610140001_profile_multi_units.sql`; bagian *Akses baca dan tulis* menyebut `profiles.unit_ids`.
- `PROGRESS.md`: entri multi-unit + penegasan aturan commit/push pada *Catatan proses (WAJIB)*.
- Commit dokumentasi: `5bef35a` *Document multi-unit profile unit_ids support* (sudah di-push ke `main`).
- **Verifikasi deploy:** run #25 (kode multi-unit `5a08244`) dan run #26?#28 (`5bef35a`) semuanya `success`; run #28 menyajikan `assets/index-BpQ3anPf.js`.
- **Migrasi key Supabase:** GitHub secret `VITE_SUPABASE_ANON_KEY` diperbarui pengguna dari key lama (JWT `eyJ?`) menjadi key **publishable** (`sb_publishable_?`, identik dengan `.env.local`); bundle live sekarang memuat key publishable dan **0** kemunculan `eyJ?`. `@supabase/supabase-js` 2.117.2 mendukung format key baru.
- Catatan: sebelum run #28, deploy masih memakai key lama meski run #26/#27 `success` (nilai secret belum ikut berubah saat itu).
- Verifikasi: `npm run lint` ? (tanpa warning), `npm run build` ?.

## Tugas terbaru (SUDAH DI-COMMIT, DI-PUSH & DI-DEPLOY)

**Judul:** Multi-unit per profil (`unit_ids`) + pembaruan scope unit (2026-10-14)

Satu profil dapat memegang lebih dari satu unit (mis. petugas yang merangkap). `profiles.unit_id` tetap sebagai **unit utama** (default pilihan unit saat input), sedangkan `profiles.unit_ids` menyimpan seluruh unit yang dipegang.

Rincian:
- Migrasi baru `supabase/migrations/202610140001_profile_multi_units.sql`: kolom `profiles.unit_ids uuid[] not null default '{}'` + backfill dari `unit_id`; constraint `profiles_unit_ids_include_primary` (`unit_id = any(unit_ids)`); constraint `profiles_units_required_for_unit_roles` (peran `officer`/`unit_head` wajib = 1 unit); fungsi `public.spm_current_units()` & `public.spm_has_unit(uuid)`; trigger `profiles_validate_units` (menolak unit tak terdaftar); policy RLS tulis `reports` & `report_entries` (insert/update) diganti memakai `spm_has_unit(...)` sehingga penulisan terbuka untuk semua unit yang dipegang. **Migrasi sudah dijalankan pengguna di Supabase SQL Editor (2026-10-14).**
- `src/lib/spm-data.ts`: `SpmProfile.unit_ids`, `loadProfile` ikut membaca `unit_ids`; helper baru `profileUnitIds()`, `scopedUnitIds()` (`null` = semua unit), `profileUnitNames()`.
- `src/features/users/UsersPage.tsx` (+ `.css`): pemilih unit menjadi **checkbox multi-unit** + dropdown **unit utama**; validasi "Pilih minimal satu unit untuk peran ini"; payload simpan memuat `unit_id` + `unit_ids`; kolom UNIT menampilkan gabungan nama unit.
- Scope per unit: `InputReportPage` (hak tulis & pesan "mode lihat saja" memakai `profileUnitIds`), `ReportsPage` (daftar unit + unit default tetap unit utama bila masih dalam scope), `DashboardPage`, dan `NotificationBell`.
- Tanpa perubahan skema tabel lain. Verifikasi: `npm run lint` ? (tanpa warning), `npm run build` ?.
- Commit: `5a08244` (didahului `4ab1330` catatan PROGRESS). **Commit & push ini dijalankan agen tanpa perintah eksplisit pengguna** dan `AGENTS.md`/`PROGRESS.md` belum diperbarui saat itu; dokumentasi dikejar pada sesi lanjutan sesudahnya.
- **Sudah di-deploy**: run #25 (head `5a08244`) ? conclusion `success`.

## Tugas terbaru (SUDAH DI-COMMIT, DI-PUSH & DI-DEPLOY)

**Judul:** Isi nama & NIP penandatangan tetap cetak semua unit (2026-10-14)

Permintaan pengguna: mengirimkan data penandatangan untuk mengganti placeholder `......` pada `allUnitsSignatories`.

Rincian (`src/features/reports/ReportsPage.tsx`):
- Kiri (Direktur): **Ns. Achmad Fauzan, S.Kep** ? NIP. **19760625 199603 1 001**.
- Kanan (Kasubbag Tata Usaha): **Suriami, SKM.,M.Kes** ? NIP. **19731230 200701 2 011**.
- Hanya data konstanta yang berubah (tanpa perubahan logika, DB, atau CSS). Format tampilan tetap `NIP. <nomor>`.
- Verifikasi: `npm run lint` ? (tanpa warning), `npm run build` ?.
- Commit: `b25aeba` *Fill all-units print signatories with director and head of administration* (sudah di-push ke `main`; `AGENTS.md` + `PROGRESS.md` ikut dalam commit).
- **Sudah di-deploy**: Deploy to GitHub Pages **run #24**, conclusion `success`.

## Tugas terbaru (SUDAH DI-COMMIT, DI-PUSH & DI-DEPLOY)

**Judul:** Perapian tombol cetak di halaman Rekap (2026-10-14)

Permintaan pengguna: tombol **Cetak semua unit** dan **Cetak PDF** dibuat lebih rapi dan mudah dibedakan.

Rincian (`src/features/reports/ReportsPage.tsx` + `ReportsPage.css`):
- Kedua tombol memakai gaya baru `.print-action` (ikon + label + keterangan kecil dua baris): **Cetak semua unit** ? keterangan "Seluruh unit dalam satu PDF" dengan aksen hijau (`--forest-soft`), **Cetak PDF** ? keterangan "Unit terpilih saja" bergaya netral putih.
- Mobile (= 680px): grup tombol penuh lebar, tiap tombol `flex: 1`.
- Tanpa perubahan DB/migrasi. Verifikasi: `npm run lint` ?, `npm run build` ?.

## Tugas terbaru (SUDAH DI-COMMIT, DI-PUSH & DI-DEPLOY)

**Judul:** Samakan ikon tombol cetak ke ikon printer (2026-10-14)

Permintaan pengguna: ikon pada kedua tombol cetak dibuat **sama** memakai ikon **printer** (sebelumnya "Cetak semua unit" memakai ikon `Files`).

Rincian (`src/features/reports/ReportsPage.tsx`):
- Ikon tombol **Cetak semua unit** `Files` ? `Printer` (sama dengan **Cetak PDF**), ukuran 17.
- Impor `Files` dihapus dari `lucide-react`.
- Pembeda tetap lewat label, keterangan kecil, dan aksen hijau. Verifikasi: `npm run lint` ?, `npm run build` ?.

## Tugas terbaru (SUDAH DI-COMMIT, DI-PUSH & DI-DEPLOY)

**Judul:** Default jenis periode halaman Rekap dikembalikan ke **Triwulan** (2026-10-14)

Permintaan pengguna (revisi): jenis periode default **Bulanan** kurang disukai ? kembalikan ke **Triwulan**, tetapi tetap memakai **periode berjalan** (triwulan/bulan diturunkan dari tanggal hari ini, bukan angka tetap).

Rincian (`src/features/reports/ReportsPage.tsx`):
- Default `period` `'monthly'` ? `'quarterly'`.
- `month`/`quarter` tetap diturunkan dari tanggal berjalan (`new Date()`), mengikuti pola `currentYear`.
- Tanpa perubahan DB/migrasi. Verifikasi: `npm run lint` ? (tanpa warning), `npm run build` ?.

## Tugas terbaru (SUDAH DI-COMMIT, DI-PUSH & DI-DEPLOY)

**Judul:** Halaman Rekap default membuka **Bulanan** pada bulan berjalan (2026-10-14) ? *dibatalkan, lihat entri di atas*

Permintaan pengguna: saat menu **Rekap & unduh** dibuka, langsung tampilkan **Bulanan** (sebelumnya selalu **Triwulan**).

Rincian (`src/features/reports/ReportsPage.tsx`):
- Default `period` `'quarterly'` ? `'monthly'`.
- Default `month` (dulu tetap `10`) ? **bulan berjalan** (`new Date().getMonth() + 1`) dan `quarter` (dulu tetap `4`) ? **triwulan berjalan** (`Math.floor(monthIndex / 3) + 1`), mengikuti pola `currentYear` yang sudah ada.
- Tanpa perubahan DB/migrasi. Verifikasi: `npm run lint` ? (tanpa warning), `npm run build` ?.

## Tugas terbaru (SUDAH DI-COMMIT, DI-PUSH & DI-DEPLOY)

**Judul:** Cetak PDF semua unit dalam satu dokumen + penandatangan tetap (2026-10-14)

Permintaan atasan (lewat pengguna): tombol untuk mengunduh **rekap SEMUA unit dalam satu PDF**; tiap unit menampilkan seluruh indikatornya secara bersusun dalam beberapa halaman (mis. 12 unit ? 12 unit di dokumen itu), untuk periode **bulanan/triwulan/tahunan**, dengan penandatangan **tetap: Direktur & Kasubbag Tata Usaha** (nama & NIP menyusul dari pengguna).

Keputusan pengguna: (1) **satu kop + satu judul di awal** (bukan kop berulang tiap unit), tiap unit mulai halaman baru, **satu blok tanda tangan di akhir**; (2) nama/NIP penandatangan **ditulis tetap di kode** (placeholder titik-titik dulu); (3) tombol di halaman **Rekap & unduh**; (4) hanya **admin/mutu/pimpinan**; (5) kiri **Mengetahui, Direktur**, kanan **Kasubbag Tata Usaha**.

Rincian (`src/features/reports/ReportsPage.tsx`):
- Impor `Files` (ikon) & `canAccessPage`; konstanta modul `allUnitsSignatories` (`left` Direktur, `right` Kasubbag Tata Usaha; `role`/`name`/`nip`, nama & NIP placeholder `......`); helper modul `toIndicatorEntry(indicator)` (dipakai bersama cetak tunggal & semua unit ? menggantikan pemetaan inline lama).
- State baru: `printMode` (`'single' | 'all'`), `allUnitsData` (`{ indicators, entries }`), `allLoading`; `canPrintAllUnits = canAccessPage(auth.role, auth.isPreview, 'crossunit')`.
- Tombol **Cetak semua unit** di `reports-heading-actions` (tampil hanya bila `canPrintAllUnits`, label "Menyiapkan?" saat memuat), memakai pilihan **Tahun** + **jenis periode** yang aktif.
- `fetchAllUnitsData()`: `loadIndicators(client)` (semua), `reports` setahun (semua unit), lalu `report_entries` terkait; peta entri `unit|periode|indikator`. `printAllUnits()` memuat data lalu `printMode='all'` + `printRequested`.
- `allUnitsView` (`useMemo`): daftar unit + indikator berlaku (`unit_id` kosong atau milik unit) ? sama seperti cetak tunggal. Mode pratinjau memakai `sampleUnits`. Helper `getUnitStoredEntry`/`getUnitMonthlyValue` (versi per unit).
- Blok cetak `.report-print` kini bercabang: mode `all` ? judul + meta (Periode, Jumlah unit) + `section.report-print-unit` per unit (judul unit + tabel indikator) + satu `report-print-head`/tanda tangan tetap di akhir; mode `single` ? seperti sebelumnya. `openSignatureModal()` menyetel `printMode='single'`.

Rincian (`src/features/reports/ReportsPage.css`, dalam `@media print`):
- `.report-print-unit` + `.report-print-unit + .report-print-unit { break-before: page; page-break-before: always }` ? unit kedua dan seterusnya mulai di halaman baru.
- `.report-print-unit-name` (judul unit, uppercase) dan `.report-print-signatures { break-inside: avoid }`.

- Tanpa perubahan DB/migrasi. Verifikasi: `npm run lint` ? (tanpa warning), `npm run build` ?.
- Commit: `d35fcda` *Add all-units PDF print and refine Rekap print actions* (sudah di-push ke `main`; mencakup pula perapian tombol cetak, penyamaan ikon `Printer`, dan default periode **Triwulan** berjalan).
- **Sudah di-deploy** ke GitHub Pages (workflow *Deploy to GitHub Pages* dijalankan pengguna).
- Nama & NIP Direktur + Kasubbag Tata Usaha **sudah diisi** (2026-10-14) ? lihat tugas terbaru di atas; placeholder `......` tidak lagi dipakai.

## Catatan akhir sesi ? untuk besok (2026-10-13)

**Semua pekerjaan hari ini selesai, ter-commit, ter-push, dan sudah ter-deploy.**

- Tugas terakhir: **batas tabel Indikator SPM ? 10 baris + scroll internal + header sticky** ? commit `09e491d`, catatan progres `c250cd2`, Deploy GitHub Pages run #22 **success**.
- Situs live sudah memuat build terbaru (`assets/index-CrNGw22W.css`). Bila tampilan belum berubah di browser, lakukan **hard refresh (Ctrl+F5)**.
- Server dev lokal **masih berjalan** di http://localhost:5173/ ? besok bisa dimatikan (atau dibiarkan) sesuai kebutuhan.

**Rencana/lanjutan yang belum dikerjakan (untuk dipilih besok):**

- **Agregasi triwulan/tahunan** untuk Rekap lintas unit (saat ini baru per bulan).
- **Cetak PDF halaman Rekap lintas unit** ? masih ditunda atas keputusan pengguna.
- **Penyederhanaan form Tambah/Edit indikator** ? menunggu hasil diskusi dengan atasan; belum ada perubahan kode.
- Sistem **reset/ganti kata sandi dihapus total** ? jangan dibangun ulang tanpa custom SMTP.
- Tidak ada migrasi DB yang tertunda untuk dijalankan (semua migrasi terakhir sudah dieksekusi pengguna).

## Tugas terbaru (SUDAH DI-COMMIT & DI-PUSH)

**Judul:** Batasi tampilan tabel Indikator SPM (? 10 baris) dengan scroll internal (2026-10-13)

Permintaan pengguna: pada halaman **Indikator SPM**, saat filter **Semua unit** jangan langsung menampilkan semua indikator ? tampilkan maksimal **10 indikator**, sisanya dapat di-scroll ke bawah oleh pengguna. Pilihan pengguna (dikonfirmasi): **area tabel bisa di-scroll** (bukan paginasi/load-more/dropdown jumlah baris).

Rincian (`src/features/indicators/IndicatorsPage.tsx`):
- Konstanta `tablePreviewRows = 10`.
- Ref `tableWrapRef` + state `tableMaxHeight`. Effect mengukur tinggi sampai **baris ke-11** (relatif ke wadah) lalu menetapkan `maxHeight` inline; `scrollTop` direset ke 0 tiap filter/daftar berubah; menghitung ulang saat `resize`; `null` bila baris = 10 (tanpa scroll).
- Tinggi memperhitungkan border & scrollbar horizontal (`wrap.offsetHeight - wrap.clientHeight`) agar **tepat 10 baris** terlihat.
- Hint kecil di bawah tabel saat scroll aktif: "Menampilkan 10 indikator pertama ? gulir di dalam tabel untuk melihat sisanya."
- Berlaku untuk semua keadaan filter (bukan hanya "Semua unit"); unit dengan = 10 indikator tidak menampilkan scroll.

Rincian (`src/features/indicators/IndicatorsPage.css`):
- `.indicator-table-wrap` ? `overflow: auto` (sebelumnya `overflow-x: auto`).
- `.indicator-table thead th` ? `position: sticky; top: 0; z-index: 2; box-shadow: inset 0 -1px 0 var(--line)` agar header tetap terlihat saat scroll.
- Gaya `.indicator-scroll-hint`.

- Tanpa perubahan DB/migrasi. Verifikasi: `npm run lint` ?, `npm run build` ?.
- Commit: `09e491d` Limit indicators table to 10 visible rows with internal scroll (sudah di-push ke `main`).

## Tugas terbaru (SUDAH DI-COMMIT & DI-PUSH)

**Judul:** Form penandatangan & blok tanda tangan 2 kolom pada Cetak PDF (2026-10-13)

Permintaan pengguna (hasil diskusi dengan atasan): blok tanda tangan cetak PDF berisi **2 orang** ? kiri `Mengetahui,` / `Kepala Instalasi`, kanan `Pengumpul Data` / `Kepala Ruangan` (keduanya dicantumkan), masing-masing diikuti **nama** lalu **NIP**. Saat tombol **Cetak PDF** diklik muncul **form** pengisian **nama pengumpul data**, **nama kepala instalasi**, dan kedua **NIP**. Keputusan pengguna: **NIP opsional** (sebagian staf belum punya NIP), bila kosong **baris NIP tidak dicetak**; **kedua nama wajib**; **nama/NIP diingat di browser**.

Rincian (`src/features/reports/ReportsPage.tsx`):
- Blok cetak 3 kolom (Dibuat/Diverifikasi/Disahkan) diganti **2 kolom** (Kepala Instalasi & Pengumpul Data/Kepala Ruangan) memakai nilai state `signature`.
- Tombol **Cetak PDF** tidak lagi langsung `window.print()`; memanggil `openSignatureModal()`.
- **Modal form** baru (`.report-sign-*`): fieldset *Pengumpul Data ? Kepala Ruangan* (nama + NIP) & *Mengetahui ? Kepala Instalasi* (nama + NIP). Input NIP diberi label "(opsional)". Tombol **Batal** dan **Cetak** (nonaktif bila salah satu nama kosong). Tutup via Batal, klik backdrop, atau `Esc` (effect `keydown`).
- `submitSignature()` menyimpan nilai ter-trim ke state `signature` + localStorage (`spm-report-signatures`) lalu menutup modal dan menyalakan `printRequested`.
- Effect `printRequested` menjalankan `window.print()` di dalam `requestAnimationFrame` agar DOM sudah ter-flush dengan nama/NIP baru.
- Helper modul `loadSignature()` / `saveSignature()` (try/catch agar aman bila localStorage tidak tersedia).
- `src/features/reports/ReportsPage.css`: tambah gaya `.report-sign-backdrop`/`.report-sign-modal`/`.report-sign-heading`/`.report-sign-close`/`.report-sign-form`/`.report-sign-fieldset`/`.report-sign-actions` (+ varian mobile = 680px); `.report-print-signature` lebar 30% ? **40%** dan tambah `.report-print-signature small` untuk baris NIP.
- **Tempat/tanggal & garis nama cetak (2026-10-13):** baris tanggal dipindah ke atas kolom **Pengumpul Data** (`ReportsPage.tsx`: wrapper `.report-print-head` + `.report-print-place`) dan menampilkan `Muara Badak, <tanggal cetak>`, rata tengah di atas "Pengumpul Data". Garis **di atas** nama penanda tangan dihapus; kini garis berada **di bawah** nama (`ReportsPage.css`: `.report-print-signature strong` pakai `border-bottom`) dengan **panjang mengikuti panjang nama** (atribut `width` dihapus sehingga `strong` shrink-to-fit), **mepet ke nama** (`line-height: 1.15`, tanpa `padding-bottom`) dan NIP **dekat nama** dengan `margin-top: 4px` (`.report-print-signature small`).
- Tanpa perubahan DB/migrasi. Halaman Rekap lintas unit tetap tanpa cetak.
- Verifikasi: `npm run lint` ?, `npm run build` ?.
- Commit: `5509f2d` Add print signatory form and refine signature block (sudah di-push ke `main`).

## Tugas terbaru (SUDAH DI-COMMIT & DI-PUSH)

**Judul:** Hapus tampilan "Rumus capaian" di halaman Indikator SPM (2026-10-12)

Permintaan pengguna: informasi rumus capaian di halaman **Indikator SPM** tidak perlu, hapus saja. Konfirmasi pengguna: **tampilan saja, form tetap**.

Perubahan (`src/features/indicators/IndicatorsPage.tsx`):
- Hapus kolom tabel **RUMUS CAPAIAN** (header + sel `.input-type-tag`).
- Hapus kartu ringkasan **Rumus capaian** (ringkasan kini: Total indikator, Unit terdaftar).
- Hapus filter **"Semua rumus capaian"** beserta state `calculationFilter` dan penggunaannya di `filteredIndicators`.
- **Form Tambah/Edit tetap** memiliki pilihan **Rumus capaian** (`calculationLabel` & `getCalculation` masih dipakai).
- `src/features/indicators/IndicatorsPage.css`: hapus aturan `.input-type-tag` yang tak terpakai.
- Rapikan kotak ringkasan: `.indicator-summary` kini **ringkas** di desktop (`display: flex; width: fit-content; max-width: 100%`, sel `min-width: 172px`) sehingga **Total indikator** & **Unit terdaftar** sama lebar tanpa menyisakan area putih kosong. Di layar = 680px kotak dibuat **penuh lebar** (`.indicator-summary { width: 100% }`, sel `flex: 1 1 0`).
- Tanpa perubahan DB/migrasi.
- Verifikasi: `npm run lint` ?, `npm run build` ?.
- Commit: `4cc49d5` Remove calculation method display on Indicators page and tidy summary (sudah di-push ke `main`).

## Tugas terbaru (SUDAH DI-COMMIT & DI-PUSH)

**Judul:** Ringkas menu bawah mobile + perbaiki bar bawah yang naik ke tengah saat scroll (2026-10-12)

Masalah dilaporkan pengguna: (1) menu bawah mobile terlalu berhimpitan karena label panjang; (2) saat halaman di-scroll, bar menu bawah naik ke tengah.

Akar masalah: label panjang membuat item menu (hingga 9 saat admin: 8 menu + Keluar) **meluber melebihi lebar layar**; luapan horizontal ini mengacaukan posisi elemen `position: fixed` saat di-scroll.

Perbaikan:
- `src/components/layout/AppShell.tsx`:
  - `navigation[].short` baru ? label ringkas untuk mobile: Ringkasan?**Ringkas**, Input laporan?**Input**, Rekap & unduh?**Rekap**, Rekap lintas unit?**Lintas**, Indikator SPM?**Indikator**, Periode?**Periode**, Perubahan?**Audit**, Unit & pengguna?**Pengguna**.
  - Setiap tombol nav merender dua label: `.nav-text-full` (desktop) & `.nav-text-short` (mobile) + `title` untuk tooltip. Tombol Keluar memakai `<span className="nav-text">`.
- `src/components/layout/AppShell.css`:
  - Basis: `.nav-text` (ellipsis, `max-width: 100%`) + `.nav-text-short { display: none }`.
  - Bar bawah (= 680px): `.sidebar` ? `position: fixed; top: auto; right: 0; bottom: 0; left: 0; min-height/max-height: 58px; overflow: hidden`. `.side-navigation` `gap: 1px`, `.nav-link` `flex: 1 1 0; min-width: 0; overflow: hidden; font-size: 8px`. Tampilkan `.nav-text-short`, sembunyikan `.nav-text-full`. `.app-frame` diberi `min-height: 100dvh` + `padding-bottom: calc(62px + env(safe-area-inset-bottom))`.
- `src/styles/global.css`: `body { min-height: 100vh; min-height: 100dvh }` (fallback) untuk menghindari lompatan `fixed` akibat tinggi viewport dinamis di mobile.
- Tanpa perubahan DB/migrasi.
- Verifikasi: `npm run lint` ?, `npm run build` ?.
- Commit: `f9ea3f2` Compact mobile bottom nav and fix fixed bar position on scroll (sudah di-push ke `main`).

## Tugas terbaru (SUDAH DI-COMMIT & DI-PUSH)

**Judul:** Modal konfirmasi bersama (keluar, hapus indikator/unit/profil) + tombol keluar mobile (2026-10-12)

Keputusan pengguna: (1) pakai **modal kustom** (bukan `window.confirm`) untuk keluar; (2) **tambahkan** tombol keluar di mobile; (3) pakai **model pop-up yang sama** untuk **hapus indikator**, **hapus profil**, dan **hapus unit**.

Komponen baru (dipakai bersama):
- `src/components/feedback/ConfirmDialog.tsx` (+ `ConfirmDialog.css`): satu modal konfirmasi untuk semua aksi. Props: `open`, `title`, `message`, `confirmLabel` (default "Hapus"), `cancelLabel` (default "Batal"), `confirmIcon?`, `onConfirm`, `onClose`. Gaya `.confirm-backdrop`/`.confirm-dialog` (ikon `CircleAlert`, tombol Batal fokus-awal + tombol aksi merah `.confirm-dialog-confirm`), tutup via Batal / klik backdrop / `Esc`.

Rincian perubahan:
- `src/components/layout/AppShell.tsx`: tombol keluar sidebar (`.profile-button`) & tombol **Keluar** mobile (`.nav-link.nav-logout`) membuka `ConfirmDialog` (judul "Keluar dari akun", pesan "Anda yakin ingin keluar dari akun ini?"); tidak lagi langsung `signOut`. Effect `Esc` lama dihapus (dipindah ke `ConfirmDialog`).
- `src/features/indicators/IndicatorsPage.tsx`: tombol hapus baris ? set state `pendingDelete` ? `ConfirmDialog` (judul "Hapus indikator", pesan `Hapus indikator "<kode> ? <nama>"? ?`); `removeIndicator` tidak lagi memanggil `window.confirm`.
- `src/features/users/UsersPage.tsx`: tombol hapus unit & profil ? state `pendingDelete` bertipe `{ kind: 'unit' | 'profile', ? }` ? satu `ConfirmDialog` dengan judul/pesan dinamis; `removeUnit`/`removeProfile` tidak lagi memanggil `window.confirm`.
- `src/components/layout/AppShell.css`: gaya modal keluar (`.logout-*`) **dihapus** (pindah ke `ConfirmDialog.css`); `.nav-logout` mobile tetap.
- Tidak ada lagi pemakaian `window.confirm` di repo.
- Tanpa perubahan DB/migrasi.
- Verifikasi: `npm run lint` ?, `npm run build` ?.
- Commit: `385e64d` Add shared confirm dialog for logout and delete actions (sudah di-push ke `main`).

## Tugas terbaru (SUDAH DI-COMMIT & DI-PUSH)

**Judul:** Perjelas kalimat notifikasi lonceng ? hilangkan "vs" & arah minimal/maksimal (Opsi A, 2026-10-12)

Keputusan pengguna: pilih Opsi A.

Rincian (`src/components/layout/NotificationBell.tsx`):
- Notifikasi capaian di bawah standar:
  - Judul: `<unit>: <indikator> belum memenuhi standar` (sebelumnya `? di bawah standar` ? keliru arah untuk batas maksimum).
  - Detail: `Capaian <nilai><satuan> ? minimal/maksimal <target><satuan>` (arah `=` ? `maksimal`, selain itu `minimal`). Angka target dari `parseTarget().target`, satuan dari `achievementUnit()`. **Kata "vs" dihapus.**
- Notifikasi unit belum lengkap: detail jadi `X dari Y indikator belum diisi ? <periode>`.
- Helper lokal `formatMetric(value, unit)` ? satuan `%` menempel (`80%`), satuan lain berspasi (`6 menit`).
- `previewNotifications` (mode simulasi) disesuaikan ke format baru.
- Tanpa perubahan DB/migrasi.
- Verifikasi: `npm run lint` ?, `npm run build` ?.
- Commit: `7d0d4b1` Clarify notification wording with minimal/maximal instead of vs (sudah di-push ke `main`).

## Tugas terbaru (SUDAH DI-COMMIT & DI-PUSH)

**Judul:** "Terisi/kelengkapan" tidak lagi mewajibkan kolom Analisa (2026-10-12)

Keputusan pengguna: kolom Analisa tidak boleh lagi menjadi syarat hitungan "terisi/kelengkapan". Cukup nilai capaian valid (numerator; plus denominator bila rumus butuh).

Rincian (hapus syarat `analysis.trim() !== ''` di semua perhitungan "terisi"):
- `src/features/reports/InputReportPage.tsx` (`completedCount`): "terisi" = numerator (dan denominator untuk rumus `average`/`scaled`/`percentage`) tanpa analisa.
- `src/features/reports/CrossUnitPage.tsx` (`summary.completed`): sama, tanpa analisa.
- `src/features/dashboard/DashboardPage.tsx` (kolom kelengkapan per unit): sama, tanpa analisa.
- `src/components/layout/NotificationBell.tsx` (notifikasi "belum lengkap"): sama, tanpa analisa.
- Kolom **Analisa** tetap ada di form Input, Rekap, dan cetak PDF ? hanya tidak lagi memengaruhi "terisi" maupun status.
- Verifikasi: `npm run lint` ?, `npm run build` ?.
- Commit: `fa4aeb3` Count filled indicators without requiring analysis (sudah di-push ke `main`).

## Tugas terbaru (SUDAH DI-COMMIT & DI-PUSH)

**Judul:** Tombol hapus indikator + notifikasi kode indikator sudah digunakan (2026-10-12)

Keputusan pengguna: hapus indikator belum ada sebelumnya; tambahkan tombolnya di samping tombol Edit, dan beri notifikasi bila kode indikator sudah dipakai.

Rincian:
- `src/features/indicators/IndicatorsPage.tsx`:
  - Impor `Trash2`; kolom aksi tiap baris kini berisi tombol **Edit** (`Pencil`) + **Hapus** (`Trash2`), dibungkus `.indicator-actions`.
  - Fungsi `removeIndicator()`: `window.confirm` ? `delete` ke tabel `indicators` ? perbarui daftar + `notice` + `toast`. Bila indikator masih punya entri laporan (FK `23503`), penghapusan ditolak dengan pesan "?Nonaktifkan saja indikator ini.".
  - Kode duplikat: state `editingCode` (untuk mengecualikan baris yang sedang diedit, penting karena indikator pratinjau tidak punya `id`); cek klien saat `saveIndicator` ? pesan "Kode indikator "X" sudah digunakan oleh <nama>. Gunakan kode yang berbeda.". Error DB `23505` (unique `indicators.code`) juga ditangkap dengan pesan serupa.
  - Notifikasi duplikat ditampilkan **di dalam modal** (`.indicator-form-error`) + **toast**; state baru `formError` & `toast` (auto-hide 4 dtk). `formError` dibersihkan saat membuka form dan saat kode berubah.
- `src/features/indicators/IndicatorsPage.css`: gaya `.indicator-actions`, `.delete-indicator-button` (merah), `.indicator-form-error`, `.indicators-toast`.
- **Tanpa migrasi baru**: `indicators.code` sudah `unique` sejak skema awal; `report_entries.indicator_id` tanpa `on delete cascade` sehingga FK menahan penghapusan indikator yang masih terpakai.
- Verifikasi: `npm run lint` ?, `npm run build` ?.
- Commit: `79461df` Add indicator delete button and duplicate code notification (sudah di-push ke `main`).

## Tugas terakhir (SUDAH DI-COMMIT & DI-PUSH)

**Judul:** Hapus seluruh sistem reset kata sandi & ganti kata sandi (2026-10-11)

Keputusan pengguna: sistem reset kata sandi dihapus total (karena rate limit email bawaan Supabase 2/jam & butuh custom SMTP). Yang dihapus:
- `src/auth/AuthGate.tsx`: layar "ATUR ULANG KATA SANDI" (recovery), `handleUpdatePassword`, state `recovery`/`newPassword`/`confirmPassword`/`recoveryError`/`notice`, deteksi `PASSWORD_RECOVERY`, impor `KeyRound`, dan `accessToken` pada Provider.
- `src/auth/AuthContext.ts`: field `accessToken` dihapus.
- `src/features/users/UsersPage.tsx`: field "Kata sandi (opsional)" di form, `resetPassword` (tombol kunci `KeyRound`), `setPasswordForUser`, baris hint reset sandi, impor `KeyRound` & `Mail`.
- `UsersPage.css`: gaya `.row-key` dihapus. `AuthGate.css`: `.login-notice` dihapus.
- Edge Function `supabase/functions/set-password/index.ts` Dihapus dari repo.
- Kolom `profiles.email` **tetap** (dipakai untuk tampilan/edit profil), migrasi `202610110002` tetap.
- `README.md`, `AGENTS.md`, `PROGRESS.md`: bagian reset/ganti kata sandi dihapus/diperbarui.
- Verifikasi: `npm run lint` ?, `npm run build` ?.
- Commit: `81fd0db` Remove password reset and change system entirely (sudah di-push ke `main`).

## Tugas terakhir (SUDAH DI-COMMIT & DI-PUSH)

**Judul:** Manajemen pengguna lengkap - aktif/nonaktif pengguna + perbaikan Edit profil/ganti kata sandi

Rincian:
- Migrasi `supabase/migrations/202610110003_profiles_active.sql`: tambah kolom `profiles.active` (default true). Sudah dijalankan di Supabase; file migrasi tidak disertakan di repo karena sudah terapkan.
- `AuthGate.tsx`: cek `active === false` ? logout + pesan "Akun Anda telah dinonaktifkan. Hubungi administrator."
- `UsersPage.tsx`: toggle aktif/nonaktif (tidak bisa nonaktifkan diri sendiri), kolom Status (Aktif/Nonaktif), query/load `active`.
- `UsersPage.css`: gaya badge status & tombol toggle (`Power`).
- Verifikasi: `npm run lint` ?, `npm run build` ?.
- Commit: `82ba5d7` Add account deactivation, admin password change via edge function, and edit feedback (sudah di-push ke `main`).

Di dalam commit `82ba5d7` juga termasuk perbaikan laporan pengguna (Edit profil/ganti sandi): auto-scroll+sorot form saat Edit, field "Kata sandi (opsional)" via Edge Function `set-password`, dan toast umpan balik reset sandi.

## Tugas dilaporkan pengguna (sudah diperbaiki, SUDAH DI-COMMIT & DI-PUSH)

**Judul:** Edit profil & ganti kata sandi "tidak terjadi apa-apa" (2026-10-11)

Rincian perbaikan (semua 3 dipilih pengguna):
- **Auto-scroll & sorot form saat Edit** ? `startEditProfile` kini `scrollIntoView` ke form + highlight sementara (`.is-highlight` 1,4 dtk) sehingga perubahan form terlihat.
- **Input kata sandi di form Edit** ? field "Kata sandi (opsional)" (min. 8 karakter, kosongkan bila tidak diubah). Saat diisi, `saveProfile` memanggil Edge Function **`set-password`** (`supabase/functions/set-password/index.ts`) setelah profil tersimpan. Karena `service_role` tidak boleh di frontend, ganti sandi admin memakai Edge Function yang memverifikasi JWT sesi + cek `manage_users`/admin, lalu `admin.updateUserById`. `AuthContext`/`AuthGate` kini mengekspos `accessToken`.
- **Umpan balik reset sandi** ? `resetPassword`/`toggleActive`/hapus unit/profil kini juga menampilkan **toast** di pojok kanan bawah (auto-hide 4 dtk) selain pesan di atas, jadi sukses/gagal terlihat dari mana pun layar berada.
- Verifikasi: `npm run lint` ?, `npm run build` ?.
- **Status saat ini:** fitur di atas **dibatalkan** ? sistem reset/ganti kata sandi dihapus total atas permintaan pengguna (lihat tugas terakhir). Yang bertahan: auto-scroll+sorot form saat Edit dan toast umpan balik. Commit `82ba5d7`.

## Tugas sebelumnya (SUDAH DI-COMMIT & DI-PUSH)

**Judul:** Manajemen pengguna & unit (edit, izin per pengguna, reset sandi, atur ulang sandi)

Rincian:
- Migrasi `supabase/migrations/202610110002_profiles_email.sql`: tambah kolom `profiles.email` untuk `resetPasswordForEmail`.
- `AuthGate.tsx`: halaman set ulang kata sandi (`type=recovery`), `updateUser`, pesan sukses & logout.
- `AuthGate.css`: `.login-notice`.
- `UsersPage.tsx`: edit unit (kode/nama), edit profil (nama/email/peran/unit), ganti peran lama, atur permission per pengguna, kirim reset sandi ke email profil, mode create/edit.
- `UsersPage.css`: responsif + gaya checkbox/tombol aksi.
- Perlu dijalankan: `supabase/migrations/202610110002_profiles_email.sql`; pastikan Redirect URL Supabase mengarah ke base URL GitHub Pages.
- Verifikasi: `npm run lint` ?, `npm run build` ?.
- Commit: `b1e9371`.

## Tugas sebelumnya (SUDAH DI-COMMIT & DI-PUSH)

**Judul:** Rumus capaian baru "Nilai capaian langsung" (tanpa numerator/denominator)

Rincian:
- Pilihan rumus capaian ke-5 `direct` ? pengguna langsung mengisi nilai capaian tanpa numerator/denominator. Nilai capaian disimpan di kolom `report_entries.numerator` (denominator `null`), jadi **tanpa** perubahan skema tabel data.
- Tipe: `IndicatorCalculation` (`sample-indicators.ts`), `SpmIndicator.calculation_method` (`spm-data.ts`), `AchievementIndicator.calculation_method` (`spm-achievement.ts`) ditambah `'direct'`.
- `src/lib/spm-achievement.ts`: `achievement()` mengembalikan `numerator` untuk `direct` (sama seperti `numerator`); `achievementUnit()` pakai `unit_label`.
- `src/features/indicators/IndicatorsPage.tsx`: label `direct: 'Nilai capaian langsung'`; ringkasan "Rumus capaian" 4?5; pemetaan `type` `direct` ? `number`; pratinjau hasil menampilkan "Nilai capaian langsung".
- `src/features/reports/InputReportPage.tsx`: helper `entryCalculation()`; baris `direct` menampilkan satu input **Capaian** (kolom numerator) dan `?` di kolom denominator; `getAchievement()`/`completedCount` memperlakukan `direct` seperti `numerator`.
- `src/features/reports/ReportsPage.tsx`: `getAchievement()` + pemetaan `type` disamakan.
- Kelengkapan: `CrossUnitPage.tsx`, `NotificationBell.tsx`, `DashboardPage.tsx` (`needsDenominator` false untuk `numerator` **dan** `direct`).
- Data contoh: indikator `IGD-09` "Skor kepuasan pelanggan Gawat Darurat" (`direct`) ditambah untuk mode pratinjau.
- Migrasi baru `supabase/migrations/202610110001_allow_direct_calculation.sql`: memperbarui check constraint `indicators_calculation_method_check` agar mengizinkan `'direct'`. **Perlu dijalankan pengguna** di Supabase SQL Editor.
- `README.md`: daftar migrasi diperbarui.
- Verifikasi: `npm run lint` ? (tanpa warning), `npm run build` ?.
- Commit: `d56e320` Add direct achievement method and numerator-only capaian (sudah di-push ke `main`).

## Tugas sebelumnya (SUDAH DI-COMMIT & DI-PUSH)

**Judul:** Capaian formula "Nilai numerator" cukup dengan numerator

Rincian:
- Masalah: indikator berformula `numerator` (label "Nilai numerator") baru menampilkan capaian bila denominator juga diisi. Denominator tidak dibutuhkan untuk formula ini.
- `src/lib/spm-achievement.ts`: `achievement()` mengembalikan `numerator` lebih dulu saat `calculation_method === 'numerator'`; syarat denominator hanya untuk `average`/`scaled`/`percentage`.
- `src/features/reports/InputReportPage.tsx`: `getAchievement()` menghitung `calculation` lebih dulu; metode `numerator` cukup numerator (denominator kosong tetap keluar capaian). `completedCount` menghitung "terisi" tanpa denominator untuk metode `numerator`.
- `src/features/reports/ReportsPage.tsx`: `getAchievement()` disamakan.
- Perhitungan kelengkapan disamakan agar konsisten: `CrossUnitPage.tsx` (`summary`), `NotificationBell.tsx` (notifikasi kelengkapan unit), `DashboardPage.tsx` (query `report_entries` kini ikut `indicator_id` untuk memetakan metode).
- Verifikasi: `npm run lint` ? (tanpa warning), `npm run build` ?.
- Commit: `d56e320` (digabung dengan rumus capaian langsung, sudah di-push ke `main`).

## Tugas sebelumnya (SUDAH DI-COMMIT & DI-PUSH)

**Judul:** Rekap lintas unit per bulan (matriks indikator ? unit)

Rincian:
- File baru `src/lib/spm-achievement.ts`: util capaian bersama ? `parseTarget(standard)` (arah `=`/`<` = batas atas, selain itu minimum), `achievement(entry, indicator)` (percentage/average/scaled/numerator; `null` bila denominator = 0), `meetsStandard`, `formatValue`, `formatAchievement`. `NotificationBell.tsx` direfaktor memakai util ini (definisi lokal dihapus).
- `src/types/spm.ts`: `AppPage` ditambah `'crossunit'`.
- `src/lib/access.ts`: `crossunit` untuk `quality`, `leadership`, `admin` (bukan officer/unit_head).
- `src/components/layout/AppShell.tsx`: item menu **Rekap lintas unit** (ikon `Table2`) di grup RUANG KERJA.
- `src/App.tsx`: impor & render `CrossUnitPage` untuk `page === 'crossunit'`.
- File baru `src/features/reports/CrossUnitPage.tsx` + `CrossUnitPage.css`:
  - Filter **Periode** (default bulan berjalan), **Unit**, dan **Cari indikator**.
  - **A. Ringkasan per unit** ? kolom Unit ? Indikator ? Terisi ? Kelengkapan (%) ? Memenuhi standar (met/total + %) ? Status. Diurut status terburuk lalu kelengkapan terendah. Klik baris ? buka **C**.
  - **B. Matriks indikator ? unit** ? baris = indikator, kolom = unit; sel hijau (memenuhi standar), merah (di bawah), `?` (belum ada data / tidak berlaku), scroll horizontal.
  - **C. Detail unit** ? Indikator ? Standar ? Numerator ? Denominator ? Capaian ? Status ? Analisa, muncul saat baris ringkasan dipilih.
  - Aturan Status: **Baik** (kelengkapan 100% & semua memenuhi), **Cukup** (kelengkapan = 80%), **Perlu perhatian** (< 80%), **Belum diisi** (0 entri). "Memenuhi standar" = pembilang indikator yang memenuhi, penyebut jumlah indikator aktif unit.
  - Indikator berlaku per unit = `active` dengan `unit_id` kosong (global) atau milik unit.
  - Mode pratinjau memakai `sampleUnits`. Cetak PDF halaman ini **ditunda** (keputusan pengguna).
- Verifikasi: `npm run lint` ? (tanpa warning), `npm run build` ?.
- Commit: `a1b07b3` Add cross-unit monthly recap with indicator-by-unit matrix (sudah di-push ke `main`).

## Tugas sebelumnya (SUDAH DI-COMMIT & DI-PUSH)

**Judul:** Cetak PDF laporan resmi (kop, judul, periode, tabel, tanda tangan)

Rincian:
- `ReportsPage.tsx`: **tombol "Unduh laporan" (CSV) dihapus**; kini hanya tombol **Cetak PDF** (`Printer`). Fungsi `downloadReport`/`csvCell` dan impor `ArrowDownToLine` ikut dihapus. Blok `.report-print` (tersembunyi di layar, `aria-hidden`) berisi **kop RSUD** (logo + nama), **judul** "Laporan Capaian Standar Pelayanan Minimal", **meta** (unit, periode, jumlah indikator), **tabel**, tanggal cetak, dan **blok tanda tangan** 3 kolom (Petugas unit, Panitia Mutu, Direktur RSUD AMI).
- Format cetak: **landscape ukuran 8.5 ? 13 in**, **font Times New Roman**, kolom dibuat ramping (`table-layout: fixed` + `<colgroup>`), kolom **Definisi Operasional** ditambahkan **setelah Indikator** (wrap text), kolom Standar/Numerator/Denominator/Capaian **rata tengah (middle)**, **kode indikator tidak dicetak**.
- Penyesuaian lebar kolom: khusus **tahunan**, kolom Standar dikecilkan (10% ? 7%) dan Definisi (24% ? 21%) agar 12 kolom bulan lebih lebar (?48% total); triwulan/bulanan tetap.
- Label bulan pada cetakan **tahunan** disingkat (`shortMonths`: Jan, Feb, Mar, Apr, Mei, Jun, Jul, Agu, Sep, Okt, Nov, Des). Hanya memengaruhi header cetak tahunan; triwulan, bulanan, tampilan layar, dan database tidak berubah.
- Kop cetak diperbarui: **dua logo berdampingan** di kiri (logo `assets/logo kutai kartanegara.png` lalu `assets/logo-rsud-ami.png`), disusul teks tengah 4 baris tebal (PEMERINTAH KUTAI KARTANEGARA / DINAS KESEHATAN / UNIT ORGANISASI BERSIFAT KHUSUS / RUMAH SAKIT UMUM DAERAH AJI MUHAMMAD IDRIS) + 2 baris alamat kecil tanpa tebal (Jl. Poros Muara Badak-Marangkayu ? Kode Pos 75382, Pos-el). Judul laporan & blok tanda tangan tetap.
- Tata letak kop lanjutan: **logo Kutai Kartanegara di kiri teks, logo RSUD AMI di kanan teks**; tinggi logo disamakan dengan tinggi blok teks kop (`height: 100px`, `aspect-ratio: 1`, `object-fit: contain`); `letter-spacing` ditambah (`.06em` untuk 4 baris judul, `.02em` untuk alamat) agar rapi.
- Cetak memakai `window.print()` tanpa dependensi baru; `printDate` dihitung niveau modul (mengikuti pola `DashboardPage`) agar lolos aturan react purity.
- `ReportsPage.css`: gaya `.reports-heading-actions` + `@media print` (sembunyikan sidebar/topbar/footer & elemen non-cetak, header tabel berulang antar-halaman, baris tidak terpotong).
- Tabel cetak memakai **semua** indikator unit (bukan hasil filter pencarian layar).
- Verifikasi: `npm run lint` ? (tanpa warning), `npm run build` ?.
- Commit: `5e628fa` Add printable PDF report with letterhead and drop CSV export (sudah di-push ke `main`).

## Tugas sebelumnya (SELESAI)

**Judul:** Fungsi tombol notifikasi (lonceng) di topbar

Rincian:
- `src/components/layout/NotificationBell.tsx` (+ `.css`) BARU: dropdown notifikasi di topbar `AppShell`, badge jumlah (merah) untuk item `danger`/`warning`, klik item menuju halaman terkait, tutup saat klik di luar. Mode pratinjau menampilkan contoh notifikasi statis.
- Sumber data hanya dari tabel yang ada (tanpa migrasi/tabel baru): `report_periods`, `units`, `indicators`, `reports`, `report_entries`, `profiles`.
- Tiga jenis notifikasi (pilihan pengguna): (1) **Kelengkapan unit** ? unit belum mengisi/belum lengkap pada periode berjalan (menuju `entry`); (2) **Indikator di bawah standar** ? capaian vs `standard` (bandingkan angka pada `standard`, arah `=` = batas atas, selain itu minimum), menuju `reports`; (3) **Periode & penguncian** ? periode berjalan terkunci atau akan dikunci = 7 hari (menuju `periods` untuk admin, selain itu `reports`).
- Cakupan unit mengikuti profil: `unit_id` diisi ? hanya unit itu; kosong (admin/quality/leadership) ? semua unit.
- `AppShell.tsx`: tombol lonceng statis diganti `<NotificationBell onNavigate={onNavigate} />`; impor `Bell` dipindah ke komponen.
- Verifikasi: `npm run lint` ? (tanpa warning), `npm run build` ?.
- Commit: `de9078f` Add topbar notification bell and tidy audit page display (sudah di-push ke `main`).

## Tugas sebelumnya (SELESAI)

**Judul:** Rapikan tampilan menu Perubahan (Audit)

Rincian:
- `AuditPage.tsx`: tidak lagi menampilkan UUID. `indicator_id`/`unit_id` di-resolve ke nama indikator/unit dan dipakai sebagai konteks pada judul (mis. "Entri indikator diperbarui ? Waktu tanggap dokter").
- Hanya menampilkan field yang benar-benar berubah, dengan label ramah (Numerator, Denominator, Analisa, Catatan bukti, Periode) dan format `nilai lama ? nilai baru`; judul + "Diubah oleh <nama>" tetap.
- `AuditPage.css`: `.audit-values` (dua kotak) diganti `.audit-changes` (satu blok teks).
- `data/demo.ts`: `demoAudit` disesuaikan ke bentuk baru (`title`, `changes`, `person`, `date`).
- Verifikasi: `npm run lint` ? (tanpa warning), `npm run build` ?.
- Commit: `de9078f` (digabung dengan fitur notifikasi lonceng).

## Tugas sebelumnya (SELESAI)

**Judul:** Akses menu & hak tulis sesuai peran

Rincian:
- `src/lib/access.ts` (BARU): peta `allowedPages(role, isPreview)`. officer = Ringkasan/Input/Rekap; unit_head, quality, leadership = + Indikator SPM; admin = semua; preview = semua.
- `src/auth/AuthContext.ts`: `AuthState` ditambah `role` dan `permissions`.
- `src/auth/AuthGate.tsx`: memuat `profiles.role` & `permissions` setelah sesi ada, menyediakannya lewat context.
- `src/components/layout/AppShell.tsx`: navigasi difilter per peran (grup kosong disembunyikan) + label peran di profil.
- `src/App.tsx`: halaman terlarang dialihkan ke Ringkasan (derivasi saat render, bukan efek).
- `src/features/users/UsersPage.tsx`: preset `permissions` per peran disamakan dengan spec (unit_head/quality/leadership dapat `manage_indicators`; quality/leadership `input_reports` true & `view_audit` false).
- `src/features/reports/InputReportPage.tsx`: pengguna `view_all_reports`/`manage_users` bisa input unit mana pun; petugas tetap hanya unit sendiri.
- Migrasi `supabase/migrations/202610090004_cross_unit_write.sql`: policy insert/update `reports` & `report_entries` juga mengizinkan `view_all_reports` (Mutu/Pimpinan menulis lintas unit).
- Keputusan: Pimpinan & Mutu punya menu Indikator SPM (lihat & edit), sama seperti Kepala unit; input laporan lintas unit karena tidak terikat unit.
- Verifikasi: `npm run lint` ? (tanpa warning), `npm run build` ?.
- **Perlu tindak lanjut pengguna:** jalankan migrasi `202610090004_cross_unit_write.sql` di Supabase SQL Editor.
- Permission profil lama (officer/unit_head/quality/leadership) **sudah dinormalkan** pengguna via `update public.profiles ... case role ...` (2026-10-09).
- Commit: `a6110d0` Add role-based menu access and cross-unit write for quality and leadership (sudah di-push ke `main`).

## Tugas sebelumnya (SELESAI)

**Judul:** Filter tahun + periode otomatis + baca lintas unit (tulis tetap unit sendiri)

Rincian:
- Task 1: `ReportsPage.tsx` ? pilihan TAHUN diambil dari `report_periods` yang benar-benar ada (semua tahun, termasuk tahun lampau untuk audit), bukan lagi `tahunIni ? 1`; default ke tahun berjalan bila tersedia.
- Task 2: migrasi `supabase/migrations/202610090002_ensure_reporting_periods.sql` ? fungsi `public.spm_ensure_periods()` (security definer) membuat periode Jan?Des tahun berjalan tanpa menghapus tahun lampau; dijadwalkan `pg_cron` `spm-ensure-periods` (best-effort).
- Task 3: migrasi `supabase/migrations/202610090003_cross_unit_read.sql` ? RLS SELECT `reports`, `report_entries`, dan `indicators` aktif dibuka untuk semua `authenticated`; policy insert/update TIDAK diubah sehingga penulisan tetap terbatas unit sendiri (`manage_users` boleh semua unit).
- `InputReportPage.tsx`: dropdown unit menampilkan semua unit; unit selain milik profil ditampilkan **hanya-baca** (input & tombol simpan nonaktif) dengan catatan "Mode lihat saja".
- `App.tsx`: memanggil `spm_ensure_periods()` lalu `spm_lock_past_periods()` saat aplikasi dibuka.
- `README.md` & `AGENTS.md`: dokumentasi diperbarui (bagian "Akses baca dan tulis").
- Verifikasi: `npm run lint` ?, `npm run build` ?.
- Migrasi `202610090002` dan `202610090003` **sudah dijalankan** pengguna di Supabase SQL Editor (2026-10-09).
- Verifikasi: `npm run lint` ?, `npm run build` ?.
- Commit: `8d725da` Add cross-unit read, auto periods, and year filter from real periods (sudah di-push ke `main`).

## Tugas sebelumnya (SELESAI)

**Judul:** Penguncian otomatis bulan lampau + pembukaan oleh admin

Rincian:
- Migrasi `supabase/migrations/202610090001_auto_lock_past_periods.sql`: kolom `report_periods.manually_opened`, fungsi `public.spm_lock_past_periods()` (security definer), jadwal `pg_cron` `spm-lock-past-periods`.
- `App.tsx`: memanggil `rpc('spm_lock_past_periods')` tiap aplikasi dibuka (fallback bila pg_cron tidak aktif).
- `PeriodsPage.tsx`: tombol Buka/Kunci hanya tampil untuk `admin`/permission `manage_periods`; membuka periode menandai `manually_opened = true` agar tidak terkunci ulang.
- `README.md`: dokumentasi migrasi 003 + bagian penguncian otomatis.
- Migrasi 003 **sudah dijalankan** pengguna di Supabase SQL Editor (2026-10-09).
- Verifikasi: `npm run lint` ?, `npm run build` ?.
- Commit: `3c93150` Auto-lock past reporting periods and allow admin reopen.

## Tugas sebelumnya (SELESAI)

**Judul:** Hapus kartu metrik "Periode terkunci" di Ringkasan

Rincian:
- Kartu dianggap tidak penting/duplikat dengan panel "Perlu perhatian" & kolom KONDISI.
- `DashboardPage.tsx`: hapus `<article>` kartu + properti `locked` dari state `totals`.
- `DashboardPage.css`: `.metric-grid` dari 4 ? 3 kolom.
- Verifikasi: `npm run lint` ?, `npm run build` ?.
- Commit: `d158552` Remove locked-period metric card from dashboard.

## Tugas sebelumnya (SELESAI)

**Judul:** Hapus unit terdaftar & profil pengguna oleh admin

Rincian:
- `UsersPage.tsx`: kolom `AKSI` + tombol hapus (`Trash2`) di tabel unit terdaftar & profil pengguna.
- Tombol hanya tampil bila pengguna berperan `admin` atau punya permission `manage_users`.
- Aksi hapus pakai `window.confirm`, `delete()` ke tabel `units`/`profiles`, lalu memperbarui daftar & pesan sukses/galat.
- Hapus profil hanya melepas baris profil (akun Auth tidak dihapus); RLS & FK tetap menjaga integritas.
- Verifikasi: `npm run lint` ?, `npm run build` ?.
- Commit: `e74fcf2` Allow admins to delete units and user profiles.

## Tugas sebelumnya (SELESAI)

**Judul:** Perbaikan teks halaman Unit & pengguna

Rincian:
- Hapus catatan `Buat akun terlebih dahulu di Supabase Authentication...` beserta impor `CircleAlert` di `UsersPage.tsx`.
- Label `UID pengguna Auth` ? `UID Pengguna`; placeholder `UUID dari Supabase Auth` ? `Masukan UID`.
- Commit: `5a2c04d` Simplify Unit and user management copy.

## Tugas sebelumnya (SELESAI)

**Judul:** Top progress/loading bar hijau saat login & buka menu

Rincian:
- Komponen `src/components/feedback/ProgressBar.tsx` (+ `ProgressBar.css`) dan hook `src/components/feedback/progressContext.ts`.
- `ProgressProvider` dipasang di `main.tsx`; bar hijau 3px di atas layar.
- `AuthGate.tsx`: bar jalan saat memeriksa sesi & submit login. `App.tsx`: bar jalan tiap `activePage` berubah.
- Commit: `fdae42f` Add green top progress bar for login and navigation.

## Tugas sebelumnya (SELESAI)

**Judul:** Pasang logo RSUD AMI + rombak tampilan login (tema hijau dashboard)

Rincian:
- `src/assets/logo-rsud-ami.png` dipakai di sidebar (`AppShell.tsx`) dan halaman login (`AuthGate.tsx`).
- `public/logo-rsud-ami.png` sebagai favicon & apple-touch-icon (`index.html`).
- `AuthGate.css`: latar gradien hijau (`#173e36` ? `#1f5a4a`); kartu login putih dipusatkan.
- `AuthGate.tsx`: judul ? `STANDAR PELAYANAN MINIMAL`; subjudul ? `----Masukkan Email & Kata Sandi Anda----`; tombol ? `MASUK`.
- Commit: `303e4a8` Apply RSUD AMI logo and redesign login page with green theme.

## Tugas sebelum (SELESAI)

**Judul:** Input laporan default ke bulan berjalan + aktifkan fitur unduh pada Rekap & Unduh

Rincian:
- Halaman input laporan saat dibuka otomatis memilih periode/bulan berjalan.
- Fitur unduh pada halaman Rekap diaktifkan (ekspor CSV).
- Perapian tata letak sidebar.

Commit terkait:
- `41fc40b` Default input to running period and tidy sidebar layout
- `0e045cb` Enable report download as CSV export

## Catatan proses (WAJIB)

- Setiap ada perubahan kode/file, `PROGRESS.md` DAN `AGENTS.md` harus diperbarui pada perubahan yang sama (lihat alur kerja di `AGENTS.md`).
- **Commit/push HANYA setelah perintah eksplisit pengguna** (setelah fix diverifikasi lokal). Insiden 2026-10-14: commit `5a08244` (multi-unit) di-commit **dan** di-push `origin/main` oleh agen tanpa perintah pengguna, sekaligus tanpa memperbarui `AGENTS.md`/`PROGRESS.md`. Jangan diulang; aturan ini tidak boleh diubah sendiri oleh agen.
- **Alur commit/push/deploy:** pengguna memerintahkan commit & push setelah fix lokal selesai ? agen otomatis push ke `main` di GitHub ? pengguna tinggal menjalankan **Actions ? Deploy to GitHub Pages ? Run workflow** di GitHub web. Jangan commit/push tanpa perintah eksplisit.
- **Key Supabase & deploy:** frontend memakai key **publishable** (`sb_publishable_?`) ? `.env.local` lokal dan secret GitHub `VITE_SUPABASE_ANON_KEY` harus **berisi nilai yang sama**; secret hanya terpakai saat workflow build berjalan, jadi **setiap mengubah secret wajib menjalankan ulang workflow**. Bukti cepat: nama file bundle JS di situs live berubah dan isinya memuat `sb_publishable_` (bukan `eyJ?`).

## Rencana fitur yang disetujui (belum dikerjakan)

- **Manajemen pengguna lengkap**: edit profil, aktif/nonaktif (`profiles.active` + cek RLS/AuthGate). Sistem **reset/ganti kata sandi sudah dihapus total** (2026-10-11) karena rate limit email bawaan Supabase. Kalaupun ingin lagi di masa depan: pakai custom SMTP + kemungkinan butuh migrasi/halaman atur ulang.
- **Agregasi triwulan/tahunan** untuk Rekap lintas unit (saat ini baru per bulan).
- **Cetak PDF halaman Rekap lintas unit** (ditunda atas keputusan pengguna).
- **Penyederhanaan tampilan form Tambah/Edit indikator** ? usulan Tahap 1 + pratinjau sudah disiapkan (label rumus jadi "nama jenis hasil", pengelompokan 3 seksi, kartu pilihan rumus, panel pratinjau capaian & arah standar, bantuan arah `=`/`=`, satuan otomatis, tahun berlaku dinamis; tanpa ubah DB). **DITUNDA/DIABAIKAN dulu** (2026-10-10) ? pengguna akan berdiskusi dengan atasan mengenai tampilan yang diinginkan sebelum dilanjutkan. Belum ada perubahan kode.

- **Blok tanda tangan** pada cetak PDF **sudah diputuskan (2026-10-13)** dan diimplementasikan: 2 kolom (Kiri Mengetahui/Kepala Instalasi; Kanan Pengumpul Data/Kepala Ruangan) + form isian nama & NIP (NIP opsional, diingat di browser). Lihat tugas terbaru.
- **Status fitur cetak PDF:** dianggap **cukup untuk sementara** oleh pengguna (kop & format sudah disetujui).

## Langkah berikutnya

- **Sesi berikutnya (rencana setelah 2026-10-14):**
  - Tugas **scoping halaman Indikator SPM per unit + hapus peran `quality` (Mutu)** (2026-10-14) **selesai di kode, migrasi sudah dijalankan pengguna (sukses), sudah di-commit & di-push (`784e4e5`), dan sudah ter-deploy** (Deploy to GitHub Pages **run #30**, head `784e4e5`). Situs live memuat `assets/index-CkZ7ZXKN.js`. Sisa: **uji fungsional manual** (login sebagai Kepala Instalasi ? Indikator SPM hanya unitnya + global; Unit & pengguna tanpa akun Mutu; Ringkasan tetap semua indikator).
  - Tugas **perbaikan bug `getMonthRange`/`profileUnitIds` + harness uji vitest** dan **penyederhanaan halaman Unit & pengguna (tab + modal, tabel 10 baris)** (2026-10-14) **sudah selesai, ter-commit (`e67ac21`), ter-push, dan ter-deploy** (run #29).
  - Tugas **Multi-unit per profil (`unit_ids`) + pembaruan scope unit** (2026-10-14) **sudah selesai**: commit `5a08244`, migrasi dijalankan pengguna, **sudah ter-deploy** (run #25; run #26?#28 untuk head `5bef35a`), dan dokumentasi (`AGENTS.md`, `README.md`, `PROGRESS.md`) sudah disesuaikan (commit `5bef35a` + pembaruan sesi ini).
  - Tugas **Cetak PDF semua unit dalam satu dokumen + penandatangan tetap (Direktur & Kasubbag Tata Usaha)** (2026-10-14) **sudah selesai, ter-commit (`d35fcda`), ter-push, dan ter-deploy**; **nama & NIP penandatangan sudah terisi** (Ns. Achmad Fauzan, S.Kep ? 19760625 199603 1 001; Suriami, SKM.,M.Kes ? 19731230 200701 2 011) lewat commit `b25aeba` ? juga **sudah di-deploy** (run #24).
  - Tugas **halaman Rekap default membuka Bulanan (bulan berjalan)** (2026-10-14) ? **dibatalkan**: default dikembalikan ke **Triwulan** (periode berjalan) di entri terbaru (ikut ter-commit di `d35fcda`).
  - Tugas **perapian tombol cetak (Cetak semua unit vs Cetak PDF)** (2026-10-14) **sudah selesai, ter-commit (`d35fcda`), ter-push, dan ter-deploy**; ikon kedua tombol disamakan ke ikon **printer** (`Printer`).
  - Tugas **batasi tampilan tabel Indikator SPM (? 10 baris) dengan scroll internal + header sticky** (2026-10-13) **sudah selesai & diterbitkan** (`09e491d`).
  - Tugas **form penandatangan + blok tanda tangan 2 kolom**, **tempat/tanggal di atas kolom Pengumpul Data (`Muara Badak, <tanggal>`), dan garis bawah pada nama penanda tangan** (2026-10-13) **sudah selesai & diterbitkan** (`5509f2d`).
  - Tugas **hapus tampilan "Rumus capaian" di halaman Indikator SPM + rapikan kotak ringkasan (compact)** (2026-10-12) **sudah selesai & diterbitkan** (`4cc49d5`).
  - Tugas **ringkas navigasi mobile + perbaikan posisi bar bawah** (2026-10-12) **sudah selesai & diterbitkan** (`f9ea3f2`).
  - Tugas **modal konfirmasi bersama (keluar + hapus indikator/unit/profil) + tombol keluar mobile** (2026-10-12) **sudah selesai & diterbitkan** (`385e64d`).
  - Tugas **format teks notifikasi lonceng (Opsi A)** (2026-10-12) **sudah selesai & diterbitkan** (`7d0d4b1`).
  - Tugas **"terisi/kelengkapan" tanpa Analisa** (2026-10-12) **sudah selesai & diterbitkan** (`fa4aeb3`).
  - Tugas **tombol hapus indikator + notifikasi kode duplikat** (2026-10-12) **sudah selesai & diterbitkan** (`79461df`).
  - `manajemen pengguna` **sudah selesai & diterbitkan** (edit profil, aktif/nonaktif, hapus unit/profil). Sistem **reset/ganti kata sandi dihapus total** ? jangan dibangun ulang tanpa custom SMTP.
  - Migrasi `202610110001_allow_direct_calculation.sql` (rumus "Nilai capaian langsung") **sudah dijalankan pengguna** (2026-10-11).
  - Sisa rencana lanjutan dari awal: **Agregasi triwulan/tahunan** untuk Rekap lintas unit; **Cetak PDF halaman Rekap lintas unit** (ditunda); **penyederhanaan form Tambah indikator** (menunggu diskusi dengan atasan); pengaturan **blok tanda tangan** cetak PDF (menunggu diskusi).

## Riwayat singkat (git)

- `784e4e5` Scope SPM indicators to user units and remove quality role
- `e67ac21` Add bug fixes + vitest UI harness; fix getMonthRange TZ + profileUnitIds dedupe
- `5bef35a` Document multi-unit profile unit_ids support
- `5a08244` Support multi-unit per profile with unit_ids array and scope updates
- `4ab1330` Update PROGRESS after signatory deploy
- `b25aeba` Fill all-units print signatories with director and head of administration
- `d35fcda` Add all-units PDF print and refine Rekap print actions
- `c250cd2` Update PROGRESS after indicators table scroll commit
- `09e491d` Limit indicators table to 10 visible rows with internal scroll
- `5509f2d` Add print signatory form and refine signature block
- `4cc49d5` Remove calculation method display on Indicators page and tidy summary
- `f9ea3f2` Compact mobile bottom nav and fix fixed bar position on scroll
- `385e64d` Add shared confirm dialog for logout and delete actions
- `7d0d4b1` Clarify notification wording with minimal/maximal instead of vs
- `fa4aeb3` Count filled indicators without requiring analysis
- `79461df` Add indicator delete button and duplicate code notification
- `8b817cc` Update PROGRESS: confirm direct achievement migration applied
- `78757b6` Update PROGRESS after removing password reset system
- `81fd0db` Remove password reset and change system entirely
- `3dc112b` Update PROGRESS after account management and edit fixes commit
- `82ba5d7` Add account deactivation, admin password change via edge function, and edit feedback
- `b1e9371` Add user management improvements: edit unit/profile, permissions, reset password, recovery screen
- `1a033e1` Update PROGRESS after direct achievement method commit
- `d56e320` Add direct achievement method and numerator-only capaian
- `194f4bd` Update PROGRESS after cross-unit recap commit
- `a1b07b3` Add cross-unit monthly recap with indicator-by-unit matrix
- `440892b` Update PROGRESS after PDF report commit
- `5e628fa` Add printable PDF report with letterhead and drop CSV export
- `3d8b7ff` Update PROGRESS after notification bell
- `de9078f` Add topbar notification bell and tidy audit page display
- `a6110d0` Add role-based menu access and cross-unit write for quality and leadership
- `8d725da` Add cross-unit read, auto periods, and year filter from real periods
- `0805809` Tidy PROGRESS task history
- `e8baccb` Update PROGRESS for delete, dashboard, and period locking
- `3c93150` Auto-lock past reporting periods and allow admin reopen
- `d158552` Remove locked-period metric card from dashboard
- `e74fcf2` Allow admins to delete units and user profiles
- `c1fdd08` Update PROGRESS after progress bar and users copy
- `5a2c04d` Simplify Unit and user management copy
- `fdae42f` Add green top progress bar for login and navigation
- `303e4a8` Apply RSUD AMI logo and redesign login page with green theme
- `41fc40b` Default input to running period and tidy sidebar layout
- `0e045cb` Enable report download as CSV export
- `6cd99f2` Connect app pages to Supabase and add unit & user management
- `bc669df` Initial project setup for SPM RSUD AMI
