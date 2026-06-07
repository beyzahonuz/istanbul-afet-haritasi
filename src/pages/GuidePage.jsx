const guideSteps = [
  {
    icon: '✓',
    number: '01',
    title: 'Deprem Öncesi',
    text: 'Aile afet planı hazırlayın, eşyaları sabitleyin, acil iletişim listesini ve toplanma alanınızı önceden belirleyin.',
  },
  {
    icon: '!',
    number: '02',
    title: 'Deprem Anında',
    text: 'Çök, kapan, tutun davranışını uygulayın. Pencere, balkon, asansör ve merdivenlerden uzak durun.',
  },
  {
    icon: '→',
    number: '03',
    title: 'Deprem Sonrası',
    text: 'Panik yapmadan çevrenizi kontrol edin, gaz ve elektrik risklerine dikkat edin, resmi duyuruları takip edin.',
  },
  {
    icon: '+',
    number: '04',
    title: 'Acil Çanta',
    text: 'Su, dayanıklı gıda, fener, pil, düdük, ilk yardım malzemesi, ilaçlar ve hijyen ürünleri bulundurun.',
  },
  {
    icon: '⌖',
    number: '05',
    title: 'Toplanma Alanına Giderken',
    text: 'Hasarlı yapılardan, enerji hatlarından ve yoğun trafikten uzak durun. Yakın çevrenizin güvenliğini de gözetin.',
  },
]

const checklist = [
  'Aile iletişim planı',
  'Acil çanta',
  'Toplanma alanı bilgisi',
  'Resmi duyuru takibi',
]

function GuidePage() {
  return (
    <main className="page-shell guide-page">
      <section className="guide-hero">
        <div>
          <span className="eyebrow">Afet Bilgisi</span>
          <h1>Depremde Ne Yapılmalı?</h1>
          <p>
            Kısa, anlaşılır ve sunum odaklı bir kontrol rehberi. Güncel ve resmi afet bilgileri
            için AFAD ve yetkili kurumların açıklamalarını takip ediniz.
          </p>
          <a
            className="primary-action compact-action"
            href="https://www.afad.gov.tr/"
            target="_blank"
            rel="noreferrer"
          >
            AFAD Resmi Sitesine Git
          </a>
        </div>

        <aside className="emergency-checklist" aria-label="Acil durum kontrol listesi">
          <h2>Acil Durum Kontrol Listesi</h2>
          {checklist.map((item) => (
            <div className="check-row" key={item}>
              <span>✓</span>
              {item}
            </div>
          ))}
        </aside>
      </section>

      <section className="guide-flow-header">
        <span>5 adımlı hızlı rehber</span>
        <p>Bu bölüm afet anında hızlıca hatırlanabilecek temel güvenlik notlarını sunar.</p>
      </section>

      <section className="guide-timeline" aria-label="Deprem bilgilendirme adımları">
        {guideSteps.map((step, index) => (
          <article className={`guide-step guide-step-${index + 1}`} key={step.number}>
            <div className="step-icon">{step.icon}</div>
            <span>{step.number}</span>
            <h2>{step.title}</h2>
            <p>{step.text}</p>
          </article>
        ))}
      </section>

      <section className="guide-bottom-grid" aria-label="Ek afet notları">
        <article>
          <h2>Öncelik: Güvenli çıkış</h2>
          <p>
            Bina dışına çıkarken merdiven, asansör, cam yüzeyler ve hasarlı yapı çevresi gibi riskli
            noktaları dikkatle değerlendirin.
          </p>
        </article>
        <article>
          <h2>Bilgi kirliliğine dikkat</h2>
          <p>
            Toplanma alanı ve yardım duyuruları için resmi kurumların açıklamalarını takip etmek,
            doğru karar vermeyi kolaylaştırır.
          </p>
        </article>
      </section>
    </main>
  )
}

export default GuidePage
