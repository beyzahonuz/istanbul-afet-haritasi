const fs = require('fs')
const https = require('https')
const path = require('path')

const outputPath = path.resolve(__dirname, '..', 'istanbul_afet_haritasi_veri_seti_osm_clean.csv')
const bbox = '40.75,27.95,41.65,30.05'
const overpassEndpoints = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
]
const minRecords = 120
const targetRecords = 150
const maxRecordsPerDistrict = 4
const maxCoastDistanceKm = 1.5
const namedCoastDistanceKm = 0.5

const csvColumns = [
  'id',
  'name',
  'district',
  'neighborhood',
  'description',
  'category',
  'latitude',
  'longitude',
  'capacity',
  'mediaUrl',
  'sourceUrl',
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

const districtSet = new Set(districts)

const districtAliases = new Map([
  ['Kâğıthane', 'Kağıthane'],
  ['Kağithane', 'Kağıthane'],
])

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

const capacityByCategory = {
  Park: 300,
  'Okul Bahçesi': 250,
  'Açık Spor Alanı': 200,
  Meydan: 500,
  'Yeşil Alan': 250,
  'Sahil Alanı': 700,
}

const categoryPriority = [
  'Park',
  'Okul Bahçesi',
  'Açık Spor Alanı',
  'Yeşil Alan',
  'Meydan',
  'Sahil Alanı',
]

const categoryTargets = {
  Park: 32,
  'Okul Bahçesi': 32,
  'Açık Spor Alanı': 28,
  'Yeşil Alan': 24,
  Meydan: 16,
  'Sahil Alanı': 18,
}

const districtQuery = `
[out:json][timeout:180];
relation(${bbox})["boundary"="administrative"]["admin_level"="6"];
out geom;
`

const featureQuery = `
[out:json][timeout:180];
(
  nwr(${bbox})["amenity"="school"];
  nwr(${bbox})["leisure"="park"];
  nwr(${bbox})["leisure"="pitch"];
  nwr(${bbox})["leisure"="sports_centre"];
  nwr(${bbox})["place"="square"];
  nwr(${bbox})["leisure"="garden"];
  nwr(${bbox})["landuse"="grass"];
  nwr(${bbox})["natural"="grassland"];
  nwr(${bbox})["natural"="beach"];
);
out tags center 50000;
`

const coastlineQuery = `
[out:json][timeout:180];
way(${bbox})["natural"="coastline"];
out geom;
`

function postOverpass(query) {
  return overpassEndpoints.reduce(
    (promise, endpoint) =>
      promise.catch(async () => {
        console.log(`Overpass endpoint deneniyor: ${endpoint}`)
        return postOverpassEndpoint(endpoint, query)
      }),
    Promise.reject(new Error('Overpass endpoint denenmedi.')),
  )
}

function postOverpassEndpoint(endpoint, query) {
  const body = new URLSearchParams({ data: query }).toString()

  return new Promise((resolve, reject) => {
    const request = https.request(
      endpoint,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'Content-Length': Buffer.byteLength(body),
          'User-Agent': 'ymi314-final-project-osm-generator/1.0',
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
            reject(new Error(`Overpass HTTP ${response.statusCode}: ${data.slice(0, 180)}`))
            return
          }

          try {
            resolve(JSON.parse(data))
          } catch (error) {
            reject(new Error(`Overpass JSON okunamadı: ${error.message}`))
          }
        })
      },
    )

    request.on('timeout', () => {
      request.destroy(new Error('Overpass isteği zaman aşımına uğradı.'))
    })
    request.on('error', reject)
    request.write(body)
    request.end()
  })
}

function getElementCoordinate(element) {
  if (Number.isFinite(element.lat) && Number.isFinite(element.lon)) {
    return { lat: element.lat, lon: element.lon }
  }

  if (element.center && Number.isFinite(element.center.lat) && Number.isFinite(element.center.lon)) {
    return { lat: element.center.lat, lon: element.center.lon }
  }

  return null
}

function getElementName(element) {
  const tags = element.tags || {}
  return (
    tags.name ||
    tags['name:tr'] ||
    tags.official_name ||
    tags['official_name:tr'] ||
    tags.short_name ||
    ''
  ).trim()
}

