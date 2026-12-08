-- 202612080004_indicator_usage_first_year.sql
-- spm_indicator_usage() kini juga mengembalikan tahun entri pertama,
-- dipakai UI untuk mencegah tahun mulai indikator digeser melewati entri
-- yang sudah ada (mis. typo 2024 yang seharusnya 2026).

drop function if exists public.spm_indicator_usage();

create function public.spm_indicator_usage()
returns table (indicator_id uuid, entry_count bigint, last_year integer, first_year integer)
language sql
stable
security invoker
set search_path = public
as $$
  select e.indicator_id,
         count(*)::bigint,
         max(extract(year from r.period_start)::int),
         min(extract(year from r.period_start)::int)
  from public.report_entries e
  join public.reports r on r.id = e.report_id
  group by e.indicator_id;
$$;

revoke all on function public.spm_indicator_usage() from public, anon;
grant execute on function public.spm_indicator_usage() to authenticated;
