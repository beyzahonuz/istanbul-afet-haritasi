const fs = require('fs')
const https = require('https')
const path = require('path')

const csvPath = path.resolve(__dirname, '..', 'istanbul_afet_haritasi_veri_seti_osm_clean.csv')
const bbox = {
  minLat: 40.75,
  minLon: 27.95,
  maxLat: 41.65,
  maxLon: 30.05,
}
const bboxQuery = '40.75,27.95,41.65,30.05'
const maxCoastDistanceKm = 1.5
const overpassEndpoints = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
]

const districts = [
  'Adalar',
  'Arnavutköy',
  'Ataşehir',
  'Avcılar',
  'Bağcılar',
  'Bahçelievler',
  'Bakırköy',
  'Başakşehir',
  'Bayrampaşa',
  'Beşiktaş',
  'Beykoz',
  'Beylikdüzü',
  'Beyoğlu',
  'Büyükçekmece',
  'Çatalca',
  'Çekmeköy',
  'Esenler',
  'Esenyurt',
  'Eyüpsultan',
  'Fatih',
  'Gaziosmanpaşa',
  'Güngören',
  'Kadıköy',
  'Kağıthane',
  'Kartal',
  'Küçükçekmece',
  'Maltepe',
  'Pendik',
  'Sancaktepe',
  'Sarıyer',
  'Silivri',
  'Sultanbeyli',
  'Sultangazi',
  'Şile',
  'Şişli',
  'Tuzla',
  'Ümraniye',
  'Üsküdar',
  'Zeytinburnu',
]

const coastalDistricts = new Set([
  'Adalar',
  'Arnavutköy',
  'Avcılar',
  'Bakırköy',
  'Beşiktaş',
  'Beykoz',
  'Beylikdüzü',
  'Beyoğlu',
  'Büyükçekmece',
  'Çatalca',
  'Eyüpsultan',
  'Fatih',
  'Kadıköy',
  'Kartal',
  'Küçükçekmece',
  'Maltepe',
  'Pendik',
  'Sarıyer',
  'Silivri',
  'Şile',
  'Tuzla',
  'Üsküdar',
  'Zeytinburnu',
])

const allowedCategories = new Set([
  'Park',
  'Okul Bahçesi',
  'Açık Spor Alanı',
  'Meydan',
  'Yeşil Alan',
  'Sahil Alanı',
])

const forbiddenCoastDistricts = new Set([
  'Şişli',
  'Başakşehir',
  'Bağcılar',
  'Güngören',
  'Sultangazi',
  'Esenler',
  'Bayrampaşa',
  'Kağıthane',
])

const coastlineQuery = `
[out:json][timeout:180];
way(${bboxQuery})["natural"="coastline"];
out geom;
`

function parseCsvLine(line) {
  const values = []
  let current = ''
  let inQuotes = false

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]
    const nextChar = line[index + 1]

    if (char === '"' && inQuotes && nextChar === '"') {
      current += '"'
      index += 1
      continue
    }

    if (char === '"') {
      inQuotes = !inQuotes
      continue
    }

    if (char === ',' && !inQuotes) {
      values.push(current.trim())
      current = ''
      continue
    }

    current += char
  }

  values.push(current.trim())
  return values
}

function parseCsvRows(csvText) {
  const rows = []
  let currentLine = ''
  let inQuotes = false

  for (let index = 0; index < csvText.length; index += 1) {
    const char = csvText[index]
    const nextChar = csvText[index + 1]

    if (char === '"' && inQuotes && nextChar === '"') {
      currentLine += char + nextChar
      index += 1
      continue
    }

    if (char === '"') {
      inQuotes = !inQuotes
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (currentLine.trim()) {
        rows.push(parseCsvLine(currentLine))
      }

      currentLine = ''

      if (char === '\r' && nextChar === '\n') {
        index += 1
      }

      continue
    }

    currentLine += char
  }

  if (currentLine.trim()) {
    rows.push(parseCsvLine(currentLine))
  }

  return rows
}

function readCsv(filePath) {
  const rows = parseCsvRows(fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, ''))
  const headers = rows[0]

  return rows.slice(1).map((values) =>
    headers.reduce((result, header, index) => {
      result[header] = values[index] || ''
      return result
    }, {}),
  )
}

function requestOverpass(query) {
  return overpassEndpoints.reduce(
    (promise, endpoint) =>
      promise.catch(async () => {
        console.log(`Kıyı doğrulaması için Overpass deneniyor: ${endpoint}`)
        return requestOverpassEndpoint(endpoint, query)
      }),
    Promise.reject(new Error('Overpass endpoint denenmedi.')),
  )
}

function requestOverpassEndpoint(endpoint, query) {
  const body = new URLSearchParams({ data: query }).toString()

  return new Promise((resolve, reject) => {
    const request = https.request(
      endpoint,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'Content-Length': Buffer.byteLength(body),
          'User-Agent': 'ymi314-final-project-osm-validator/1.0',
        },
        timeout: 240000,
      },
      (response) => {
        let data = ''
        response.setEncoding('utf8')
        response.on('data', (chunk) => {
          data += chunk
        })
        response.on('end', () => {
          if (response.statusCode < 200 || response.statusCode >= 300) {
            reject(new Error(`Overpass HTTP ${response.statusCode}`))
            return
          }

          resolve(JSON.parse(data))
        })
      },
    )

    request.on('timeout', () => request.destroy(new Error('Overpass timeout')))
    request.on('error', reject)
    request.write(body)
    request.end()
  })
}

