import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import { BookOpen, Download, ExternalLink, Minus, Plus, X } from 'lucide-react'
import '../feedback/ConfirmDialog.css'
import './DictionaryFileModal.css'

interface DictionaryFileModalProps {
  code: string
  name: string
  url: string
  isPdf: boolean
  onClose: () => void
}

const minZoom = 0.25
const maxZoom = 4
const zoomStep = 1.25

function clampZoom(value: number) {
  return Math.min(maxZoom, Math.max(minZoom, Math.round(value * 100) / 100))
}

function DictionaryFileModal({ code, name, url, isPdf, onClose }: DictionaryFileModalProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null)
  const bodyRef = useRef<HTMLDivElement | null>(null)
  const autoFittedRef = useRef(false)
  const [naturalWidth, setNaturalWidth] = useState(0)
  const [zoom, setZoom] = useState(1)

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  function fitToScreen() {
    const available = (bodyRef.current?.clientWidth ?? 0) - 20
    if (!naturalWidth || available <= 0) return setZoom(1)
    setZoom(clampZoom(Math.min(1, available / naturalWidth)))
  }

  function handleImageLoad(event: SyntheticEvent<HTMLImageElement>) {
    const width = event.currentTarget.naturalWidth
    if (!width) return
    setNaturalWidth(width)
    if (autoFittedRef.current) return
    autoFittedRef.current = true
    const available = (bodyRef.current?.clientWidth ?? 0) - 20
    if (available > 0) setZoom(clampZoom(Math.min(1, available / width)))
  }

  function changeZoom(factor: number) {
    setZoom((current) => clampZoom(current * factor))
  }

  return (
    <div className="confirm-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className={`dictionary-modal${isPdf ? '' : ' is-image'}`} role="dialog" aria-modal="true" aria-labelledby="dictionary-modal-title">
        <div className="dictionary-heading">
          <div>
            <span className="eyebrow"><BookOpen size={13} /> CARA PERHITUNGAN URAIAN SPM</span>
            <h2 id="dictionary-modal-title">{name}</h2>
            <small>{code}</small>
          </div>
          <button ref={closeRef} className="dictionary-close" type="button" onClick={onClose} aria-label="Tutup uraian SPM"><X size={18} /></button>
        </div>
        {!isPdf && <div className="dictionary-zoom">
          <button type="button" aria-label="Perkecil" onClick={() => changeZoom(1 / zoomStep)} disabled={zoom <= minZoom}><Minus size={14} /></button>
          <span className="dictionary-zoom-percent" aria-live="polite">{Math.round(zoom * 100)}%</span>
          <button type="button" aria-label="Perbesar" onClick={() => changeZoom(zoomStep)} disabled={zoom >= maxZoom}><Plus size={14} /></button>
          <button type="button" onClick={fitToScreen}>Pas layar</button>
          <button type="button" onClick={() => setZoom(1)}>Ukuran asli</button>
        </div>}
        <div ref={bodyRef} className="dictionary-body">
          {isPdf
            ? <iframe className="dictionary-frame" src={url} title={`Cara perhitungan uraian SPM ${code}`} />
            : <img
                className="dictionary-image"
                src={url}
                alt={`Cara perhitungan uraian SPM ${code}`}
                loading="eager"
                decoding="async"
                onLoad={handleImageLoad}
                style={naturalWidth ? { width: `${Math.round(naturalWidth * zoom)}px` } : undefined}
              />}
        </div>
        <div className="dictionary-actions">
          <a className="secondary-button" href={url} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Buka di tab baru</a>
          <a className="secondary-button" href={url} download={`Uraian SPM ${code}`}><Download size={14} /> Unduh</a>
          <button className="primary-button" type="button" onClick={onClose}>Tutup</button>
        </div>
      </section>
    </div>
  )
}

export default DictionaryFileModal
