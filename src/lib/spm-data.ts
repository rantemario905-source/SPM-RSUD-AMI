import type { SupabaseClient } from '@supabase/supabase-js'

export interface SpmUnit {
  id: string
  code: string
  name: string
}

export interface SpmIndicator {
  id: string
  code: string
  service_name: string
  name: string
  operational_definition: string
  standard: string
  calculation_method: 'percentage' | 'average' | 'scaled' | 'numerator' | 'direct' | 'free_text'
  helper_kind: 'time_span' | 'date_span' | null
  helper_min_sample: number | null
  unit_label: string
  calculation_scale: number | null
  result_unit: string
  unit_id: string | null
  effective_from: string
  effective_until: string | null
  active: boolean
  dictionary_path: string | null
  dictionary_updated_at: string | null
}

export interface SpmPeriod {
  period_start: string
  period_end: string
  state: 'open' | 'locked'
}

export interface SpmProfile {
  id: string
  role: string
  unit_id: string | null
  unit_ids: string[] | null
  permissions: Record<string, boolean>
}

export interface SpmReportEntry {
  report_id: string
  indicator_id: string
  numerator: number | null
  denominator: number | null
  result_text: string | null
  analysis: string
  evidence_note: string
  updated_at: string
}

export async function loadProfile(client: SupabaseClient, userId: string) {
  const { data, error } = await client
    .from('profiles')
    .select('id, role, unit_id, unit_ids, permissions')
    .eq('id', userId)
    .single()
  if (error) throw error
  return data as SpmProfile
}

export function profileUnitIds(profile: Pick<SpmProfile, 'unit_id' | 'unit_ids'> | null | undefined): string[] {
  if (!profile) return []
  const ids = [...new Set((profile.unit_ids ?? []).filter(Boolean))]
  if (profile.unit_id && !ids.includes(profile.unit_id)) ids.unshift(profile.unit_id)
  return ids
}

export function scopedUnitIds(profile: Pick<SpmProfile, 'unit_id' | 'unit_ids'> | null | undefined): string[] | null {
  const ids = profileUnitIds(profile)
  return ids.length ? ids : null
}

export function profileUnitNames(profile: { unit_id: string | null; unit_ids?: string[] | null }, units: SpmUnit[]): string[] {
  return profileUnitIds({ unit_id: profile.unit_id, unit_ids: profile.unit_ids ?? null })
    .map((id) => units.find((unit) => unit.id === id)?.name)
    .filter((name): name is string => Boolean(name))
}

export async function loadUnits(client: SupabaseClient) {
  const { data, error } = await client.from('units').select('id, code, name').order('name')
  if (error) throw error
  return (data ?? []) as SpmUnit[]
}

export const indicatorColumns = 'id, code, service_name, name, operational_definition, standard, calculation_method, helper_kind, helper_min_sample, unit_label, calculation_scale, result_unit, unit_id, effective_from, effective_until, active, dictionary_path, dictionary_updated_at'

export const dictionaryBucket = 'spm-dictionaries'
export const dictionaryMaxBytes = 10 * 1024 * 1024

const dictionaryExtensions: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
}

export function dictionaryExtension(file: File) {
  return dictionaryExtensions[file.type] ?? ''
}

export function dictionaryFilePath(indicatorId: string, extension: string, stamp = Date.now()) {
  return `${indicatorId}/uraian-${stamp}.${extension}`
}

export function dictionaryUrl(client: SupabaseClient | null, path?: string | null, updatedAt?: string | null) {
  if (!client || !path) return ''
  const url = client.storage.from(dictionaryBucket).getPublicUrl(path).data.publicUrl
  if (!url) return ''
  return updatedAt ? `${url}?v=${encodeURIComponent(updatedAt)}` : url
}

export function dictionaryIsPdf(path?: string | null) {
  return Boolean(path && path.toLowerCase().endsWith('.pdf'))
}

export function dictionaryFileName(path?: string | null) {
  const extension = path?.split('.').pop()?.toLowerCase() ?? ''
  return extension ? `Uraian SPM.${extension === 'jpeg' ? 'jpg' : extension}` : ''
}

export function todayDate(now = new Date()) {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export async function loadIndicators(client: SupabaseClient, unitId?: string | string[], asOf: string | null = todayDate()) {
  let request = client
    .from('indicators')
    .select(indicatorColumns)
    .order('code')
  if (typeof unitId === 'string') {
    request = request.or(`unit_id.is.null,unit_id.eq.${unitId}`)
  } else if (Array.isArray(unitId)) {
    const ids = [...new Set(unitId.filter(Boolean))]
    request = request.or(ids.length ? `unit_id.is.null,unit_id.in.(${ids.join(',')})` : 'unit_id.is.null')
  }
  const { data, error } = await request
  if (error) throw error
  const rows = (data ?? []) as SpmIndicator[]
  if (!asOf) return rows
  return rows.filter((row) => row.effective_from <= asOf && (!row.effective_until || row.effective_until >= asOf))
}

export function currentMonthStart(now = new Date()) {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}-01`
}

export async function loadPeriods(client: SupabaseClient) {
  const { data, error } = await client.from('report_periods').select('period_start, period_end, state').order('period_start', { ascending: false })
  if (error) throw error
  const current = currentMonthStart()
  return ((data ?? []) as SpmPeriod[]).filter((period) => period.period_start <= current)
}

export function periodLabel(periodStart: string) {
  const [year, month] = periodStart.split('-').map(Number)
  return new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date(year, month - 1, 1))
}

export function getMonthRange(periodStart: string) {
  const [year, month] = periodStart.split('-').map(Number)
  const lastDay = new Date(year, month, 0).getDate()
  const periodEnd = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
  return { period_start: periodStart, period_end: periodEnd }
}