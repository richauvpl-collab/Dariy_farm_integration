export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4">
            <a className="navbar-brand d-flex align-items-center gap-2 mb-3" href="#home"
               onClick={e => { e.preventDefault(); document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' }) }}>
              <span className="logo-mark"><i className="bi bi-droplet-fill"></i></span>
              <span className="logo-text">Greenfield<span>Dairy</span></span>
            </a>
            <p>Pure organic dairy crafted with love on our family-run farm. Fresh, sustainable, and unforgettable.</p>
            <div className="socials">
              <a href="#"><i className="bi bi-facebook"></i></a>
              <a href="#"><i className="bi bi-instagram"></i></a>
              <a href="#"><i className="bi bi-twitter-x"></i></a>
              <a href="#"><i className="bi bi-youtube"></i></a>
            </div>
          </div>
          <div className="col-6 col-lg-2">
            <h6>Quick Links</h6>
            <ul>
              {['home','about','services','gallery','contact'].map(id => (
                <li key={id}>
                  <a href={'#'+id} onClick={e => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }) }}>
                    {id.charAt(0).toUpperCase() + id.slice(1)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-6 col-lg-2">
            <h6>Products</h6>
            <ul>
              {['Fresh Milk','Ghee','Paneer','Butter','Cheese'].map(p => (
                <li key={p}>
                  <a href="#products" onClick={e => { e.preventDefault(); document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' }) }}>{p}</a>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-lg-4">
            <h6>Newsletter</h6>
            <p>Get farm updates, recipes and exclusive offers.</p>
            <form className="newsletter" onSubmit={e => { e.preventDefault(); e.target.querySelector('input').value=''; alert('Subscribed!') }}>
              <input type="email" placeholder="Enter your email" required />
              <button className="btn btn-cta" type="submit">Subscribe</button>
            </form>
          </div>
        </div>
        <hr/>
        <div className="d-md-flex justify-content-between align-items-center small">
          <p className="mb-0">&copy; {year} Greenfield Dairy. All rights reserved.</p>
          <p className="mb-0">Crafted with <i className="bi bi-heart-fill text-success"></i> for healthier families.</p>
        </div>
      </div>
    </footer>
  )
}