function getNeighborhood(tags) {
  return (
    tags['addr:neighbourhood'] ||
    tags['addr:suburb'] ||
    tags['addr:quarter'] ||
    tags.neighbourhood ||
    tags.suburb ||
    'Belirtilmedi'
  )
}

function normalizeRing(points) {
  return points
    .filter((point) => Number.isFinite(point.lat) && Number.isFinite(point.lon))
    .map((point) => [point.lon, point.lat])
}

function relationToPolygons(relation) {
  const ways = (relation.members || [])
    .filter((member) => member.type === 'way' && member.role === 'outer' && Array.isArray(member.geometry))
    .map((member) => normalizeRing(member.geometry))
    .filter((ring) => ring.length >= 2)

  const polygons = []

  while (ways.length > 0) {
    let ring = ways.shift()
    let changed = true

    while (changed) {
      changed = false
      const first = ring[0]
      const last = ring[ring.length - 1]

      for (let index = 0; index < ways.length; index += 1) {
        const next = ways[index]
        const nextFirst = next[0]
        const nextLast = next[next.length - 1]

        if (samePoint(last, nextFirst)) {
          ring = ring.concat(next.slice(1))
        } else if (samePoint(last, nextLast)) {
          ring = ring.concat(next.slice(0, -1).reverse())
        } else if (samePoint(first, nextLast)) {
          ring = next.slice(0, -1).concat(ring)
        } else if (samePoint(first, nextFirst)) {
          ring = next.slice(1).reverse().concat(ring)
        } else {
          continue
        }

        ways.splice(index, 1)
        changed = true
        break
      }
    }

    if (ring.length >= 3) {
      polygons.push(ring)
    }
  }

  return polygons
}

function samePoint(a, b) {
  return a && b && Math.abs(a[0] - b[0]) < 0.0000001 && Math.abs(a[1] - b[1]) < 0.0000001
}

function pointInRing(point, ring) {
  let inside = false
  const x = point.lon
  const y = point.lat

  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const xi = ring[i][0]
    const yi = ring[i][1]
    const xj = ring[j][0]
    const yj = ring[j][1]
    const intersects = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi

    if (intersects) {
      inside = !inside
    }
  }

  return inside
}

function buildDistricts(elements) {
  return elements
    .map((element) => ({
      ...element,
      canonicalName: districtAliases.get(element.tags?.name) || element.tags?.name,
    }))
    .filter((element) => element.type === 'relation' && districtSet.has(element.canonicalName))
    .map((element) => ({
      name: element.canonicalName,
      polygons: relationToPolygons(element),
    }))
    .filter((district) => district.polygons.length > 0)
}

function findDistrict(point, districtPolygons) {
  const district = districtPolygons.find((item) => item.polygons.some((ring) => pointInRing(point, ring)))
  return district?.name || ''
}

