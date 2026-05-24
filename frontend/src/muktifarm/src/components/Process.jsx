import { useReveal } from '../hooks/useReveal'

const steps = [
  { icon: 'bi-flower2', title: 'Cow Feeding', desc: 'Organic feed &amp; open pastures.' },
  { icon: 'bi-droplet', title: 'Milk Collection', desc: 'Sterile automated milking.' },
  { icon: 'bi-clipboard2-check', title: 'Quality Testing', desc: 'Lab-grade purity tests.' },
  { icon: 'bi-box-seam', title: 'Packaging', desc: 'Eco-friendly glass &amp; pouches.' },
  { icon: 'bi-truck', title: 'Delivery', desc: 'Cold-chain to your doorstep.' },
]

export default function Process() {
  useReveal()

  return (
    <section className="section process-section">
      <div className="container">
        <div className="text-center mb-5 reveal">
          <span className="eyebrow">Our Process</span>
          <h2 className="section-title">From Farm <span className="text-gradient">To Your Table</span></h2>
        </div>
        <div className="timeline">
          {steps.map((s, i) => (
            <div className="t-step reveal" key={i}>
              <div className="t-icon"><i className={'bi ' + s.icon}></i></div>
              <h5>{s.title}</h5>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
