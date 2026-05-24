import { useState } from 'react'

const links = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'products', label: 'Products' },
  { id: 'farm', label: 'Farm' },
  { id: 'services', label: 'Services' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Contact Us' },
]

export default function Navbar({ activeSection, scrolled }) {
  const [open, setOpen] = useState(false)

  const scrollTo = (id) => {
    setOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <nav className={'navbar navbar-expand-lg fixed-top glass-nav' + (scrolled ? ' scrolled' : '')}>
      <div className="container">
        <a className="navbar-brand d-flex align-items-center gap-2" href="#home"
           onClick={e => { e.preventDefault(); scrollTo('home') }}>
          <span className="logo-mark"><i className="bi bi-droplet-fill"></i></span>
          <span className="logo-text">Greenfield<span>Dairy</span></span>
        </a>
        <button className="navbar-toggler" type="button"
                onClick={() => setOpen(!open)}
                aria-controls="navMenu">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className={'collapse navbar-collapse' + (open ? ' show' : '')} id="navMenu">
          <ul className="navbar-nav mx-auto gap-lg-2">
            {links.map(l => (
              <li className="nav-item" key={l.id}>
                <a className={'nav-link' + (activeSection === l.id ? ' active' : '')}
                   href={'#' + l.id}
                   onClick={e => { e.preventDefault(); scrollTo(l.id) }}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <a href="#products" className="btn btn-cta"
             onClick={e => { e.preventDefault(); scrollTo('products') }}>
            Order Fresh Milk <i className="bi bi-arrow-right"></i>
          </a>
        </div>
      </div>
    </nav>
  )
}
