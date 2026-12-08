import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { BookOpen, Check, CircleAlert, Info, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { sampleUnits, type IndicatorCalculation, type IndicatorEntry } from '../../data/sample-indicators'
import { useAuth } from '../../auth/AuthContext'
import { getSupabaseClient } from '../../lib/supabase'
import { calculationOption, calculationOptions, calculationPreview } from '../../lib/spm-calculation'
import { dictionaryBucket, dictionaryExtension, dictionaryFileName, dictionaryFilePath, dictionaryIsPdf, dictionaryMaxBytes, dictionaryUrl, indicatorColumns, loadIndicators, loadProfile, loadUnits, scopedUnitIds, type SpmIndicator, type SpmProfile, type SpmUnit } from '../../lib/spm-data'
import { helperKindOption, helperKindOptions, type HelperKind } from '../../lib/spm-helper'
import ConfirmDialog from '../../components/feedback/ConfirmDialog'
import DictionaryFileModal from '../../components/dictionary/DictionaryFileModal'
import './IndicatorsPage.css'

interface CatalogIndicator extends IndicatorEntry {
  id?: string
  unitId: string
  effectiveYear: number
  effectiveUntil: string | null
  entryCount: number | null
  lastEntryYear: number | null
  firstEntryYear: number | null
  enabled: boolean
  helperKind?: HelperKind | null
  helperMinSample?: number | null
  dictionaryPath?: string | null
  dictionaryUpdatedAt?: string | null
}

interface IndicatorForm {
  unitId: string
  code: string
  name: string
  definition: string
  standard: string
  calculation: IndicatorCalculation
  helperKind: HelperKind | ''
  helperMinSample: string
  unit: string
  scale: string
  resultUnit: string
  effectiveYear: string
  dictionaryPath: string
  dictionaryUpdatedAt: string
  removeDictionary: boolean
}

const tablePreviewRows = 10
const currentYear = new Date().getFullYear()

const emptyForm: IndicatorForm = {
  unitId: sampleUnits[0].id,
  code: '',
  name: '',
  definition: '',
  standard: '',
  calculation: 'percentage',
  helperKind: '',
  helperMinSample: '',
  unit: '%',
  scale: '1000',
  resultUnit: 'per 1.000 pasien',
  effectiveYear: String(currentYear),
  dictionaryPath: '',
  dictionaryUpdatedAt: '',
  removeDictionary: false,
}

function yearOf(date: string) {
  return Number(date.slice(0, 4))
}

function effectiveLabel(indicator: CatalogIndicator) {
  const until = indicator.effectiveUntil ? yearOf(indicator.effectiveUntil) : null
  return until && until !== indicator.effectiveYear ? `${indicator.effectiveYear}–${until}` : String(indicator.effectiveYear)
}

function indicatorIsUsed(indicator: Pick<CatalogIndicator, 'entryCount'>) {
  return indicator.entryCount === null || indicator.entryCount > 0
}

function getCalculation(indicator: IndicatorEntry): IndicatorCalculation {
  return indicator.calculation ?? (indicator.type === 'duration' ? 'average' : indicator.type === 'category' ? 'numerator' : indicator.scale ? 'scaled' : 'percentage')
}

function initialCatalog(): CatalogIndicator[] {
  return sampleUnits.flatMap((unit) => unit.indicators.map((indicator) => ({
    ...indicator,
    unitId: unit.id,
    calculation: getCalculation(indicator),
    effectiveYear: 2026,
    effectiveUntil: null,
    entryCount: 0,
    lastEntryYear: null,
    firstEntryYear: null,
    enabled: true,
  })))
}

function fromDatabase(indicator: SpmIndicator, usage?: { entryCount: number | null; lastYear: number | null; firstYear: number | null }): CatalogIndicator {
  const calculation = indicator.calculation_method
  return {
    id: indicator.id,
    code: indicator.code,
    name: indicator.name,
    definition: indicator.operational_definition,
    standard: indicator.standard,
    type: calculation === 'average' ? 'duration' : calculation === 'numerator' || calculation === 'direct' ? 'number' : calculation === 'free_text' ? 'text' : 'ratio',
    calculation,
    unit: indicator.unit_label,
    scale: indicator.calculation_scale ?? undefined,
    resultUnit: indicator.result_unit,
    numerator: '',
    denominator: '',
    value: '',
    analysis: '',
    unitId: indicator.unit_id ?? '',
    effectiveYear: Number(indicator.effective_from.slice(0, 4)),
    effectiveUntil: indicator.effective_until ?? null,
    entryCount: usage ? usage.entryCount : null,
    lastEntryYear: usage ? usage.lastYear : null,
    firstEntryYear: usage ? usage.firstYear : null,
    enabled: indicator.active,
    helperKind: indicator.helper_kind ?? null,
    helperMinSample: indicator.helper_min_sample ?? null,
    dictionaryPath: indicator.dictionary_path ?? null,
    dictionaryUpdatedAt: indicator.dictionary_updated_at ?? null,
  }
}

function describeIndicatorError(error: unknown, code: string) {
  const candidate = error as { code?: string; message?: string } | null
  if (candidate?.code === '23505') {
    return `Kode indikator "${code}" sudah dipakai untuk tahun mulai yang sama. Gunakan kode atau tahun mulai yang berbeda.`
  }
  if (candidate?.code === '23P01') {
    return `Rentang berlaku indikator "${code}" bertumpuk dengan versi lain. Pilih tahun mulai yang berbeda.`
  }
  if (candidate?.code === 'PGRST116') {
    return 'Indikator tidak tersimpan: data tidak ditemukan atau unit Anda tidak berwenang mengubahnya. Muat ulang halaman lalu coba lagi.'
  }
  if (error instanceof Error) return error.message
  return 'Indikator gagal disimpan.'
}

function describeDictionaryError(error: unknown) {
  const candidate = error as { message?: string } | null
  const message = candidate?.message || 'galat tidak dikenal'
  if (/row-level security|policy|not authorized|permission denied/i.test(message)) {
    return 'berkas ditolak kebijakan penyimpanan Supabase. Jalankan migrasi 202612010001_indicator_dictionary_files.sql di SQL Editor lalu coba lagi'
  }
  return message
}

function IndicatorsPage() {
  const auth = useAuth()
  const client = getSupabaseClient()
  const [units, setUnits] = useState<SpmUnit[]>(sampleUnits.map(({ id, name }) => ({ id, code: id.toUpperCase(), name })))
  const [profile, setProfile] = useState<SpmProfile | null>(null)
  const [indicators, setIndicators] = useState<CatalogIndicator[]>(auth.isPreview ? initialCatalog() : [])
  const [loading, setLoading] = useState(!auth.isPreview)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [usageWarning, setUsageWarning] = useState('')
  const [query, setQuery] = useState('')
  const [unitFilter, setUnitFilter] = useState('all')
  const [yearFilter, setYearFilter] = useState(String(currentYear))
  const [dialog, setDialog] = useState<'create' | 'edit' | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingCode, setEditingCode] = useState('')
  const [form, setForm] = useState<IndicatorForm>(emptyForm)
  const [notice, setNotice] = useState('')
  const [formError, setFormError] = useState('')
  const [toast, setToast] = useState('')
  const [pendingDelete, setPendingDelete] = useState<CatalogIndicator | null>(null)
  const [dictionaryFile, setDictionaryFile] = useState<File | null>(null)
  const [dictionaryTarget, setDictionaryTarget] = useState<CatalogIndicator | null>(null)
  const tableWrapRef = useRef<HTMLDivElement | null>(null)
  const [tableMaxHeight, setTableMaxHeight] = useState<number | null>(null)
  const activeCalculation = calculationOption(form.calculation)
  const editingRow = dialog === 'edit' ? indicators.find((item) => item.id === editingId) ?? null : null

  function changeCalculation(next: IndicatorCalculation) {
    setForm((current) => ({
      ...current,
      calculation: next,
      helperKind: next === 'average' ? current.helperKind : '',
      helperMinSample: next === 'average' ? current.helperMinSample : '',
      unit: next === 'percentage' ? '%' : next === 'free_text' ? '' : current.unit === '%' ? '' : current.unit,
    }))
  }

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 4000)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!client || auth.isPreview || !auth.userId) return
    let active = true
    Promise.all([loadUnits(client), loadProfile(client, auth.userId)])
      .then(async ([allUnits, nextProfile]) => {
        const scope = scopedUnitIds(nextProfile)
        const scopedUnits = scope ? allUnits.filter((unit) => scope.includes(unit.id)) : allUnits
        const [nextIndicators, usageResult] = await Promise.all([
          loadIndicators(client, scope ?? undefined, null),
          client.rpc('spm_indicator_usage'),
        ])
        if (!active) return
        const usage = new Map<string, { entryCount: number; lastYear: number | null; firstYear: number | null }>()
        for (const row of (usageResult.data ?? []) as { indicator_id: string; entry_count: number | string; last_year: number | string | null; first_year: number | string | null }[]) {
          usage.set(row.indicator_id, {
            entryCount: Number(row.entry_count),
            lastYear: row.last_year === null ? null : Number(row.last_year),
            firstYear: row.first_year === null ? null : Number(row.first_year),
          })
        }
        setUsageWarning(usageResult.error ? 'Data pemakaian indikator gagal dimuat, jadi perubahan diperlakukan konservatif: baris yang sudah ada tidak akan ditimpa. Jalankan migrasi 202612080001_indicator_versions.sql agar status versi akurat.' : '')
        setProfile(nextProfile)
        setUnits(scopedUnits)
        setIndicators(nextIndicators.map((indicator) => fromDatabase(indicator, usageResult.error ? undefined : usage.get(indicator.id) ?? { entryCount: 0, lastYear: null, firstYear: null })))
        setForm((current) => ({ ...current, unitId: nextProfile.unit_id && scopedUnits.some((unit) => unit.id === nextProfile.unit_id) ? nextProfile.unit_id : scopedUnits[0]?.id ?? '' }))
        setUnitFilter('all')
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Data indikator gagal dimuat.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [client, auth.isPreview, auth.userId])

  const yearOptions = useMemo(() => {
    const years = new Set<number>([currentYear])
    for (const indicator of indicators) {
      const from = indicator.effectiveYear
      const until = indicator.effectiveUntil ? yearOf(indicator.effectiveUntil) : from
      for (let year = from; year <= Math.max(from, until); year += 1) years.add(year)
    }
    return [...years].sort((left, right) => right - left)
  }, [indicators])

  const yearIndicators = useMemo(() => {
    const selected = Number(yearFilter)
    return indicators.filter((indicator) => {
      const until = indicator.effectiveUntil ? yearOf(indicator.effectiveUntil) : null
      return indicator.effectiveYear <= selected && (!until || until >= selected)
    })
  }, [indicators, yearFilter])

  const filteredIndicators = useMemo(() => yearIndicators.filter((indicator) => {
    const matchesText = `${indicator.code} ${indicator.name} ${indicator.definition}`.toLowerCase().includes(query.toLowerCase())
    const matchesUnit = unitFilter === 'all' || indicator.unitId === unitFilter
    return matchesText && matchesUnit
  }), [yearIndicators, query, unitFilter])

  const scopedIds = profile ? scopedUnitIds(profile) : null
  const canManageAll = auth.isPreview || Boolean(profile?.permissions.view_all_reports) || Boolean(profile?.permissions.manage_users)

  function canWriteIndicator(indicator: CatalogIndicator) {
    if (canManageAll) return true
    return Boolean(indicator.unitId) && (scopedIds ?? []).includes(indicator.unitId)
  }

  useEffect(() => {
    function measureTable() {
      const wrap = tableWrapRef.current
      if (!wrap) return
      wrap.scrollTop = 0
      const rows = wrap.querySelectorAll('tbody tr')
      if (rows.length <= tablePreviewRows) {
        setTableMaxHeight(null)
        return
      }
      const firstHidden = rows[tablePreviewRows] as HTMLElement | undefined
      if (!firstHidden) {
        setTableMaxHeight(null)
        return
      }
      const offset = firstHidden.getBoundingClientRect().top - wrap.getBoundingClientRect().top + wrap.scrollTop
      const chrome = wrap.offsetHeight - wrap.clientHeight
      setTableMaxHeight(Math.max(0, Math.round(offset) + chrome))
    }
    measureTable()
    window.addEventListener('resize', measureTable)
    return () => window.removeEventListener('resize', measureTable)
  }, [filteredIndicators])

  function openCreate() {
    setEditingId(null)
    setEditingCode('')
    setForm({ ...emptyForm, unitId: units[0]?.id ?? '', effectiveYear: yearFilter })
    setDictionaryFile(null)
    setNotice('')
    setFormError('')
    setDialog('create')
  }

  function openEdit(indicator: CatalogIndicator) {
    if (indicator.effectiveUntil) {
      setToast(`Indikator ${indicator.code} versi ${indicator.effectiveYear}–${yearOf(indicator.effectiveUntil)} adalah riwayat dan tidak bisa diubah.`)
      return
    }
    setEditingId(indicator.id ?? null)
    setEditingCode(indicator.code)
    setForm({
      unitId: indicator.unitId,
      code: indicator.code,
      name: indicator.name,
      definition: indicator.definition,
      standard: indicator.standard,
      calculation: getCalculation(indicator),
      helperKind: indicator.helperKind ?? '',
      helperMinSample: indicator.helperMinSample ? String(indicator.helperMinSample) : '',
      unit: indicator.unit,
      scale: String(indicator.scale ?? 1000),
      resultUnit: indicator.resultUnit ?? 'per 1.000 pasien',
      effectiveYear: String(indicator.effectiveYear),
      dictionaryPath: indicator.dictionaryPath ?? '',
      dictionaryUpdatedAt: indicator.dictionaryUpdatedAt ?? '',
      removeDictionary: false,
    })
    setDictionaryFile(null)
    setNotice('')
    setFormError('')
    setDialog('edit')
  }

  function pickDictionaryFile(file: File | null) {
    if (!file) {
      setDictionaryFile(null)
      return
    }
    if (!dictionaryExtension(file)) {
      setDictionaryFile(null)
      setFormError('Berkas uraian harus PDF, JPG, atau PNG.')
      return
    }
    if (file.size > dictionaryMaxBytes) {
      setDictionaryFile(null)
      setFormError('Ukuran berkas uraian melebihi 10 MB.')
      return
    }
    setFormError('')
    setDictionaryFile(file)
    setForm((current) => ({ ...current, removeDictionary: false }))
  }

  async function saveIndicator(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const isEditing = dialog === 'edit'
    const unit = units.find((item) => item.id === form.unitId)
    if (!unit) {
      const message = 'Unit / jenis pelayanan tidak dikenali. Muat ulang halaman lalu coba lagi.'
      setFormError(message)
      setToast(message)
      return
    }

    const editingRowId = isEditing ? editingId : null
    const target = isEditing ? indicators.find((item) => item.id === editingId) ?? null : null
    if (client && isEditing && !editingRowId) {
      const message = 'Data indikator tidak dikenali sehingga batal disimpan. Muat ulang halaman lalu coba lagi.'
      setError(message)
      setFormError(message)
      setToast(message)
      return
    }
    if (target?.effectiveUntil) {
      const message = `Indikator ${target.code} versi ${target.effectiveYear}–${yearOf(target.effectiveUntil)} adalah riwayat dan tidak bisa diubah.`
      setFormError(message)
      setToast(message)
      return
    }

    const saveYear = Number(form.effectiveYear)
    if (!Number.isInteger(saveYear) || saveYear < 2000 || saveYear > 2100) {
      const message = 'Tahun mulai berlaku harus berupa angka tahun yang wajar (2000–2100).'
      setFormError(message)
      setToast(message)
      return
    }
    if (target && target.firstEntryYear !== null && saveYear > target.firstEntryYear) {
      const message = `${target.code} sudah punya entri ${target.firstEntryYear}. Tahun mulai tidak bisa setelah ${target.firstEntryYear}.`
      setFormError(message)
      setToast(message)
      return
    }

    const code = form.code.trim()
    const duplicate = indicators.find((item) => item.id !== editingRowId && item.code.trim().toUpperCase() === code.toUpperCase() && item.effectiveYear === saveYear)
    if (duplicate) {
      const message = `Kode indikator "${code}" sudah dipakai untuk tahun ${saveYear} oleh ${duplicate.name}. Gunakan kode atau tahun mulai yang berbeda.`
      setFormError(message)
      setToast(message)
      return
    }

    const changed: CatalogIndicator = {
      id: editingRowId ?? undefined,
      code,
      name: form.name.trim(),
      definition: form.definition.trim(),
      standard: form.standard.trim(),
      type: form.calculation === 'average' ? 'duration' : form.calculation === 'numerator' || form.calculation === 'direct' ? 'number' : form.calculation === 'free_text' ? 'text' : 'ratio',
      calculation: form.calculation,
      unit: form.calculation === 'free_text' ? '' : form.calculation === 'scaled' ? form.resultUnit.trim() : form.unit.trim(),
      scale: form.calculation === 'scaled' ? Number(form.scale) : undefined,
      resultUnit: form.calculation === 'scaled' ? form.resultUnit.trim() : undefined,
      numerator: '',
      denominator: '',
      value: '',
      analysis: '',
      unitId: form.unitId,
      effectiveYear: saveYear,
      effectiveUntil: null,
      entryCount: target?.entryCount ?? 0,
      lastEntryYear: target?.lastEntryYear ?? null,
      firstEntryYear: target?.firstEntryYear ?? null,
      enabled: target?.enabled ?? true,
      helperKind: form.calculation === 'average' && form.helperKind ? form.helperKind : null,
      helperMinSample: form.calculation === 'average' && form.helperKind && Number(form.helperMinSample) > 0 ? Number(form.helperMinSample) : null,
    }

    setSaving(true)
    setError('')
    setFormError('')
    try {
      let saved = changed
      let fileWarning = ''
      if (client) {
        const record = {
          code: changed.code,
          service_name: unit.name,
          name: changed.name,
          operational_definition: changed.definition,
          standard: changed.standard,
          calculation_method: changed.calculation,
          helper_kind: changed.helperKind ?? null,
          helper_min_sample: changed.helperMinSample ?? null,
          unit_label: changed.unit,
          calculation_scale: changed.scale ?? null,
          result_unit: changed.resultUnit ?? changed.unit,
          unit_id: changed.unitId,
          effective_from: `${saveYear}-01-01`,
          effective_until: null,
          active: changed.enabled,
        }
        const result = editingRowId
          ? await client.from('indicators').update(record).eq('id', editingRowId).select(indicatorColumns).single()
          : await client.from('indicators').insert(record).select(indicatorColumns).single()
        if (result.error) throw result.error
        saved = fromDatabase(result.data as SpmIndicator, target ? { entryCount: target.entryCount, lastYear: target.lastEntryYear, firstYear: target.firstEntryYear } : { entryCount: 0, lastYear: null, firstYear: null })

        let nextPath = form.dictionaryPath
        let nextUpdatedAt = form.dictionaryUpdatedAt
        let dictionaryChanged = false
        let uploadedPath = ''
        let removalAfterSave = ''
        try {
          if (!saved.id) throw new Error('indikator tersimpan tanpa ID')
          if (dictionaryFile) {
            const targetPath = dictionaryFilePath(saved.id, dictionaryExtension(dictionaryFile))
            const { error: uploadError } = await client.storage.from(dictionaryBucket).upload(targetPath, dictionaryFile, { contentType: dictionaryFile.type })
            if (uploadError) throw uploadError
            uploadedPath = targetPath
            removalAfterSave = form.dictionaryPath
            nextPath = targetPath
            nextUpdatedAt = new Date().toISOString()
            dictionaryChanged = true
          } else if (form.removeDictionary && form.dictionaryPath) {
            removalAfterSave = form.dictionaryPath
            nextPath = ''
            nextUpdatedAt = ''
            dictionaryChanged = true
          }
          if (dictionaryChanged) {
            const { error: dictionaryError } = await client.from('indicators')
              .update({ dictionary_path: nextPath || null, dictionary_updated_at: nextUpdatedAt || null })
              .eq('id', saved.id)
              .select(indicatorColumns)
              .single()
            if (dictionaryError) throw dictionaryError
            saved = { ...saved, dictionaryPath: nextPath || null, dictionaryUpdatedAt: nextUpdatedAt || null }
          }
          if (removalAfterSave) {
            await client.storage.from(dictionaryBucket).remove([removalAfterSave])
          }
        } catch (dictionaryError) {
          if (uploadedPath) {
            await client.storage.from(dictionaryBucket).remove([uploadedPath])
          }
          fileWarning = `Indikator tersimpan, tetapi berkas uraian SPM gagal diperbarui: ${describeDictionaryError(dictionaryError)}.`
        }
      }
      if (isEditing) {
        setIndicators((current) => current.map((item) => (editingRowId ? item.id === editingRowId : item.code === editingCode) ? saved : item))
      } else {
        setIndicators((current) => [...current, saved])
      }
      if (!isEditing) setYearFilter(String(saveYear))
      setNotice(`${saved.code} ${isEditing ? 'diperbarui' : 'ditambahkan'}${client ? ' di database.' : ' di pratinjau.'}`)
      if (fileWarning) {
        setError(fileWarning)
        setToast(fileWarning)
      }
      setDictionaryFile(null)
      setDialog(null)
    } catch (saveError) {
      const message = describeIndicatorError(saveError, changed.code)
      setError(message)
      setFormError(message)
      setToast(message)
    } finally {
      setSaving(false)
    }
  }

  async function removeIndicator(indicator: CatalogIndicator) {
    setSaving(true)
    setError('')
    setNotice('')
    const used = indicatorIsUsed(indicator)
    const closeUntil = `${Math.max(indicator.lastEntryYear ?? indicator.effectiveYear, currentYear)}-12-31`
    try {
      if (client && indicator.id) {
        if (used) {
          const { error: closeError } = await client.from('indicators').update({ effective_until: closeUntil }).eq('id', indicator.id)
          if (closeError) throw closeError
        } else {
          const { error: deleteError } = await client.from('indicators').delete().eq('id', indicator.id)
          if (deleteError) {
            if (deleteError.code === '23503') throw new Error('Indikator tidak dapat dihapus karena sudah memiliki data entri laporan. Nonaktifkan saja indikator ini.')
            throw deleteError
          }
        }
      }
      if (used) {
        setIndicators((current) => current.map((item) => item.id === indicator.id && item.code === indicator.code ? { ...item, effectiveUntil: closeUntil } : item))
        setNotice(`Indikator ${indicator.code} ditutup mulai ${yearOf(closeUntil) + 1}. Data periode sebelumnya tetap tersimpan.`)
        setToast(`Indikator ${indicator.code} ditutup mulai ${yearOf(closeUntil) + 1}.`)
      } else {
        setIndicators((current) => current.filter((item) => !(item.id === indicator.id && item.code === indicator.code)))
        const sharedPath = Boolean(indicator.dictionaryPath) && indicators.some((item) => item.id !== indicator.id && item.dictionaryPath === indicator.dictionaryPath)
        if (client && indicator.dictionaryPath && !sharedPath) {
          await client.storage.from(dictionaryBucket).remove([indicator.dictionaryPath])
        }
        setNotice(`Indikator ${indicator.code} dihapus${client ? ' dari database.' : ' dari pratinjau.'}`)
        setToast(`Indikator ${indicator.code} dihapus.`)
      }
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : 'Indikator gagal dihapus.'
      setError(message)
      setToast(message)
    } finally {
      setSaving(false)
    }
  }

  async function toggleIndicator(indicator: CatalogIndicator) {
    if (indicator.effectiveUntil) return
    const enabled = !indicator.enabled
    setError('')
    if (client && indicator.id) {
      const { error: updateError } = await client.from('indicators').update({ active: enabled }).eq('id', indicator.id)
      if (updateError) {
        setError(updateError.message)
        return
      }
    }
    setIndicators((current) => current.map((item) => item.id === indicator.id && item.code === indicator.code ? { ...item, enabled } : item))
  }

  const deleteIsClose = Boolean(pendingDelete && indicatorIsUsed(pendingDelete))
  const deleteCloseYear = pendingDelete ? Math.max(pendingDelete.lastEntryYear ?? pendingDelete.effectiveYear, currentYear) : currentYear

  return (
    <section className="indicators-page">
      <div className="indicators-heading">
        <div><span className="eyebrow">PENGELOLAAN DATA</span><h1>Indikator SPM</h1><p>Master indikator, standar, definisi operasional, dan jenis input per unit.</p></div>
      </div>

      {auth.isPreview && <div className="indicator-demo-note"><CircleAlert size={16} /><span><strong>Mode simulasi.</strong> Perubahan hanya berlaku sementara di browser.</span></div>}
      {usageWarning && <div className="indicator-demo-note" role="alert"><CircleAlert size={16} /><span>{usageWarning}</span></div>}
      {error && <div className="indicator-demo-note" role="alert"><CircleAlert size={16} /><span>{error}</span></div>}

      <div className="indicator-summary">
        <div><span>Total indikator</span><strong>{loading ? '…' : new Set(yearIndicators.map((indicator) => indicator.code)).size}</strong></div>
        <div><span>Unit terdaftar</span><strong>{units.length}</strong></div>
      </div>

      <div className="indicator-toolbar">
        <label className="indicator-search"><Search size={15} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari kode, nama, atau definisi" /></label>
        <label className="indicator-filter"><span className="sr-only">Filter unit</span><select value={unitFilter} onChange={(event) => setUnitFilter(event.target.value)}><option value="all">Semua unit</option>{units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}</select></label>
        <label className="indicator-filter"><span className="sr-only">Filter tahun</span><select aria-label="Filter tahun" value={yearFilter} onChange={(event) => setYearFilter(event.target.value)}>{yearOptions.map((year) => <option key={year} value={year}>{year}</option>)}</select></label>
        <span className="indicator-result-count">{filteredIndicators.length} indikator</span>
        <button className="primary-button" type="button" onClick={openCreate} disabled={saving}><Plus size={16} /> Tambah indikator</button>
      </div>

      {notice && <div className="indicator-success" role="status"><Check size={15} />{notice}</div>}

      <div className="indicator-table-wrap" ref={tableWrapRef} style={tableMaxHeight ? { maxHeight: `${tableMaxHeight}px` } : undefined}>
        <table className="indicator-table">
          <thead><tr><th>KODE</th><th>UNIT / JENIS PELAYANAN</th><th>INDIKATOR &amp; DEFINISI</th><th>STANDAR</th><th>BERLAKU</th><th>STATUS</th><th><span className="sr-only">Aksi</span></th></tr></thead>
          <tbody>{filteredIndicators.map((indicator) => {
            const owner = units.find((unit) => unit.id === indicator.unitId)
            const closed = Boolean(indicator.effectiveUntil)
            const canEditRow = canWriteIndicator(indicator) && !closed
            return <tr key={indicator.id ?? `${indicator.code}-${indicator.effectiveYear}`}>
              <td className="indicator-code">{indicator.code}</td>
              <td>{owner?.name ?? 'Unit belum dipilih'}</td>
              <td className="catalog-name"><strong>{indicator.name}</strong><small>{indicator.definition}</small>{indicator.helperKind && <span className="helper-badge">Alat bantu</span>}</td>
              <td className="catalog-standard">{indicator.standard}</td>
              <td className="indicator-effective">{effectiveLabel(indicator)}</td>
              <td><button className={`active-toggle${indicator.enabled ? ' is-enabled' : ''}${canEditRow ? '' : ' is-readonly'}`} type="button" role="switch" aria-checked={indicator.enabled} disabled={!canEditRow || saving} onClick={() => void toggleIndicator(indicator)}><span />{indicator.enabled ? 'Aktif' : 'Nonaktif'}</button></td>
              <td className="indicator-actions">{indicator.dictionaryPath && <button className="dictionary-indicator-button" type="button" aria-label={`Cara perhitungan uraian SPM ${indicator.code}`} title="Cara perhitungan uraian SPM" onClick={() => setDictionaryTarget(indicator)}><BookOpen size={14} /></button>}{canEditRow ? <><button className="edit-indicator-button" type="button" aria-label={`Edit ${indicator.code}`} title="Edit indikator" onClick={() => openEdit(indicator)} disabled={saving}><Pencil size={14} /></button><button className="delete-indicator-button" type="button" aria-label={`Hapus ${indicator.code}`} title="Hapus indikator" onClick={() => setPendingDelete(indicator)} disabled={saving}><Trash2 size={14} /></button></> : !indicator.dictionaryPath ? <span className="indicator-readonly">—</span> : null}</td>
            </tr>
          })}</tbody>
        </table>
        {filteredIndicators.length === 0 && <div className="indicator-empty">{loading ? 'Memuat data indikator…' : indicators.length === 0 ? 'Belum ada indikator. Tambahkan indikator pertama atau periksa data unit.' : yearIndicators.length === 0 ? `Belum ada indikator untuk tahun ${yearFilter}. Pilih tahun lain atau tambahkan indikator.` : 'Tidak ada indikator yang cocok dengan pencarian.'}</div>}
      </div>
      {tableMaxHeight && <div className="indicator-scroll-hint">Menampilkan {tablePreviewRows} indikator pertama — gulir di dalam tabel untuk melihat sisanya.</div>}

      <div className="indicator-footnote"><strong>Catatan master:</strong> indikator yang tidak diubah berlaku terus. Indikator yang sudah dipakai boleh dikoreksi pada tahun berjalan; perubahan untuk tahun berikutnya disimpan sebagai versi baru. Laporan tahun sebelumnya tidak berubah.</div>

      {dialog && <div className="indicator-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null) }}>
        <section className="indicator-modal" role="dialog" aria-modal="true" aria-labelledby="indicator-modal-title">
          <div className="indicator-modal-heading"><div><span className="eyebrow">MASTER INDIKATOR</span><h2 id="indicator-modal-title">{dialog === 'create' ? 'Tambah indikator' : 'Edit indikator'}</h2></div><button className="close-modal-button" type="button" onClick={() => setDialog(null)} aria-label="Tutup"><X size={18} /></button></div>
          <form className="indicator-form" onSubmit={saveIndicator}>
            <label>Unit / jenis pelayanan<select required value={form.unitId} onChange={(event) => setForm((current) => ({ ...current, unitId: event.target.value }))}>{units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}</select></label>
            <div className="indicator-form-grid"><label>Kode indikator<input required value={form.code} onChange={(event) => { setForm((current) => ({ ...current, code: event.target.value.toUpperCase() })); setFormError('') }} placeholder="Contoh: IGD-09" /></label><label>Tahun mulai berlaku<input required type="number" min="2000" max="2100" value={form.effectiveYear} onChange={(event) => setForm((current) => ({ ...current, effectiveYear: event.target.value }))} /></label></div>
            {editingRow && editingRow.firstEntryYear !== null && Number(form.effectiveYear) > editingRow.firstEntryYear && <div className="indicator-version-note"><Info size={14} /><span>Indikator ini sudah punya entri {editingRow.firstEntryYear}. Tahun mulai tidak bisa setelah {editingRow.firstEntryYear}.</span></div>}
            {formError && <div className="indicator-form-error" role="alert"><CircleAlert size={15} /><span>{formError}</span></div>}
            <label>Nama indikator<input required value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} /></label>
            <label>Definisi operasional<textarea required rows={3} value={form.definition} onChange={(event) => setForm((current) => ({ ...current, definition: event.target.value }))} /></label>
            <label>Standar<input required value={form.standard} onChange={(event) => setForm((current) => ({ ...current, standard: event.target.value }))} placeholder="Contoh: ≥ 80%" /></label>
            <fieldset className="indicator-calculation">
              <legend>Rumus capaian<small>Pilih cara menghitung capaian indikator ini.</small></legend>
              <div className="calculation-options">
                {calculationOptions.map((option) => {
                  const selected = form.calculation === option.value
                  return <label key={option.value} className={`calculation-option${selected ? ' is-selected' : ''}`}>
                    <input type="radio" name="indicator-calculation" value={option.value} checked={selected} onChange={() => changeCalculation(option.value)} />
                    <span className="calculation-option-copy">
                      <span className="calculation-option-head"><strong>{option.name}</strong><small>{option.short}</small></span>
                      <span className="calculation-option-desc">{option.description}</span>
                      <span className="calculation-option-example">Contoh: {option.example}</span>
                    </span>
                    <span className="calculation-option-check" aria-hidden>{selected ? <Check size={13} /> : null}</span>
                  </label>
                })}
              </div>
              {activeCalculation.contrast && <div className="calculation-compare"><Info size={14} /><span>{activeCalculation.contrast}</span></div>}
              <details className="calculation-guide">
                <summary><Info size={14} /> Bingung memilih? Lihat panduan singkat</summary>
                <ul>{calculationOptions.map((option) => <li key={option.value}><strong>{option.name}</strong><span>{option.guidance}</span></li>)}</ul>
              </details>
              <div className="calculation-preview" aria-live="polite">
                <span>CONTOH PERHITUNGAN</span>
                <strong>{calculationPreview(form.calculation, form.unit)}</strong>
                <small>{activeCalculation.inputHint}</small>
              </div>
            </fieldset>
            {form.calculation === 'percentage'
              ? <div className="calculation-unit-note"><Check size={14} /><span>Satuan hasil otomatis: <strong>%</strong></span></div>
              : form.calculation === 'free_text'
                ? <div className="calculation-unit-note"><Info size={14} /><span>Capaian diketik bebas. Tidak perlu mengisi satuan hasil, jumlah, atau total.</span></div>
                : form.calculation === 'scaled'
                  ? <div className="indicator-form-grid"><label>Pengali skala<input type="number" min="1" step="any" value={form.scale} onChange={(event) => setForm((current) => ({ ...current, scale: event.target.value }))} placeholder="Contoh: 1.000" /></label><label>Satuan hasil skala<input value={form.resultUnit} onChange={(event) => setForm((current) => ({ ...current, resultUnit: event.target.value }))} placeholder="Contoh: per 1.000 pasien" /></label></div>
                : <label>Satuan hasil<input value={form.unit} onChange={(event) => setForm((current) => ({ ...current, unit: event.target.value }))} placeholder={activeCalculation.unitPlaceholder} /></label>}
            {form.calculation === 'average'
              ? <><label>Alat bantu perhitungan<select aria-label="Alat bantu perhitungan" value={form.helperKind} onChange={(event) => setForm((current) => ({ ...current, helperKind: event.target.value as HelperKind | '' }))}><option value="">Tanpa alat bantu</option>{helperKindOptions.map((option) => <option key={option.value} value={option.value}>{option.name}</option>)}</select><small className="indicator-field-hint">{form.helperKind ? helperKindOption(form.helperKind)?.unitHint : 'Pilih bila petugas perlu mencatat data per pasien agar jumlah dan total terisi otomatis.'}</small></label>{form.helperKind && <label>Minimal sampel (opsional)<input aria-label="Minimal sampel (opsional)" type="number" min="1" step="1" value={form.helperMinSample} onChange={(event) => setForm((current) => ({ ...current, helperMinSample: event.target.value }))} placeholder="Contoh: 100" /><small className="indicator-field-hint">Hanya peringatan saat sampel belum mencapai angka ini; penyimpanan tetap diperbolehkan.</small></label>}</>
              : null}
            <fieldset className="indicator-dictionary">
              <legend>Cara Perhitungan Uraian SPM<small>Berkas PDF atau foto (maks 10 MB) berisi uraian perhitungan. Tampil lewat tombol uraian di daftar indikator dan Input laporan.</small></legend>
              {form.dictionaryPath && <div className="indicator-dictionary-current">
                <BookOpen size={15} />
                <span>{dictionaryFileName(form.dictionaryPath)}</span>
                <a href={dictionaryUrl(client, form.dictionaryPath, form.dictionaryUpdatedAt)} target="_blank" rel="noreferrer">Lihat</a>
                <label className="indicator-dictionary-remove"><input type="checkbox" checked={form.removeDictionary} onChange={(event) => setForm((current) => ({ ...current, removeDictionary: event.target.checked }))} /> Hapus berkas</label>
              </div>}
              <input type="file" aria-label="Berkas cara perhitungan uraian SPM" accept="application/pdf,image/jpeg,image/png" disabled={auth.isPreview} onChange={(event) => pickDictionaryFile(event.target.files?.[0] ?? null)} />
              {dictionaryFile && <small className="indicator-field-hint">{dictionaryFile.name} · {Math.max(1, Math.round(dictionaryFile.size / 1024))} KB{form.dictionaryPath ? ' — akan menggantikan berkas lama saat disimpan' : ''}</small>}
              {auth.isPreview && <small className="indicator-field-hint">Mode pratinjau: berkas tidak diunggah.</small>}
            </fieldset>
            <div className="indicator-form-actions"><button className="secondary-button" type="button" onClick={() => setDialog(null)}>Batal</button><button className="primary-button" type="submit" disabled={saving || units.length === 0}><Check size={15} />{saving ? 'Menyimpan…' : 'Simpan indikator'}</button></div>
          </form>
        </section>
      </div>}
      {toast && <div className="indicators-toast" role="status">{toast}</div>}
      {dictionaryTarget?.dictionaryPath && <DictionaryFileModal
        code={dictionaryTarget.code}
        name={dictionaryTarget.name}
        url={dictionaryUrl(client, dictionaryTarget.dictionaryPath, dictionaryTarget.dictionaryUpdatedAt)}
        isPdf={dictionaryIsPdf(dictionaryTarget.dictionaryPath)}
        onClose={() => setDictionaryTarget(null)}
      />}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={deleteIsClose ? 'Tutup indikator' : 'Hapus indikator'}
        message={pendingDelete
          ? deleteIsClose
            ? `${pendingDelete.code} sudah dipakai di laporan. Indikator ditutup mulai ${deleteCloseYear + 1}, data ${deleteCloseYear} dan sebelumnya tetap ada.`
            : `Hapus ${pendingDelete.code}? Data yang dihapus tidak bisa dikembalikan.`
          : ''}
        confirmLabel={deleteIsClose ? 'Tutup' : 'Hapus'}
        confirmIcon={<Trash2 size={15} />}
        onConfirm={() => { const target = pendingDelete; setPendingDelete(null); if (target) void removeIndicator(target) }}
        onClose={() => setPendingDelete(null)}
      />
    </section>
  )
}

export default IndicatorsPage