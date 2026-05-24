import { useEffect } from 'react'

export function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in')
          io.unobserve(e.target)
        }
      })
    }, { threshold: 0.12 })

    const els = document.querySelectorAll('.reveal')
    els.forEach(el => io.observe(el))
    return () => { els.forEach(el => io.unobserve(el)); io.disconnect() }
  })
}