function coastlineSegments(elements) {
  const segments = []

  for (const element of elements) {
    if (!Array.isArray(element.geometry)) {
      continue
    }

    const points = element.geometry.filter((point) => Number.isFinite(point.lat) && Number.isFinite(point.lon))

    for (let index = 0; index < points.length - 1; index += 1) {
      segments.push([points[index], points[index + 1]])
    }
  }

  return segments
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

function toRadians(value) {
  return (value * Math.PI) / 180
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
  const closest = {
    lon: (ax + t * dx) / lonScale,
    lat: (ay + t * dy) / latScale,
  }

  return distanceKm(point, closest)
}

function minCoastDistanceKm(point, segments) {
  if (segments.length === 0) {
    return Number.POSITIVE_INFINITY
  }

  return segments.reduce(
    (min, segment) => Math.min(min, distanceToSegmentKm(point, segment[0], segment[1])),
    Number.POSITIVE_INFINITY,
  )
}

function hasCoastSignal(tags, name) {
  const text = [
    name,
    tags.name,
    tags.alt_name,
    tags.description,
    tags['name:tr'],
  ]
    .filter(Boolean)
    .join(' ')
    .toLocaleLowerCase('tr')

  return ['sahil', 'plaj', 'kıyı', 'kiyi', 'beach', 'coast', 'deniz'].some((keyword) => text.includes(keyword))
}

function isTrustedCoastArea(tags, district, point, coastSegments, name) {
  if (!coastalDistricts.has(district)) {
    return false
  }

  const coastDistance = minCoastDistanceKm(point, coastSegments)

  if (tags.natural === 'beach') {
    return coastDistance <= maxCoastDistanceKm
  }

  const eligibleOpenArea =
    tags.leisure === 'park' ||
    tags.leisure === 'garden' ||
    tags.landuse === 'grass' ||
    tags.natural === 'grassland' ||
    tags.place === 'square'

  return eligibleOpenArea && coastDistance <= namedCoastDistanceKm && hasCoastSignal(tags, name)
}

function getCategory(tags, district, point, coastSegments, name) {
  if (isTrustedCoastArea(tags, district, point, coastSegments, name)) {
    return 'Sahil Alanı'
  }

  if (tags.amenity === 'school') {
    return 'Okul Bahçesi'
  }

  if (tags.leisure === 'park') {
    return 'Park'
  }

  if (tags.leisure === 'pitch' || tags.leisure === 'sports_centre') {
    return 'Açık Spor Alanı'
  }

  if (tags.place === 'square') {
    return 'Meydan'
  }

  if (tags.leisure === 'garden' || tags.landuse === 'grass' || tags.natural === 'grassland') {
    return 'Yeşil Alan'
  }

  return ''
}

function categoryLabel(category) {
  return {
    Park: 'park',
    'Okul Bahçesi': 'okul bahçesi',
    'Açık Spor Alanı': 'açık spor alanı',
    Meydan: 'meydan',
    'Yeşil Alan': 'yeşil alan',
    'Sahil Alanı': 'sahil alanı',
  }[category]
}

function normalizeFeature(element, districtPolygons, coastSegments) {
  const tags = element.tags || {}
  const point = getElementCoordinate(element)
  const name = getElementName(element)

  if (!point || !name) {
    return null
  }

  const district = findDistrict(point, districtPolygons)

  if (!district) {
    return null
  }

  const category = getCategory(tags, district, point, coastSegments, name)

  if (!category) {
    return null
  }

  const neighborhood = getNeighborhood(tags)
  const label = categoryLabel(category)

  return {
    sourceKey: `${element.type}/${element.id}`,
    name,
    district,
    neighborhood,
    description: `${district} ilçesinde ${neighborhood} bölgesinde yer alan ${label} türündeki örnek güvenli alan kaydı.`,
    category,
    latitude: point.lat,
    longitude: point.lon,
    capacity: capacityByCategory[category],
    mediaUrl: '',
    sourceUrl: `https://www.openstreetmap.org/${element.type}/${element.id}`,
  }
}

function qualityScore(record) {
  let score = 0

  if (record.neighborhood !== 'Belirtilmedi') {
    score += 2
  }

  if (record.name.length >= 5) {
    score += 1
  }

  score += categoryPriority.length - categoryPriority.indexOf(record.category)
  return score
}

function selectBalancedRecords(records) {
  const unique = new Map()

  for (const record of records) {
    const duplicateKey = `${record.name.toLocaleLowerCase('tr')}|${record.latitude.toFixed(6)}|${record.longitude.toFixed(6)}`

    if (!unique.has(duplicateKey) || qualityScore(record) > qualityScore(unique.get(duplicateKey))) {
      unique.set(duplicateKey, record)
    }
  }

  const byDistrict = new Map(districts.map((district) => [district, []]))

  for (const record of unique.values()) {
    byDistrict.get(record.district)?.push(record)
  }

  for (const items of byDistrict.values()) {
    items.sort(
      (a, b) =>
        qualityScore(b) - qualityScore(a) ||
        categoryPriority.indexOf(a.category) - categoryPriority.indexOf(b.category) ||
        a.name.localeCompare(b.name, 'tr'),
    )
  }

  const selected = []
  const selectedKeys = new Set()
  const selectedByDistrict = new Map(districts.map((district) => [district, []]))
  const selectedCategoryCounts = Object.fromEntries(categoryPriority.map((category) => [category, 0]))

  function addRecord(record) {
    selected.push(record)
    selectedKeys.add(record.sourceKey)
    selectedByDistrict.get(record.district).push(record)
    selectedCategoryCounts[record.category] = (selectedCategoryCounts[record.category] || 0) + 1
  }

  function categoryNeed(category) {
    return (categoryTargets[category] || 0) - (selectedCategoryCounts[category] || 0)
  }

  function pickBestRecord(district) {
    const districtSelected = selectedByDistrict.get(district)
    const usedCategories = new Set(districtSelected.map((record) => record.category))
    const candidates = byDistrict.get(district)?.filter((record) => !selectedKeys.has(record.sourceKey)) || []

    if (candidates.length === 0) {
      return null
    }

    return candidates
      .map((record) => {
        const diversityBonus = usedCategories.has(record.category) ? 0 : 100
        const needBonus = Math.max(0, categoryNeed(record.category)) * 10
        const rareCategoryBonus = ['Meydan', 'Sahil Alanı', 'Açık Spor Alanı', 'Yeşil Alan'].includes(record.category)
          ? 25
          : 0

        return {
          record,
          score: diversityBonus + needBonus + rareCategoryBonus + qualityScore(record),
        }
      })
      .sort(
        (a, b) =>
          b.score - a.score ||
          categoryPriority.indexOf(a.record.category) - categoryPriority.indexOf(b.record.category) ||
          a.record.name.localeCompare(b.record.name, 'tr'),
      )[0].record
  }

  for (const district of districts) {
    const first = pickBestRecord(district)

    if (!first) {
      throw new Error(`${district} için gerçek OSM kaydı bulunamadı.`)
    }

    addRecord(first)
  }

  for (let round = 2; round <= maxRecordsPerDistrict; round += 1) {
    for (const district of districts) {
      if (selected.length >= targetRecords) {
        break
      }

      const currentDistrictCount = selected.filter((record) => record.district === district).length

      if (currentDistrictCount >= round) {
        continue
      }

      const next = pickBestRecord(district)

      if (next) {
        addRecord(next)
      }
    }
  }

  if (selected.length < minRecords) {
    throw new Error(`Dengeli veri seti için yeterli kayıt bulunamadı (${selected.length}).`)
  }

  return selected
    .slice(0, targetRecords)
    .sort((a, b) => a.district.localeCompare(b.district, 'tr') || a.category.localeCompare(b.category, 'tr') || a.name.localeCompare(b.name, 'tr'))
    .map((record, index) => ({
      id: index + 1,
      ...record,
      latitude: record.latitude.toFixed(6),
      longitude: record.longitude.toFixed(6),
    }))
}

function csvEscape(value) {
  const text = String(value ?? '')

  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }

  return text
}

