import { useState, useEffect, useRef } from 'react'
import './App.css'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Products from './components/Products'
import Features from './components/Features'
import Services from './components/Services'
import Gallery from './components/Gallery'
import Testimonials from './components/Testimonials'
import Stats from './components/Stats'
import Process from './components/Process'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Loader from './components/Loader'
import Particles from './components/Particles'
import Lightbox from './components/Lightbox'

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [scrollY, setScrollY] = useState(0)
  const [activeSection, setActiveSection] = useState('home')
  const [lightboxImg, setLightboxImg] = useState('')
  const [lbOpen, setLbOpen] = useState(false)
  const sectionsRef = useRef([])

  useEffect(() => {
    setTimeout(() => setLoaded(true), 600)
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 40)
      setScrollY(y)
      const ids = ['home', 'about', 'products', 'farm', 'services', 'gallery', 'contact']
      let current = 'home'
      ids.forEach(id => {
        const el = document.getElementById(id)
        if (el && y + 120 >= el.offsetTop) current = id
      })
      setActiveSection(current)
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollProgress = Math.min(
    (scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100, 100
  )

  const openLightbox = (src) => { setLightboxImg(src); setLbOpen(true) }
  const closeLightbox = () => setLbOpen(false)

  return (
    <>
      {!loaded && <Loader />}
      <div className="scroll-progress" style={{ width: scrollProgress + '%' }} />
      <Particles />
      <Navbar activeSection={activeSection} scrolled={scrolled} />
      <Hero />
      <About />
      <Products />
      <Features />
      <Services />
      <Gallery openLightbox={openLightbox} />
      {lbOpen && <Lightbox src={lightboxImg} onClose={closeLightbox} />}
      <Testimonials />
      <Stats />
      <Process />
      <Contact />
      <Footer />
      <a href="#home" className={'back-top' + (scrollY > 500 ? ' show' : '')}
         onClick={e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
         aria-label="Back to top"><i className="bi bi-arrow-up"></i></a>
    </>
  )
}
