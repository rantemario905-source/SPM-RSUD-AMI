-- 202612080002_indicator_audit.sql
-- Jejak perubahan indikator: siapa mengubah apa dan kapan.
-- Dipakai halaman "Jejak perubahan" untuk menampilkan perubahan indikator
-- (koreksi tahun berjalan, versi baru, penutupan, penghapusan).

create table if not exists public.indicator_audit (
  id bigint generated always as identity primary key,
  indicator_id uuid,
  code text not null,
  unit_id uuid,
  actor_id uuid references auth.users(id),
  action text not null,
  old_values jsonb,
  new_values jsonb,
  created_at timestamptz not null default now()
);

create index if not exists indicator_audit_created_idx on public.indicator_audit(created_at desc);
create index if not exists indicator_audit_indicator_idx on public.indicator_audit(indicator_id);

create or replace function public.spm_audit_indicator_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
  v_new jsonb;
begin
  if tg_op = 'DELETE' then
    v_old := jsonb_build_object(
      'code', old.code,
      'service_name', old.service_name,
      'name', old.name,
      'operational_definition', old.operational_definition,
      'standard', old.standard,
      'calculation_method', old.calculation_method,
      'unit_label', old.unit_label,
      'calculation_scale', old.calculation_scale,
      'result_unit', old.result_unit,
      'unit_id', old.unit_id,
      'effective_from', old.effective_from,
      'effective_until', old.effective_until,
      'active', old.active,
      'helper_kind', old.helper_kind,
      'helper_min_sample', old.helper_min_sample,
      'dictionary_path', old.dictionary_path
    );
    insert into public.indicator_audit (indicator_id, code, unit_id, actor_id, action, old_values)
    values (old.id, old.code, old.unit_id, (select auth.uid()), 'indicator_deleted', v_old);
    return old;
  end if;

  v_new := jsonb_build_object(
    'code', new.code,
    'service_name', new.service_name,
    'name', new.name,
    'operational_definition', new.operational_definition,
    'standard', new.standard,
    'calculation_method', new.calculation_method,
    'unit_label', new.unit_label,
    'calculation_scale', new.calculation_scale,
    'result_unit', new.result_unit,
    'unit_id', new.unit_id,
    'effective_from', new.effective_from,
    'effective_until', new.effective_until,
    'active', new.active,
    'helper_kind', new.helper_kind,
    'helper_min_sample', new.helper_min_sample,
    'dictionary_path', new.dictionary_path
  );

  if tg_op = 'INSERT' then
    insert into public.indicator_audit (indicator_id, code, unit_id, actor_id, action, new_values)
    values (new.id, new.code, new.unit_id, (select auth.uid()), 'indicator_created', v_new);
    return new;
  end if;

  v_old := jsonb_build_object(
    'code', old.code,
    'service_name', old.service_name,
    'name', old.name,
    'operational_definition', old.operational_definition,
    'standard', old.standard,
    'calculation_method', old.calculation_method,
    'unit_label', old.unit_label,
    'calculation_scale', old.calculation_scale,
    'result_unit', old.result_unit,
    'unit_id', old.unit_id,
    'effective_from', old.effective_from,
    'effective_until', old.effective_until,
    'active', old.active,
    'helper_kind', old.helper_kind,
    'helper_min_sample', old.helper_min_sample,
    'dictionary_path', old.dictionary_path
  );

  if v_old = v_new then
    return new;
  end if;

  insert into public.indicator_audit (indicator_id, code, unit_id, actor_id, action, old_values, new_values)
  values (
    new.id,
    new.code,
    new.unit_id,
    (select auth.uid()),
    case when old.effective_until is null and new.effective_until is not null then 'indicator_closed' else 'indicator_updated' end,
    v_old,
    v_new
  );
  return new;
end;
$$;

drop trigger if exists indicators_audit_after_change on public.indicators;
create trigger indicators_audit_after_change
after insert or update or delete on public.indicators
for each row execute function public.spm_audit_indicator_change();

alter table public.indicator_audit enable row level security;

revoke all on public.indicator_audit from anon;
grant select on public.indicator_audit to authenticated;

drop policy if exists "authorized users view indicator audit" on public.indicator_audit;
create policy "authorized users view indicator audit" on public.indicator_audit
for select to authenticated using (
  public.spm_can('view_audit')
  or public.spm_can('manage_users')
  or public.spm_can('manage_indicators')
);
