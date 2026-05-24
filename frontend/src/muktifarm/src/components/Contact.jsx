import { useReveal } from '../hooks/useReveal'

export default function Contact() {
  useReveal()

  const handleSubmit = (e) => {
    e.preventDefault()
    alert("Thanks! We'll reach out shortly.")
  }

  return (
    <section id="contact" className="section contact-section">
      <div className="container">
        <div className="row g-5">
          <div className="col-lg-6 reveal">
            <span className="eyebrow">Get In Touch</span>
            <h2 className="section-title">Let's Talk <span className="text-gradient">Fresh Dairy</span></h2>
            <p className="section-text">Have questions about products, subscriptions or bulk orders? We're just a message away.</p>

            <ul className="contact-info">
              <li><i className="bi bi-geo-alt-fill"></i> 24 Greenfield Pasture Rd, Countryside Valley</li>
              <li><i className="bi bi-telephone-fill"></i> +1 (555) 010-2025</li>
              <li><i className="bi bi-envelope-fill"></i> hello@greenfielddairy.com</li>
            </ul>

            <div className="map-placeholder">
              <iframe src="https://www.google.com/maps?q=dairy+farm&output=embed" loading="lazy" title="Farm location"></iframe>
            </div>

            <div className="socials mt-4">
              <a href="#"><i className="bi bi-facebook"></i></a>
              <a href="#"><i className="bi bi-instagram"></i></a>
              <a href="#"><i className="bi bi-twitter-x"></i></a>
              <a href="#"><i className="bi bi-youtube"></i></a>
            </div>
          </div>

          <div className="col-lg-6 reveal">
            <form className="contact-form glass-card" onSubmit={handleSubmit}>
              <div className="form-floating mb-3">
                <input type="text" className="form-control" id="cName" placeholder="Name" required />
                <label htmlFor="cName">Your Name</label>
              </div>
              <div className="form-floating mb-3">
                <input type="email" className="form-control" id="cEmail" placeholder="Email" required />
                <label htmlFor="cEmail">Email Address</label>
              </div>
              <div className="form-floating mb-3">
                <input type="tel" className="form-control" id="cPhone" placeholder="Phone" />
                <label htmlFor="cPhone">Phone Number</label>
              </div>
              <div className="form-floating mb-3">
                <select className="form-select" id="cInterest">
                  <option>Daily Milk Subscription</option>
                  <option>Bulk Supply</option>
                  <option>Farm Visit</option>
                  <option>Consultation</option>
                </select>
                <label htmlFor="cInterest">I'm interested in</label>
              </div>
              <div className="form-floating mb-3">
                <textarea className="form-control" id="cMsg" placeholder="Message" style={{height:120}}></textarea>
                <label htmlFor="cMsg">Your Message</label>
              </div>
              <button className="btn btn-cta w-100 btn-lg" type="submit">Send Message <i className="bi bi-send"></i></button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
