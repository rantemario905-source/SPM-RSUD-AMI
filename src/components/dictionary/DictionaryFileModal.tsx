import { useEffect, useRef } from 'react'
import { BookOpen, Download, ExternalLink, X } from 'lucide-react'
import '../feedback/ConfirmDialog.css'
import './DictionaryFileModal.css'

interface DictionaryFileModalProps {
  code: string
  name: string
  url: string
  isPdf: boolean
  onClose: () => void
}

function DictionaryFileModal({ code, name, url, isPdf, onClose }: DictionaryFileModalProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    closeRef.current?.focus()
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <div className="confirm-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="dictionary-modal" role="dialog" aria-modal="true" aria-labelledby="dictionary-modal-title">
        <div className="dictionary-heading">
          <div>
            <span className="eyebrow"><BookOpen size={13} /> CARA PERHITUNGAN URAIAN SPM</span>
            <h2 id="dictionary-modal-title">{name}</h2>
            <small>{code}</small>
          </div>
          <button ref={closeRef} className="dictionary-close" type="button" onClick={onClose} aria-label="Tutup uraian SPM"><X size={18} /></button>
        </div>
        <div className="dictionary-body">
          {isPdf
            ? <iframe className="dictionary-frame" src={url} title={`Cara perhitungan uraian SPM ${code}`} />
            : <img className="dictionary-image" src={url} alt={`Cara perhitungan uraian SPM ${code}`} />}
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
