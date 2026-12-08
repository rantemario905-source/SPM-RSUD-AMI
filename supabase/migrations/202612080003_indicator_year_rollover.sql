-- 202612080003_indicator_year_rollover.sql
-- Menyalin indikator ke tahun baru saat tahun berganti:
-- baris yang masih berlaku dari tahun sebelumnya ditutup 31 Desember,
-- lalu dibuat salinan berlaku 1 Januari tahun berjalan.
--
-- Baris yang sudah ditutup/dihapus tidak ikut disalin (hapus tetap permanen).
-- Baris yang sudah punya entri di tahun berjalan tidak disentuh, supaya data
-- yang sudah diisi tidak kehilangan pasangan indikatornya.

create or replace function public.spm_ensure_indicator_versions()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_year integer := extract(year from current_date)::integer;
  first_day date := make_date(extract(year from current_date)::integer, 1, 1);
  last_previous_day date := make_date(extract(year from current_date)::integer - 1, 12, 31);
  v_row public.indicators;
  copied integer := 0;
begin
  for v_row in
    select *
    from public.indicators i
    where i.effective_until is null
      and i.effective_from < first_day
      and not exists (
        select 1
        from public.report_entries e
        join public.reports r on r.id = e.report_id
        where e.indicator_id = i.id
          and r.period_start >= first_day
      )
    order by i.code
  loop
    update public.indicators
    set effective_until = last_previous_day
    where id = v_row.id and effective_until is null;

    insert into public.indicators (
      code, service_name, name, operational_definition, standard,
      calculation_method, helper_kind, helper_min_sample, unit_label,
      calculation_scale, result_unit, unit_id,
      effective_from, effective_until, active,
      dictionary_path, dictionary_updated_at
    )
    values (
      v_row.code, v_row.service_name, v_row.name, v_row.operational_definition, v_row.standard,
      v_row.calculation_method, v_row.helper_kind, v_row.helper_min_sample, v_row.unit_label,
      v_row.calculation_scale, v_row.result_unit, v_row.unit_id,
      first_day, null, v_row.active,
      v_row.dictionary_path, v_row.dictionary_updated_at
    )
    on conflict (code, effective_from) do nothing;

    copied := copied + 1;
  end loop;

  if copied > 0 then
    raise notice 'spm_ensure_indicator_versions: % indikator disalin ke tahun %', copied, target_year;
  end if;

  return copied;
end;
$$;

revoke all on function public.spm_ensure_indicator_versions() from public, anon;
grant execute on function public.spm_ensure_indicator_versions() to authenticated;

do $$
begin
  begin
    create extension if not exists pg_cron;
  exception when others then
    raise notice 'pg_cron tidak tersedia; penyalinan indikator tahunan mengandalkan pemanggilan dari aplikasi.';
    return;
  end;

  begin
    perform cron.unschedule('spm-ensure-indicator-versions');
  exception when others then
    null;
  end;

  perform cron.schedule('spm-ensure-indicator-versions', '10 0 * * *', 'select public.spm_ensure_indicator_versions()');
end;
$$;
