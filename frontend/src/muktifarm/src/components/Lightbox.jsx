import { useEffect } from 'react'

export default function Lightbox({ src, onClose }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div className="lightbox open" onClick={onClose}>
      <span className="lb-close" onClick={onClose}>&times;</span>
      <img src={src} alt="" onClick={e => e.stopPropagation()} />
    </div>
  )
}
