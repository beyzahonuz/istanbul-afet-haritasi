import { useEffect, useMemo, useState } from 'react'
import FilterPanel from '../components/FilterPanel'
import MapView from '../components/MapView'
import { getLocations } from '../services/sheetService'

const initialFilters = {
  district: '',
  category: '',
  search: '',
}

function getUniqueOptions(locations, field) {
  return [...new Set(locations.map((location) => location[field]).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, 'tr'),
  )
}

function matchesSearch(location, searchValue) {
  if (!searchValue.trim()) {
    return true
  }

  const searchTarget = [
    location.name,
    location.district,
    location.neighborhood,
    location.description,
  ]
    .join(' ')
    .toLocaleLowerCase('tr')

  return searchTarget.includes(searchValue.toLocaleLowerCase('tr'))
}

function MapPage() {
  const [filters, setFilters] = useState(initialFilters)
  const [locations, setLocations] = useState([])
  const [dataMessage, setDataMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    async function loadLocations() {
      setIsLoading(true)
      const result = await getLocations()

      if (!isMounted) {
        return
      }

      setLocations(result.locations)
      setDataMessage(result.message)
      setIsLoading(false)
    }

    loadLocations()

    return () => {
      isMounted = false
    }
  }, [])

  const districts = useMemo(() => getUniqueOptions(locations, 'district'), [locations])
  const categories = useMemo(() => getUniqueOptions(locations, 'category'), [locations])

  const filteredLocations = useMemo(() => {
    return locations.filter((location) => {
      const districtMatches = !filters.district || location.district === filters.district
      const categoryMatches = !filters.category || location.category === filters.category

      return districtMatches && categoryMatches && matchesSearch(location, filters.search)
    })
  }, [filters, locations])

  function updateFilter(field, value) {
    setFilters((currentFilters) => ({
      ...currentFilters,
      [field]: value,
    }))
  }

  function clearFilters() {
    setFilters(initialFilters)
  }

  return (
    <main className="page-shell map-page">
      <section className="page-heading">
        <h1>İstanbul Afet Sonrası Açık Alanlar Haritası</h1>
        <p>
          Bu harita, İstanbul genelindeki park, okul bahçesi, spor alanı, meydan, yeşil alan ve
          sahil kayıtlarını dengeli ve filtrelenebilir biçimde göstermeyi amaçlar.
        </p>
        {dataMessage && <div className="data-message" role="alert">{dataMessage}</div>}
      </section>

      <section className="map-workspace" aria-label="Harita ve filtre paneli">
        <FilterPanel
          categories={categories}
          districts={districts}
          filteredCount={isLoading ? 0 : filteredLocations.length}
          filters={filters}
          onClear={clearFilters}
          onFilterChange={updateFilter}
          totalCount={isLoading ? 0 : locations.length}
        />

        <div className="map-area">
          {isLoading && <div className="map-loading">Veri yükleniyor...</div>}
          {!isLoading && <MapView locations={filteredLocations} />}
        </div>
      </section>
    </main>
  )
}

export default MapPage
