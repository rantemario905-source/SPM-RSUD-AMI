-- 202612010001_indicator_dictionary_files.sql
-- Berkas "Cara Perhitungan Uraian SPM" per indikator (PDF atau foto).
-- Berkas disimpan di bucket publik `spm-dictionaries` dengan path `<indicator_id>/uraian-<stempel>.<ext>`.
-- Baca mengikuti bucket publik; tulis hanya untuk pengguna terautentikasi (UI dibatasi izin `manage_indicators`).
--
-- Catatan: policy SELECT wajib ada karena Supabase Storage membutuhkannya pada alur unggah/unduh
-- dan pemeriksaan objek. Aplikasi tidak memakai `upsert`; berkas baru selalu ditulis ke path baru.

alter table public.indicators
  add column if not exists dictionary_path text;

alter table public.indicators
  add column if not exists dictionary_updated_at timestamptz;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('spm-dictionaries', 'spm-dictionaries', true, 10485760, array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "spm dictionary read" on storage.objects;
create policy "spm dictionary read" on storage.objects
for select to public using (
  bucket_id = 'spm-dictionaries'
);

drop policy if exists "spm dictionary upload" on storage.objects;
create policy "spm dictionary upload" on storage.objects
for insert to authenticated with check (
  bucket_id = 'spm-dictionaries'
);

drop policy if exists "spm dictionary update" on storage.objects;
create policy "spm dictionary update" on storage.objects
for update to authenticated using (
  bucket_id = 'spm-dictionaries'
) with check (
  bucket_id = 'spm-dictionaries'
);

drop policy if exists "spm dictionary delete" on storage.objects;
create policy "spm dictionary delete" on storage.objects
for delete to authenticated using (
  bucket_id = 'spm-dictionaries'
);
