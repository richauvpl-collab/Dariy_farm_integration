import { useReveal } from '../hooks/useReveal'
import Counter from './Counter'

const stats = [
  { target: 5000, suffix: '+', label: 'Happy Customers' },
  { target: 200, suffix: '+', label: 'Healthy Cows' },
  { target: 1000, suffix: '', label: 'L Daily Production' },
  { target: 10, suffix: '+', label: 'Years Experience' },
]

export default function Stats() {
  useReveal()

  return (
    <section id="farm" className="section stats-section">
      <div className="stats-bg"></div>
      <div className="container position-relative">
        <div className="row g-4 text-center">
          {stats.map((s, i) => (
            <div className="col-6 col-lg-3 reveal" key={i}>
              <div className="stat-box">
                <Counter target={s.target} suffix={s.suffix} />
                <span>{s.label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
