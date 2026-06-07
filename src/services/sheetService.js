import localCsvText from '../../istanbul_afet_haritasi_veri_seti_osm_clean.csv?raw'
import { categoryMedia, estimatedCapacityByCategory } from './categoryMedia'

const REQUIRED_COLUMNS = [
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

function parseCoordinate(value) {
  const coordinate = Number.parseFloat(String(value || '').trim().replace(',', '.'))
  return Number.isFinite(coordinate) ? coordinate : null
}

function resolveCapacity(category, value) {
  const parsedValue = Number.parseInt(value, 10)

  if (Number.isFinite(parsedValue) && parsedValue > 0) {
    return parsedValue
  }

  return estimatedCapacityByCategory[category] || 300
}

function normalizeLocation(row, index) {
  const latitude = parseCoordinate(row.latitude)
  const longitude = parseCoordinate(row.longitude)

  if (
    latitude === null ||
    longitude === null ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null
  }

  const category = row.category || 'Yeşil Alan'

  return {
    id: row.id || `${row.name || 'location'}-${index}`,
    name: row.name || 'İsimsiz açık alan',
    district: row.district || '',
    neighborhood: row.neighborhood || '',
    description: row.description || '',
    category,
    latitude,
    longitude,
    capacity: resolveCapacity(category, row.capacity),
    mediaUrl: row.mediaUrl || categoryMedia[category] || '',
    sourceUrl: row.sourceUrl || '',
  }
}

export function parseLocationsCsv(csvText) {
  const rows = parseCsvRows(csvText.replace(/^\uFEFF/, ''))

  if (rows.length < 2) {
    return []
  }

  const headers = rows[0].map((header) => header.trim())
  const headerSet = new Set(headers)
  const missingColumns = REQUIRED_COLUMNS.filter((column) => !headerSet.has(column))

  if (missingColumns.length > 0) {
    throw new Error(`CSV kolonları eksik: ${missingColumns.join(', ')}`)
  }

  return rows
    .slice(1)
    .map((values, index) => {
      const row = headers.reduce((result, header, headerIndex) => {
        result[header] = values[headerIndex] || ''
        return result
      }, {})

      return normalizeLocation(row, index)
    })
    .filter(Boolean)
}

export async function getLocations() {
  try {
    const locations = parseLocationsCsv(localCsvText)

    return {
      locations,
      message: locations.length > 0 ? '' : 'Haritada gösterilecek geçerli kayıt bulunamadı.',
    }
  } catch (error) {
    return {
      locations: [],
      message: `Harita verileri yüklenemedi (${error.message}). Lütfen daha sonra tekrar deneyin.`,
    }
  }
}