function coastlineSegments(elements) {
  const segments = []

  for (const element of elements) {
    const points = Array.isArray(element.geometry) ? element.geometry : []

    for (let index = 0; index < points.length - 1; index += 1) {
      segments.push([points[index], points[index + 1]])
    }
  }

  return segments
}

function toRadians(value) {
  return (value * Math.PI) / 180
}

function distanceKm(a, b) {
  const earthRadiusKm = 6371
  const dLat = toRadians(b.lat - a.lat)
  const dLon = toRadians(b.lon - a.lon)
  const lat1 = toRadians(a.lat)
  const lat2 = toRadians(b.lat)
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2)

  return 2 * earthRadiusKm * Math.asin(Math.sqrt(h))
}

function distanceToSegmentKm(point, start, end) {
  const latScale = 111.32
  const lonScale = 111.32 * Math.cos(toRadians(point.lat))
  const px = point.lon * lonScale
  const py = point.lat * latScale
  const ax = start.lon * lonScale
  const ay = start.lat * latScale
  const bx = end.lon * lonScale
  const by = end.lat * latScale
  const dx = bx - ax
  const dy = by - ay
  const lengthSq = dx * dx + dy * dy
  const t = lengthSq === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSq))

  return distanceKm(point, {
    lon: (ax + t * dx) / lonScale,
    lat: (ay + t * dy) / latScale,
  })
}

function minCoastDistanceKm(point, segments) {
  return segments.reduce(
    (min, segment) => Math.min(min, distanceToSegmentKm(point, segment[0], segment[1])),
    Number.POSITIVE_INFINITY,
  )
}

function groupCount(rows, field) {
  return rows.reduce((result, row) => {
    result[row[field]] = (result[row[field]] || 0) + 1
    return result
  }, {})
}

function assert(condition, message, errors) {
  if (!condition) {
    errors.push(message)
  }
}

async function main() {
  const rows = readCsv(csvPath)
  const errors = []
  const districtCounts = groupCount(rows, 'district')
  const categoryCounts = groupCount(rows, 'category')

  assert(rows.length >= 120, `Toplam kayıt sayısı 120 altında: ${rows.length}`, errors)
  assert(rows.length <= 160, `Toplam kayıt sayısı 160 üstünde: ${rows.length}`, errors)

  for (const district of districts) {
    assert(districtCounts[district] >= 1, `${district} ilçesi veri setinde yok.`, errors)
  }

  const duplicateKeys = new Set()
  const duplicates = new Set()

  for (const row of rows) {
    const lat = Number.parseFloat(row.latitude)
    const lon = Number.parseFloat(row.longitude)
    const duplicateKey = `${row.name}|${row.latitude}|${row.longitude}`

    assert(row.latitude && row.longitude, `${row.id} koordinat boş.`, errors)
    assert(
      Number.isFinite(lat) &&
        Number.isFinite(lon) &&
        lat >= bbox.minLat &&
        lat <= bbox.maxLat &&
        lon >= bbox.minLon &&
        lon <= bbox.maxLon,
      `${row.id} koordinat İstanbul sınırları dışında: ${row.latitude}, ${row.longitude}`,
      errors,
    )
    assert(allowedCategories.has(row.category), `${row.id} geçersiz kategori: ${row.category}`, errors)
    assert(
      !(row.category === 'Sahil Alanı' && !coastalDistricts.has(row.district)),
      `${row.id} sahil kategorisi kıyı ilçesinde değil: ${row.district}`,
      errors,
    )
    assert(
      !(row.category === 'Sahil Alanı' && forbiddenCoastDistricts.has(row.district)),
      `${row.id} belirgin hatalı sahil ilçesi: ${row.district}`,
      errors,
    )

    if (duplicateKeys.has(duplicateKey)) {
      duplicates.add(duplicateKey)
    }

    duplicateKeys.add(duplicateKey)
  }

  assert(duplicates.size === 0, `Tekrarlı isim + koordinat var: ${[...duplicates].slice(0, 3).join('; ')}`, errors)

  const coastlineData = await requestOverpass(coastlineQuery)
  const segments = coastlineSegments(coastlineData.elements || [])
  const coastRows = rows.filter((row) => row.category === 'Sahil Alanı')

  for (const row of coastRows) {
    const point = {
      lat: Number.parseFloat(row.latitude),
      lon: Number.parseFloat(row.longitude),
    }
    const distance = minCoastDistanceKm(point, segments)

    assert(
      distance <= maxCoastDistanceKm,
      `${row.id} sahil kaydı kıyıdan uzak: ${row.name} (${distance.toFixed(2)} km)`,
      errors,
    )
  }

  console.log(`Toplam kayıt: ${rows.length}`)
  console.log('İlçe dağılımı:')
  console.log(JSON.stringify(districtCounts, null, 2))
  console.log('Kategori dağılımı:')
  console.log(JSON.stringify(categoryCounts, null, 2))
  console.log('Sahil ilçeleri:')
  console.log([...new Set(coastRows.map((row) => row.district))].sort((a, b) => a.localeCompare(b, 'tr')).join(', ') || 'Yok')

  if (errors.length > 0) {
    console.error('Doğrulama hataları:')
    for (const error of errors) {
      console.error(`- ${error}`)
    }
    process.exitCode = 1
    return
  }

  console.log('Tüm doğrulamalar başarılı.')
}

main().catch((error) => {
  console.error(error?.stack || error?.message || String(error) || 'Bilinmeyen doğrulama hatası.')
  process.exitCode = 1
})
