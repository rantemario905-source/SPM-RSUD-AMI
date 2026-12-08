import { useEffect, useState } from 'react'
import { CircleAlert, History } from 'lucide-react'
import { useAuth } from '../../auth/AuthContext'
import { demoAudit } from '../../data/demo'
import type { IndicatorCalculation } from '../../data/sample-indicators'
import { getSupabaseClient } from '../../lib/supabase'
import { calculationName } from '../../lib/spm-calculation'
import { dictionaryFileName, periodLabel } from '../../lib/spm-data'
import { helperKindOption, type HelperKind } from '../../lib/spm-helper'
import './AuditPage.css'

interface AuditItem { title: string; changes: string; person: string; date: string; at?: string }

const fieldLabels: Record<string, string> = {
  numerator: 'Numerator',
  denominator: 'Denominator',
  result_text: 'Capaian teks',
  analysis: 'Analisa',
  evidence_note: 'Catatan bukti',
  period_start: 'Periode',
  code: 'Kode',
  service_name: 'Jenis layanan',
  name: 'Nama indikator',
  operational_definition: 'Definisi operasional',
  standard: 'Standar',
  calculation_method: 'Rumus capaian',
  unit_label: 'Satuan',
  calculation_scale: 'Pengali skala',
  result_unit: 'Satuan hasil',
  effective_from: 'Berlaku mulai',
  effective_until: 'Berlaku sampai',
  active: 'Status',
  helper_kind: 'Alat bantu',
  helper_min_sample: 'Minimal sampel',
  dictionary_path: 'Berkas uraian SPM',
}

const actionTitles: Record<string, string> = {
  report_created: 'Laporan dibuat',
  report_updated: 'Laporan diperbarui',
  entry_created: 'Entri indikator dibuat',
  entry_updated: 'Entri indikator diperbarui',
  indicator_created: 'Indikator dibuat',
  indicator_updated: 'Indikator diubah',
  indicator_closed: 'Indikator ditutup',
  indicator_deleted: 'Indikator dihapus',
}

const timeFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
const dayFormatter = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })

function dayLabel(value: string) {
  const parsed = new Date(`${value}T00:00:00`)
  return Number.isNaN(parsed.getTime()) ? value : dayFormatter.format(parsed)
}

