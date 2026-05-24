import { useReveal } from '../hooks/useReveal'

const features = [
  { icon: 'bi-flower1', title: '100% Organic Milk', desc: 'No hormones, no antibiotics — just pure nature.' },
  { icon: 'bi-shield-shaded', title: 'Hygienic Processing', desc: 'Stainless steel lines and lab-grade testing.' },
  { icon: 'bi-emoji-smile', title: 'Healthy Farm Animals', desc: 'Open pastures, vet-monitored care daily.' },
  { icon: 'bi-tree', title: 'Sustainable Farming', desc: 'Solar-powered, zero-waste operations.' },
  { icon: 'bi-truck', title: 'Fast Delivery', desc: 'Cold-chain delivery within 4 hours.' },
  { icon: 'bi-patch-check', title: 'Quality Tested', desc: 'Every batch lab-verified for purity.' },
]

export default function Features() {
  useReveal()

  return (
    <section className="section why-section">
      <div className="container">
        <div className="text-center mb-5 reveal">
          <span className="eyebrow">Why Choose Us</span>
          <h2 className="section-title">Crafted With <span className="text-gradient">Care &amp; Integrity</span></h2>
        </div>
        <div className="row g-4">
          {features.map((f, i) => (
            <div className="col-md-6 col-lg-4 reveal" key={i}>
              <div className="feature-card">
                <i className={'bi ' + f.icon}></i>
                <h5>{f.title}</h5>
                <p>{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
