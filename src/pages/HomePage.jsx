import { Link } from 'react-router-dom'
import heroImage from '../assets/istanbul-safe-area-hero.png'

const featureCards = [
  {
    title: 'Toplanma Alanları',
    text: 'İstanbul genelindeki kayıtları harita üzerinde sade ve anlaşılır şekilde inceleyin.',
    to: '/map',
  },
  {
    title: 'Afet Bilgisi',
    text: 'Deprem öncesinde, anında ve sonrasında izlenebilecek temel güvenlik adımlarını inceleyin.',
    to: '/guide',
  },
  {
    title: 'Son Depremler',
    text: 'Türkiye ve yakın çevresindeki güncel deprem kayıtlarını AFAD üzerinden inceleyin.',
    href: 'https://deprem.afad.gov.tr/last-earthquakes.html',
  },
]

const usageSteps = [
  {
    number: '01',
    title: 'İlçeni Seç',
    text: 'Harita üzerindeki filtrelerden ilçe veya kategori seçimi yap.',
  },
  {
    number: '02',
    title: 'Noktaları İncele',
    text: 'Haritadaki noktaya tıklayarak konum, kategori ve kapasite bilgilerini görüntüle.',
  },
  {
    number: '03',
    title: 'Resmi Kaynakları Kontrol Et',
    text: 'Güncel doğrulama için e-Devlet ve AFAD kaynaklarını kontrol et.',
  },
]

function HomePage() {
  return (
    <main>
      <section
        className="home-hero"
        style={{ '--home-hero-image': `url(${heroImage})` }}
      >
        <div className="hero-panel">
          <span className="eyebrow">İstanbul için afet hazırlık haritası</span>
          <h1>İstanbul Deprem Toplanma Alanları Haritası</h1>
          <p>
            İstanbul genelindeki açık alanları harita üzerinde görüntüleyin, ilçeye göre filtreleyin
            ve yakınınızdaki noktaların ayrıntılarını inceleyin.
          </p>
          <div className="hero-actions">
            <Link className="primary-action" to="/map">
              Haritayı Gör
            </Link>
            <a
              className="secondary-action"
              href="https://www.afad.gov.tr/"
              target="_blank"
              rel="noreferrer"
            >
              AFAD Resmi Sitesi
            </a>
          </div>
        </div>
      </section>

      <section className="feature-section" aria-label="Öne çıkan özellikler">
        {featureCards.map((card) =>
          card.href ? (
            <a
              className="feature-card feature-card-link"
              href={card.href}
              key={card.title}
              target="_blank"
              rel="noreferrer"
            >
              <h2>{card.title}</h2>
              <p>{card.text}</p>
            </a>
          ) : (
            <Link className="feature-card feature-card-link" key={card.title} to={card.to}>
              <h2>{card.title}</h2>
              <p>{card.text}</p>
            </Link>
          ),
        )}
      </section>

      <section className="usage-section" aria-labelledby="usage-title">
        <div className="usage-heading">
          <span className="eyebrow">Haritayı kullanma rehberi</span>
          <h2 id="usage-title">Nasıl Kullanılır?</h2>
          <p>
            Haritadaki kayıtları birkaç filtreyle daraltın, detayları bilgi penceresinde inceleyin ve
            resmi bilgi ihtiyacı için yetkili kaynaklara başvurun.
          </p>
        </div>

        <div className="usage-steps">
          {usageSteps.map((step) => (
            <article className="usage-step" key={step.number}>
              <span>{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default HomePage