function AuditPage() {
  const auth = useAuth()
  const client = getSupabaseClient()
  const [items, setItems] = useState<AuditItem[]>(auth.isPreview ? demoAudit : [])
  const [loading, setLoading] = useState(!auth.isPreview)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!client || auth.isPreview) return
    const supabase = client
    let active = true
    async function loadAudit() {
      const [reportResult, indicatorResult] = await Promise.all([
        supabase
          .from('report_audit')
          .select('id, actor_id, action, old_values, new_values, created_at')
          .order('created_at', { ascending: false })
          .limit(100),
        supabase
          .from('indicator_audit')
          .select('id, code, actor_id, action, old_values, new_values, created_at')
          .order('created_at', { ascending: false })
          .limit(100),
      ])
      if (reportResult.error) throw reportResult.error
      const rows = reportResult.data ?? []
      const indicatorRows = indicatorResult.error ? [] : indicatorResult.data ?? []

      const actorIds = [...new Set([...rows, ...indicatorRows].map((row) => row.actor_id).filter((id): id is string => Boolean(id)))]
      const names = new Map<string, string>()
      if (actorIds.length) {
        const { data: profiles, error: profileError } = await supabase.from('profiles').select('id, full_name').in('id', actorIds)
        if (profileError) throw profileError
        for (const profile of profiles ?? []) names.set(profile.id, profile.full_name)
      }
      const { data: indicators } = await supabase.from('indicators').select('id, name')
      const indicatorNames = new Map((indicators ?? []).map((indicator) => [indicator.id, indicator.name]))
      const { data: units } = await supabase.from('units').select('id, name')
      const unitNames = new Map((units ?? []).map((unit) => [unit.id, unit.name]))

      const resolve = (key: string, value: unknown) => {
        if (value === null || value === undefined || value === '') return 'kosong'
        if (key === 'indicator_id') return indicatorNames.get(String(value)) ?? 'Indikator'
        if (key === 'unit_id') return unitNames.get(String(value)) ?? 'Unit'
        if (key === 'period_start') return periodLabel(String(value))
        if (key === 'effective_from' || key === 'effective_until') return dayLabel(String(value))
        if (key === 'active') return value === true || value === 'true' ? 'Aktif' : 'Nonaktif'
        if (key === 'calculation_method') return calculationName(String(value) as IndicatorCalculation)
        if (key === 'helper_kind') return helperKindOption(String(value) as HelperKind)?.name ?? String(value)
        if (key === 'dictionary_path') return dictionaryFileName(String(value))
        return String(value)
      }
      const labelOf = (key: string) => fieldLabels[key] ?? key
      const partsOf = (oldValues: Record<string, unknown>, newValues: Record<string, unknown>, isCreated: boolean, skip: string[] = []) => {
        const keys = Object.keys(isCreated ? newValues : { ...oldValues, ...newValues }).filter((key) => !skip.includes(key))
        return keys.flatMap((key) => {
          const before = resolve(key, oldValues[key])
          const after = resolve(key, newValues[key])
          if (isCreated) return after === 'kosong' ? [] : [`${labelOf(key)}: ${after}`]
          return before === after ? [] : [`${labelOf(key)}: ${before} → ${after}`]
        })
      }
      const personOf = (actorId: unknown) => actorId ? names.get(String(actorId)) ?? 'Pengguna terautentikasi' : 'Sistem'

      const reportItems: AuditItem[] = rows.map((row) => {
        const oldValues = row.old_values && typeof row.old_values === 'object' ? row.old_values as Record<string, unknown> : {}
        const newValues = row.new_values && typeof row.new_values === 'object' ? row.new_values as Record<string, unknown> : {}
        const isCreated = String(row.action).endsWith('created')
        const indicatorId = newValues.indicator_id ?? oldValues.indicator_id
        const unitId = newValues.unit_id ?? oldValues.unit_id
        const context = indicatorId ? indicatorNames.get(String(indicatorId)) : unitId ? unitNames.get(String(unitId)) : undefined
        const base = actionTitles[String(row.action)] ?? 'Perubahan data'
        const parts = partsOf(oldValues, newValues, isCreated, ['indicator_id', 'unit_id'])
        return {
          title: context ? `${base} · ${context}` : base,
          changes: parts.join(' · ') || 'Tidak ada perubahan nilai tercatat',
          person: personOf(row.actor_id),
          date: timeFormatter.format(new Date(row.created_at)),
          at: String(row.created_at),
        }
      })

      const indicatorItems: AuditItem[] = indicatorRows.map((row) => {
        const oldValues = row.old_values && typeof row.old_values === 'object' ? row.old_values as Record<string, unknown> : {}
        const newValues = row.new_values && typeof row.new_values === 'object' ? row.new_values as Record<string, unknown> : {}
        const isCreated = String(row.action).endsWith('created')
        const parts = partsOf(oldValues, newValues, isCreated, isCreated ? ['code', 'service_name'] : [])
        const base = actionTitles[String(row.action)] ?? 'Indikator diubah'
        return {
          title: row.code ? `${base} · ${row.code}` : base,
          changes: parts.join(' · ') || 'Tidak ada perubahan nilai tercatat',
          person: personOf(row.actor_id),
          date: timeFormatter.format(new Date(row.created_at)),
          at: String(row.created_at),
        }
      })

      return [...reportItems, ...indicatorItems]
        .sort((left, right) => String(right.at ?? '').localeCompare(String(left.at ?? '')))
        .slice(0, 100)
    }
    void loadAudit()
      .then((nextItems) => { if (active) setItems(nextItems) })
      .catch((loadError: unknown) => { if (active) setError(loadError instanceof Error ? loadError.message : 'Riwayat perubahan gagal dimuat.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [client, auth.isPreview])

  return (
    <section className="audit-page">
      <div className="reports-heading"><div><span className="eyebrow">AKUNTABILITAS DATA</span><h1>Jejak perubahan</h1><p>Riwayat mencatat siapa yang mengubah, waktu perubahan, serta nilai sebelum dan sesudah.</p></div></div>
      {auth.isPreview && <div className="reports-demo-note">Riwayat berikut hanya data simulasi untuk pratinjau aplikasi.</div>}
      {error && <div className="reports-demo-note" role="alert"><CircleAlert size={15} /> {error}</div>}
      <div className="audit-list">{items.map((item, index) => <article className="audit-row" key={`${index}-${item.date}`}><span className="audit-icon"><History size={16} /></span><div className="audit-main"><div className="audit-topline"><strong>{item.title}</strong><time>{item.date}</time></div><p className="audit-changes">{item.changes}</p><small>Diubah oleh {item.person}</small></div></article>)}{items.length === 0 && <div className="audit-empty">{loading ? 'Memuat riwayat…' : 'Belum ada perubahan yang tercatat.'}</div>}</div>
      <p className="audit-retention">Riwayat tidak menyediakan kolom alasan dan tidak menghapus nilai sebelumnya.</p>
    </section>
  )
}

export default AuditPage
