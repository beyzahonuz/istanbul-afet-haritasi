import aboutImage from '../assets/category-square.png'

const aboutBlocks = [
  {
    title: 'Projenin Amacı',
    text: 'Deprem sonrası toplanma alanı bilgisini harita, filtre ve bilgi pencereleriyle daha anlaşılır biçimde sunmak.',
  },
  {
    title: 'Kullanıcılar Ne Yapabilir?',
    text: 'İlçe, kategori ve arama filtrelerini kullanabilir; lokasyonların mahalle, açıklama ve tahmini kapasite bilgilerini görebilir.',
  },
  {
    title: 'Sosyal Fayda',
    text: 'Afet farkındalığını artıran, şehir ölçeğinde daha hızlı karar vermeyi destekleyen bir harita deneyimi sunar.',
  },
  {
    title: 'Doğrulama Notu',
    text: 'Kayıtların güncelliği ve doğruluğu için yetkili kurumların güncel duyuruları kontrol edilmelidir.',
  },
]

function AboutPage() {
  return (
    <main className="page-shell about-page">
      <section className="about-hero">
        <div>
          <h1>İstanbul Açık Alanlar Haritası neden hazırlandı?</h1>
          <p>
            Bu uygulama, afet sonrası yönlendirme farkındalığı için toplanma alanı bilgisini daha
            erişilebilir, okunabilir ve harita üzerinde hızlı incelenebilir hale getirir.
          </p>
        </div>
        <div className="about-photo">
          <img
            src={aboutImage}
            alt="Modern İstanbul kamusal alan görünümü"
          />
          <div className="about-photo-caption">
            <strong>39 ilçe</strong>
            <span>İlçe bazlı arama ve harita üzerinde hızlı inceleme deneyimi</span>
          </div>
        </div>
      </section>

      <section className="about-layout" aria-label="Proje açıklamaları">
        <article className="about-lead">
          <h2>Harita, filtre ve farkındalık tek arada</h2>
          <p>
            Proje, İstanbul ilçelerindeki açık alanları görselleştirir. Amaç, önemli konum bilgilerini
            kalabalık listeler yerine okunabilir ve filtrelenebilir bir harita deneyimine dönüştürmektir.
          </p>
          <div className="about-mini-stats" aria-label="Proje özet değerleri">
            <span>İlçe bazlı keşif</span>
            <span>Harita üzerinde inceleme</span>
            <span>Resmi kaynak doğrulaması</span>
          </div>
        </article>

        <div className="about-stack">
          {aboutBlocks.map((block, index) => (
            <article key={block.title}>
              <span className="about-line">{String(index + 1).padStart(2, '0')}</span>
              <h3>{block.title}</h3>
              <p>{block.text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default AboutPage
