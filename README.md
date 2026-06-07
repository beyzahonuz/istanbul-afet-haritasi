# İstanbul Afet Sonrası Açık Alanlar Haritası

Bu proje, İstanbul genelindeki açık/kamusal alan kayıtlarını OpenStreetMap verilerinden yararlanarak harita üzerinde göstermeyi amaçlayan React + Vite tabanlı bir web uygulamasıdır.

Uygulama; park, okul bahçesi, açık spor alanı, meydan, yeşil alan ve sahil alanı gibi kategorilerdeki konumları interaktif harita üzerinde gösterir. Kullanıcılar ilçe, kategori ve metin araması ile kayıtları filtreleyebilir.

> Bu proje eğitim/final ödevi kapsamında hazırlanmıştır. Resmi afet duyurusu veya resmi toplanma alanı sorgulama hizmeti yerine geçmez. Resmi ve güncel bilgiler için AFAD, e-Devlet ve ilgili yerel yönetim kaynakları kontrol edilmelidir.

**Bu proje OpenStreetMap üzerindeki açık/kamusal alan kayıtlarıyla hazırlanmış eğitim/final projesidir. Resmi afet/toplanma alanı bilgisi yerine geçmez.**

## Özellikler

- İstanbul merkezli Leaflet/OpenStreetMap haritası
- İlçe, kategori ve metin araması
- 39 ilçeyi kapsayan dengeli CSV veri seti
- Kategoriye göre popup görselleri
- Dark / light mode
- Hakkında ve Afet Bilgisi sayfaları
- Responsive tasarım

## Veri Seti

Uygulamanın kullandığı aktif veri dosyası:

```text
istanbul_afet_haritasi_veri_seti_osm_clean.csv
```

Veri seti OpenStreetMap / Overpass API üzerinden üretilmiş ve kalite kontrollerinden geçirilmiştir.

Veri setinde bulunan kolonlar:

```text
id,name,district,neighborhood,description,category,latitude,longitude,capacity,mediaUrl,sourceUrl
```

Desteklenen kategoriler:

- Park
- Okul Bahçesi
- Açık Spor Alanı
- Meydan
- Yeşil Alan
- Sahil Alanı

Veri seti 39 İstanbul ilçesini kapsayacak şekilde dengelenmiştir. Sahil Alanı kategorisi için ek kontroller uygulanmış; iç ilçelerde sahil kaydı oluşmaması ve sahil kayıtlarının kıyıya yakın olması hedeflenmiştir.

> Not: Haritada gösterilen noktalar resmi afet toplanma alanları değildir. Kayıtlar OpenStreetMap kategorilerine göre seçilmiş açık/kamusal alanlardır. Bu alanların afet sonrası kullanıma uygunluğu ve güvenliği proje kapsamında doğrulanmamıştır.

## Kurulum

```bash
npm install
```

## Çalıştırma

```bash
npm run dev
```

`npm run dev` komutundan sonra terminalde görünen `Local` adresini açın. Örnek: `http://localhost:5173/`

Port numarası bilgisayara göre değişebilir. Vite eğer `5173` portu doluysa `5174` veya başka bir port kullanabilir.

## Build

```bash
npm run build
```

## Veri Üretme

Hazır veri dosyası projeye dahil olduğu için uygulamayı çalıştırmak için yeniden veri üretmek gerekmez.

Veri setini yeniden üretmek isteyen geliştiriciler şu komutu kullanabilir:

```bash
node scripts/generateLocations.cjs
```

Bu script OpenStreetMap / Overpass API üzerinden kayıtları çeker, kategori eşleştirmesi yapar ve temiz CSV çıktısı üretir.

## Veri Doğrulama

Veri setini kontrol etmek için:

```bash
node scripts/validateLocations.cjs
```

Doğrulama kontrolleri:

- 39 ilçenin tamamı var mı?
- Toplam kayıt sayısı beklenen aralıkta mı?
- Koordinatlar boş mu?
- Koordinatlar İstanbul sınırları içinde mi?
- Kategoriler izin verilen kategorilerden biri mi?
- Sahil kayıtları yalnızca kıyı ilçelerde mi?
- Sahil kayıtları kıyıya yakın mı?
- Tekrar eden kayıt var mı?

## Kullanılan Teknolojiler

- React
- Vite
- Leaflet.js
- OpenStreetMap
- CSV veri seti
- JavaScript

## Resmi Bilgi Notu

Bu çalışma eğitim amaçlıdır. Resmi afet toplanma alanı bilgisi, acil durum duyuruları ve güncel yönlendirmeler için AFAD, e-Devlet ve ilgili kamu kurumlarının açıklamaları takip edilmelidir.
