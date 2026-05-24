import { useEffect, useRef } from 'react'

export default function Particles() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    for (let i = 0; i < 18; i++) {
      const s = document.createElement('span')
      const size = Math.random() * 8 + 4
      s.style.width = s.style.height = size + 'px'
      s.style.left = Math.random() * 100 + 'vw'
      s.style.animationDuration = (Math.random() * 14 + 10) + 's'
      s.style.animationDelay = (-Math.random() * 12) + 's'
      s.style.background = Math.random() > 0.5 ? 'rgba(46,125,50,.18)' : 'rgba(255,193,7,.18)'
      el.appendChild(s)
    }
  }, [])

  return <div className="particles" ref={ref} />
}
