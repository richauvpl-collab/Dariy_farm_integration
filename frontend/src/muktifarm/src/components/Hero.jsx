import { useReveal } from '../hooks/useReveal'

export default function Hero() {
  useReveal()

  return (
    <header id="home" className="hero">
      <div className="hero-bg" aria-hidden="true"></div>
      <div className="hero-overlay"></div>
      <div className="milk-splash splash-1"></div>
      <div className="milk-splash splash-2"></div>
      <div className="milk-splash splash-3"></div>

      <div className="container hero-content">
        <div className="row align-items-center min-vh-100 py-5">
          <div className="col-lg-8 mx-auto text-center">
            <span className="hero-badge reveal"><i className="bi bi-leaf-fill"></i> 100% Certified Organic Dairy</span>
            <h1 className="hero-title reveal">Fresh Organic Milk <br/><span className="text-gradient">From Healthy Farms</span></h1>
            <p className="hero-sub reveal">Pure dairy products delivered directly from our farm to your family — sustainably sourced, hygienically processed and delivered fresh every morning.</p>
            <div className="hero-cta reveal">
              <a href="#products" className="btn btn-cta btn-lg"
                 onClick={e => { e.preventDefault(); document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' }) }}>
                Explore Products
              </a>
              <a href="#farm" className="btn btn-ghost btn-lg"
                 onClick={e => { e.preventDefault(); document.getElementById('farm')?.scrollIntoView({ behavior: 'smooth' }) }}>
                <i className="bi bi-play-circle"></i> Visit Farm
              </a>
            </div>

            <div className="hero-stats reveal">
              <div className="hs-item"><i className="bi bi-shield-check"></i><span>100% Organic</span></div>
              <div className="hs-item"><i className="bi bi-truck"></i><span>Daily Fresh Delivery</span></div>
              <div className="hs-item"><i className="bi bi-heart-pulse"></i><span>Healthy Cows</span></div>
              <div className="hs-item"><i className="bi bi-basket2"></i><span>Farm Fresh Products</span></div>
            </div>
          </div>
        </div>
      </div>

      <a href="#about" className="scroll-down"
         onClick={e => { e.preventDefault(); document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' }) }}>
        <span></span>
      </a>
    </header>
  )
}