function toCsv(records) {
  const lines = [csvColumns.join(',')]

  for (const record of records) {
    lines.push(csvColumns.map((column) => csvEscape(record[column])).join(','))
  }

  return `\uFEFF${lines.join('\n')}\n`
}

function writeDataset(records) {
  fs.writeFileSync(outputPath, toCsv(records), 'utf8')
  return outputPath
}

async function main() {
  try {
    console.log('İlçe sınırları alınıyor...')
    const districtData = await postOverpass(districtQuery)
    const districtPolygons = buildDistricts(districtData.elements || [])

    if (districtPolygons.length !== districts.length) {
      throw new Error(`39 ilçe sınırı bekleniyordu, ${districtPolygons.length} bulundu.`)
    }

    console.log('Kıyı çizgisi alınıyor...')
    const coastlineData = await postOverpass(coastlineQuery)
    const coastSegments = coastlineSegments(coastlineData.elements || [])

    console.log('OSM açık alan kayıtları alınıyor...')
    const featureData = await postOverpass(featureQuery)
    const normalized = (featureData.elements || [])
      .map((element) => normalizeFeature(element, districtPolygons, coastSegments))
      .filter(Boolean)

    const records = selectBalancedRecords(normalized)
    writeDataset(records)
    console.log(`${records.length} kayıt oluşturuldu.`)
  } catch (error) {
    console.error(`Veri seti üretilemedi: ${error.message}`)
    process.exitCode = 1
  }
}

main()
