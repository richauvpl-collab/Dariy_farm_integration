import { useState, useEffect, useRef } from 'react'

export default function Counter({ target, suffix = '' }) {
  const [count, setCount] = useState(0)
  const [observed, setObserved] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setObserved(true)
        io.unobserve(el)
      }
    }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!observed) return
    const duration = 1800
    const start = performance.now()
    const animate = (t) => {
      const p = Math.min((t - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setCount(Math.floor(eased * target))
      if (p < 1) requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }, [observed, target])

  return <h3 ref={ref}>{count.toLocaleString()}{suffix}</h3>
}
