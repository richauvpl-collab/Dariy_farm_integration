import { useReveal } from '../hooks/useReveal'

const products = [
  { img: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=800&q=80', name: 'Fresh Cow Milk', desc: 'Creamy A2 milk from grass-fed cows.', price: '$3.50 / L' },
  { img: 'https://images.unsplash.com/photo-1559561853-08451507cbe7?auto=format&fit=crop&w=800&q=80', name: 'Buffalo Milk', desc: 'Rich, full-bodied milk with high cream.', price: '$4.20 / L' },
  { img: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80', name: 'Desi Ghee', desc: 'Traditional bilona-churned pure ghee.', price: '$18.00 / 500g' },
  { img: 'https://images.unsplash.com/photo-1631379578550-7038263db1f3?auto=format&fit=crop&w=800&q=80', name: 'Fresh Paneer', desc: 'Soft, fresh cottage cheese, made daily.', price: '$6.00 / 250g' },
  { img: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=800&q=80', name: 'Farm Butter', desc: 'Hand-churned creamy white butter.', price: '$5.50 / 200g' },
  { img: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80', name: 'Greek Yogurt', desc: 'Thick, probiotic-rich natural yogurt.', price: '$4.00 / 400g' },
  { img: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=800&q=80', name: 'Artisan Cheese', desc: 'Aged cheese with rich, nutty flavor.', price: '$12.00 / 250g' },
  { img: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80', name: 'Family Combo', desc: 'Milk + Ghee + Paneer weekly box.', price: '$29.00', highlight: true },
]

export default function Products() {
  useReveal()

  return (
    <section id="products" className="section products-section">
      <div className="container">
        <div className="text-center mb-5 reveal">
          <span className="eyebrow">Our Products</span>
          <h2 className="section-title">Premium <span className="text-gradient">Dairy Collection</span></h2>
          <p className="section-text mx-auto" style={{maxWidth:640}}>Handcrafted dairy products made with traditional methods and modern hygiene standards.</p>
        </div>
        <div className="row g-4">
          {products.map((p, i) => (
            <div className="col-sm-6 col-lg-4 col-xl-3 reveal" key={i}>
              <div className={'product-card' + (p.highlight ? ' highlight' : '')}>
                <div className="p-media"><img src={p.img} alt={p.name} /></div>
                <div className="p-body">
                  <h5>{p.name}</h5>
                  <p>{p.desc}</p>
                  <div className="p-foot">
                    <span className="price">{p.price}</span>
                    <button className="btn btn-cta btn-sm" onClick={() => alert('Added to cart!')}>Buy</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
