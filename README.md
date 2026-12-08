# Pelaporan SPM RSUD AMI

Fondasi aplikasi pelaporan Standar Pelayanan Minimal berbasis React, TypeScript, Vite, dan Supabase. Kode fitur berada di `src/features`, komponen bersama di `src/components`, autentikasi di `src/auth`, dan stylesheet diletakkan dekat dengan modul yang menggunakannya. `index.html` hanya memuat metadata dan root aplikasi.

## Menjalankan lokal

1. Jalankan `npm install`.
2. Salin `.env.example` menjadi `.env.local`.
3. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dari pengaturan proyek Supabase.
4. Untuk database baru, jalankan secara berurutan `supabase/migrations/202610060001_initial_spm_schema.sql`, `202610080001_connect_app_data.sql`, `202610090001_auto_lock_past_periods.sql`, `202610090002_ensure_reporting_periods.sql`, `202610090003_cross_unit_read.sql`, `202610090004_cross_unit_write.sql`, `202610110001_allow_direct_calculation.sql`, `202610110002_profiles_email.sql`, `202610110003_profiles_active.sql`, `202610140001_profile_multi_units.sql`, `202610150001_scope_indicators_and_drop_quality.sql`, `202611020001_allow_free_text_calculation.sql`, `202611030001_enforce_active_profiles.sql`, `202611030002_block_future_period_entries.sql`, `202611050001_indicator_helper_records.sql`, `202611050002_indicator_helper_min_sample.sql`, `202612010001_indicator_dictionary_files.sql`, `202612080001_indicator_versions.sql`, `202612080002_indicator_audit.sql`, `202612080003_indicator_year_rollover.sql`, dan `202612080004_indicator_usage_first_year.sql` melalui Supabase SQL Editor. Jangan jalankan migration 002 yang lama karena skemanya tidak cocok. Jika migration 002 pernah gagal setelah migration 001, jalankan dahulu fase pada `supabase/setup/01_repair_direct_entry_audit.sql`.
5. Buat akun pertama di Supabase Auth dan profil administrator melalui SQL tepercaya. Setelah login sebagai admin, gunakan halaman **Unit & pengguna** untuk menambah unit atau menautkan UID akun Auth lain ke profil.
6. Jalankan `npm run dev`.

Jika variabel Supabase belum diisi, aplikasi hanya membuka **mode pratinjau berisi data simulasi**. Mode tersebut bukan tempat memasukkan laporan sebenarnya.

## Keamanan

- Gunakan hanya Supabase publishable/anon key pada frontend. Jangan pernah menaruh `service_role` key atau kata sandi di kode atau file yang masuk Git.
- RLS pada migrasi membatasi laporan petugas ke unitnya; manajemen dapat melihat lintas unit sesuai peran. Perubahan laporan dan entri dicatat di `report_audit`.
- Nonaktifkan pendaftaran publik di Supabase Auth; akun dibuat oleh administrator. Profil yang berisi peran dan unit harus diprovisikan melalui proses admin tepercaya.
- Untuk GitHub Pages, tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` sebagai GitHub Actions secrets. Publishable/anon key memang dipakai di browser; RLS tetap wajib membatasi akses data.
- Jangan menyimpan nama, nomor rekam medis, atau identitas pasien. Gunakan data capaian agregat SPM.

## Deployment GitHub Pages

Deploy tidak berjalan otomatis saat upload/push file. Setelah file terbaru diunggah ke branch `main`, buka **Actions → Deploy to GitHub Pages → Run workflow** untuk menerbitkan versi tersebut. Aktifkan Pages dengan source **GitHub Actions** dan isi repository secrets `VITE_SUPABASE_URL` serta `VITE_SUPABASE_ANON_KEY`.

## Perintah

- `npm run dev` menjalankan server pengembangan.
- `npm run lint` menjalankan Oxlint.
- `npm run build` melakukan typecheck dan build produksi.

## Periode otomatis dan penguncian

- `public.spm_ensure_periods()` memastikan periode Januari–Desember **tahun berjalan** tersedia (membuat baris yang belum ada, tanpa menyentuh tahun sebelumnya). Penjadwalan harian `pg_cron` job `spm-ensure-periods`; aplikasi juga memanggilnya setiap dibuka. Saat tahun baru tiba, periode tahun tersebut otomatis muncul di halaman **Periode**; tahun lampau tetap tersimpan untuk audit.
- `public.spm_lock_past_periods()` mengunci periode `open` yang `period_end` sudah lewat dan tidak dibuka manual. Penjadwalan harian `pg_cron` job `spm-lock-past-periods`; aplikasi juga memanggilnya setiap dibuka. Pengelola periode dapat membuka kembali bulan lampau lewat halaman **Periode**; pembukaan manual ditandai `manually_opened = true` agar tidak terkunci ulang otomatis.
- Filter **Tahun** di halaman **Rekap & unduh** bersumber dari periode yang benar-benar ada, sehingga tidak menampilkan tahun tanpa data.

## Akses menu per peran

| Peran | Ringkasan | Input laporan | Rekap & unduh | Indikator SPM | Periode | Perubahan | Unit & pengguna |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kepala Ruangan (`officer`) | ya | ya | ya | - | - | - | - |
| Kepala Instalasi (`unit_head`) | ya | ya | ya | ya (edit) | - | - | - |
| Pimpinan (`leadership`) | ya | ya | ya | ya (edit) | - | - | - |
| Administrator (`admin`) | ya | ya | ya | ya | ya | ya | ya |

Menu difilter di `src/components/layout/AppShell.tsx` berdasarkan peta peran di `src/lib/access.ts`; `App.tsx` juga menjaga agar halaman terlarang tidak dirender (dialihkan ke Ringkasan). Akun dengan izin **Tampilan Pimpinan** (`simple_view`, mis. Direktur) hanya melihat **Ringkasan + Rekap & unduh + Rekap lintas unit**; admin dan mode pratinjau selalu melihat semua halaman.

**Navigasi, sidebar, & identitas (2026-10-14):** halaman memakai rute hash (`#/dashboard`, `#/indicators`, …, `#/login`, lihat `src/lib/routes.ts` + `src/lib/router.tsx`), sehingga tombol **Back/Forward** browser menelusuri menu yang pernah dibuka lalu kembali ke **layar login** (tanpa langsung keluar situs). Sidebar kiri **menetap** di desktop (hanya konten kanan yang bergulir); topbar & footer tetap. Identitas pengguna tampil di **kanan atas** — badge nama peran (hijau muda) dan chip bergaris **3D** berisi avatar + nama (dari `profiles.full_name`); diklik membuka menu kecil berisi **Log Out**. Ikon **notifikasi** berada di **paling kanan** topbar. Label `SESI AKTIF` dan catatan "Sesi terlindungi" di kiri bawah dihapus.

