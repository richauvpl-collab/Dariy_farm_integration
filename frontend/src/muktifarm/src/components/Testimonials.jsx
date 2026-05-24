import { useState, useCallback } from 'react'
import { useReveal } from '../hooks/useReveal'

const testimonials = [
  { stars: 5, text: "The milk tastes like childhood. Creamy, fresh and so pure. Our entire family has switched to Greenfield Dairy.", img: 'https://i.pravatar.cc/100?img=32', name: 'Priya Sharma', role: 'Subscribed for 2 years' },
  { stars: 5, text: "Their ghee is gold. Authentic bilona quality at our doorstep — I cannot recommend Greenfield enough.", img: 'https://i.pravatar.cc/100?img=12', name: 'Rohan Mehta', role: 'Chef, Olive Bistro' },
  { stars: 5, text: "On-time delivery, premium packaging and incredible taste. They've set a new standard for organic dairy.", img: 'https://i.pravatar.cc/100?img=47', name: 'Anita Desai', role: 'Wellness Coach' },
]

export default function Testimonials() {
  useReveal()
  const [active, setActive] = useState(0)

  const prev = useCallback(() => setActive(i => (i === 0 ? testimonials.length - 1 : i - 1)), [])
  const next = useCallback(() => setActive(i => (i === testimonials.length - 1 ? 0 : i + 1)), [])

  return (
    <section className="section testimonial-section">
      <div className="container">
        <div className="text-center mb-5 reveal">
          <span className="eyebrow">Testimonials</span>
          <h2 className="section-title">Loved By <span className="text-gradient">Thousands of Families</span></h2>
        </div>

        <div className="position-relative reveal">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="testimonial-card">
                <div className="stars">
                  {Array.from({ length: testimonials[active].stars }).map((_, i) => (
                    <i className="bi bi-star-fill" key={i}></i>
                  ))}
                </div>
                <p>{testimonials[active].text}</p>
                <div className="t-user">
                  <img src={testimonials[active].img} alt="" />
                  <div>
                    <strong>{testimonials[active].name}</strong>
                    <span>{testimonials[active].role}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button className="carousel-control-prev" type="button" onClick={prev}>
            <span className="carousel-control-prev-icon"></span>
          </button>
          <button className="carousel-control-next" type="button" onClick={next}>
            <span className="carousel-control-next-icon"></span>
          </button>
        </div>
      </div>
    </section>
  )
}
