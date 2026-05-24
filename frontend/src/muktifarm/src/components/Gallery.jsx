import { useReveal } from '../hooks/useReveal'

const images = [
  'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1517722014278-c256a91a6fba?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1560713781-d4cfb7c4ec5b?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1559561853-08451507cbe7?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1529565788764-46b8b1cf9092?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80',
]

export default function Gallery({ openLightbox }) {
  useReveal()

  return (
    <section id="gallery" className="section gallery-section">
      <div className="container">
        <div className="text-center mb-5 reveal">
          <span className="eyebrow">Gallery</span>
          <h2 className="section-title">Inside Our <span className="text-gradient">Green Farm</span></h2>
        </div>
        <div className="masonry">
          {images.map((src, i) => (
            <div className="m-item reveal" key={i} onClick={() => openLightbox(src)}>
              <img src={src} alt="" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