**Izin akses menambah menu (2026-10-14):** selain peran, `allowedPages(role, permissions, isPreview)` membuka menu tambahan sesuai izin profil. Menu = halaman dasar peran **digabung** halaman dari izin berikut:

| Izin | Menu yang terbuka |
| --- | --- |
| `manage_indicators` | Indikator SPM |
| `manage_periods` | Periode |
| `view_audit` | Perubahan (Audit) |
| `manage_users` | Unit & pengguna |
| `view_all_reports` | Rekap lintas unit |

Izin lain bekerja sebagai kemampuan di dalam halaman: `input_reports` mengizinkan input laporan, `edit_locked_periods` mengizinkan koreksi entri pada periode terkunci (tanpa menu baru), dan `manage_users` juga membuka pengelolaan unit/pengguna. Perubahan izin berlaku setelah pengguna tersebut masuk kembali (profil dimuat saat login).

## Akses baca dan tulis

- **Baca lintas unit:** semua pengguna terautentikasi dapat melihat laporan/entri semua unit (capaian agregat, tanpa identitas pasien) agar dapat membandingkan data unit lain.
- **Tulis terbatas unit:** pengguna hanya dapat membuat/mengubah laporan untuk unit yang dipegang profilnya (`profiles.unit_ids`; satu di antaranya menjadi unit utama `profiles.unit_id`). Pengguna dengan izin `manage_users` dapat menginput untuk unit mana pun.
- Di halaman **Input laporan**, dropdown unit menampilkan semua unit; unit selain unit pengguna tampil **hanya-baca** (tidak bisa diisi/disimpan).
- **Kelola indikator:** halaman **Indikator SPM** hanya menampilkan indikator unit yang dipegang pengguna (ditambah indikator global yang berlaku untuk semua unit). Peran ber-unit (`unit_head`) hanya dapat menambah/mengubah indikator unitnya; Pimpinan dan Administrator mengelola semua indikator.
- **Indikator berversi per tahun:** indikator yang tidak diubah berlaku terus tanpa perlu disalin. Setiap tahun, fungsi `spm_ensure_indicator_versions()` menutup baris tahun sebelumnya dan menyalinnya ke tahun baru, sehingga laporan tahun lama tidak berubah. Mengedit indikator — termasuk membetulkan tahun mulai yang salah, mis. `2024` menjadi `2026` — memperbarui baris tahun itu di tempat. Tahun mulai tidak bisa digeser melewati tahun entri pertama. Menghapus indikator yang sudah dipakai hanya menutup masa berlakunya. Kode indikator unik per tahun mulai. Wajib menjalankan migrasi `202612080001_indicator_versions.sql` dan `202612080004_indicator_usage_first_year.sql`.
- **Jejak perubahan indikator:** perubahan indikator (dibuat, dikoreksi, ditutup, dihapus) dicatat di tabel `indicator_audit` lewat migrasi `202612080002_indicator_audit.sql` dan tampil di halaman **Perubahan** bersama riwayat laporan.
- **Filter tahun & salin otomatis:** halaman Indikator SPM punya filter tahun (default tahun berjalan) untuk memisahkan indikator 2026, 2027, dan seterusnya. Saat tahun berganti, fungsi `spm_ensure_indicator_versions()` (migrasi `202612080003_indicator_year_rollover.sql`) menutup baris tahun sebelumnya dan menyalinnya ke tahun baru, termasuk berkas uraian SPM dan status aktif/nonaktif. Baris yang sudah dihapus/ditutup tidak disalin, dan baris yang sudah punya entri di tahun berjalan tidak disentuh. Fungsi berjalan lewat `pg_cron` harian dan saat aplikasi dibuka.
- **Cara Perhitungan Uraian SPM:** setiap indikator dapat memiliki satu berkas PDF/foto (maks 10 MB) di bucket publik Supabase Storage `spm-dictionaries` (path `<indicator_id>/uraian-<stempel>.<ext>`). Unggah/ganti/hapus dilakukan dari modal Tambah/Edit indikator oleh pemegang izin `manage_indicators`; tombol baca tersedia di baris Indikator SPM dan baris Input laporan. Berkas bukan data pasien dan tidak ikut tercetak.

Skema dan aturan RLS adalah fondasi awal; uji pada proyek Supabase non-produksi sebelum menghubungkan data RSUD.
