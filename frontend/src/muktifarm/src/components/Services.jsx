import { useReveal } from '../hooks/useReveal'

const services = [
  { num: '01', icon: 'bi-cup-straw', title: 'Daily Milk Delivery', desc: 'Subscription-based fresh milk every morning.' },
  { num: '02', icon: 'bi-boxes', title: 'Bulk Dairy Supply', desc: 'For cafes, hotels, bakeries and resorts.' },
  { num: '03', icon: 'bi-clipboard2-pulse', title: 'Farm Consultation', desc: 'Setup, breeding and management advice.' },
  { num: '04', icon: 'bi-flower2', title: 'Organic Farming', desc: 'Crop-livestock integrated organic farming.' },
  { num: '05', icon: 'bi-gear-wide-connected', title: 'Dairy Manufacturing', desc: 'Private-label dairy product manufacturing.' },
  { num: '06', icon: 'bi-binoculars', title: 'Farm Visit Experience', desc: 'Family tours, school trips and tastings.' },
]

export default function Services() {
  useReveal()

  return (
    <section id="services" className="section services-section">
      <div className="container">
        <div className="text-center mb-5 reveal">
          <span className="eyebrow">Our Services</span>
          <h2 className="section-title">Dairy Farm <span className="text-gradient">Services</span></h2>
        </div>
        <div className="row g-4">
          {services.map((s, i) => (
            <div className="col-md-6 col-lg-4 reveal" key={i}>
              <div className="service-card">
                <div className="s-num">{s.num}</div>
                <i className={'bi ' + s.icon}></i>
                <h5>{s.title}</h5>
                <p>{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
