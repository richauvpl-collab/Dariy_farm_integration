import Counter from './Counter'
import { useReveal } from '../hooks/useReveal'

export default function About() {
  useReveal()

  const counters = [
    { target: 12, suffix: '', label: 'Years Experience' },
    { target: 5000, suffix: '', label: 'Happy Customers' },
    { target: 1000, suffix: '', label: 'Litres / Day' },
    { target: 200, suffix: '', label: 'Healthy Cows' },
  ]

  return (
    <section id="about" className="section about-section">
      <div className="container">
        <div className="row align-items-center g-5">
          <div className="col-lg-6 reveal">
            <div className="about-media">
              <img src="https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=1200&q=80" alt="Green dairy farm" />
              <div className="floating-card card-1">
                <i className="bi bi-award-fill"></i>
                <div><strong>Certified Organic</strong><span>USDA &amp; ISO 22000</span></div>
              </div>
              <div className="floating-card card-2">
                <i className="bi bi-droplet-half"></i>
                <div><strong>1000L+</strong><span>Daily Production</span></div>
              </div>
            </div>
          </div>
          <div className="col-lg-6 reveal">
            <span className="eyebrow">Our Story</span>
            <h2 className="section-title">Pure Dairy, Rooted in <span className="text-gradient">Sustainable Farming</span></h2>
            <p className="section-text">For over a decade, Greenfield Dairy has been crafting nature's finest dairy with respect for the land, animals and our community. Our cows roam free across lush pastures and are fed an organic diet — resulting in milk that's richer, creamier and naturally nutritious.</p>
            <p className="section-text">From hand-picked feed to climate-controlled processing, every drop is a promise of purity.</p>

            <div className="row g-3 mt-3">
              {counters.map((c, i) => (
                <div className="col-6 col-md-3" key={i}>
                  <div className="counter-card">
                    <Counter target={c.target} suffix={c.suffix} />
                    <p>{c.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
