-- 202612080001_indicator_versions.sql
-- Indikator berversi per tahun: satu kode boleh punya beberapa baris dengan
-- rentang `effective_from`/`effective_until` yang tidak bertumpuk.
-- Baris lama TIDAK diubah saat indikator yang sudah dipakai diedit; perubahan
-- disimpan sebagai baris versi baru dan baris lama ditutup.

create extension if not exists btree_gist;

alter table public.indicators
  drop constraint if exists indicators_code_key;

alter table public.indicators
  add constraint indicators_code_effective_key unique (code, effective_from);

alter table public.indicators
  drop constraint if exists indicators_no_overlap;

alter table public.indicators
  add constraint indicators_no_overlap
  exclude using gist (
    code with =,
    daterange(effective_from, coalesce(effective_until, 'infinity'::date), '[]') with &&
  );

create index if not exists indicators_code_idx on public.indicators(code);

-- Pemakaian indikator (jumlah entri & tahun entri terakhir) untuk menentukan
-- apakah perubahan harus menjadi versi baru. Security invoker agar RLS baca
-- report_entries/reports milik pemanggil tetap berlaku.
create or replace function public.spm_indicator_usage()
returns table (indicator_id uuid, entry_count bigint, last_year integer)
language sql
stable
security invoker
set search_path = public
as $$
  select e.indicator_id, count(*)::bigint, max(extract(year from r.period_start)::int)
  from public.report_entries e
  join public.reports r on r.id = e.report_id
  group by e.indicator_id;
$$;

revoke all on function public.spm_indicator_usage() from public, anon;
grant execute on function public.spm_indicator_usage() to authenticated;
