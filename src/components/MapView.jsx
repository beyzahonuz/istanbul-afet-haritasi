import L from 'leaflet'
import { useEffect } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import LocationPopup from './LocationPopup'

const ISTANBUL_CENTER = [41.0082, 28.9784]
const DEFAULT_ZOOM = 11

const gatheringIcon = L.divIcon({
  className: '',
  html: '<span class="gathering-marker" aria-hidden="true"><span></span></span>',
  iconAnchor: [17, 34],
  popupAnchor: [0, -32],
})

function MapBounds({ locations }) {
  const map = useMap()

  useEffect(() => {
    if (locations.length === 0 || locations.length >= 8) {
      map.setView(ISTANBUL_CENTER, DEFAULT_ZOOM)
      return
    }

    const bounds = L.latLngBounds(
      locations.map((location) => [location.latitude, location.longitude]),
    )

    map.fitBounds(bounds, {
      maxZoom: 15,
      padding: [34, 34],
    })
  }, [locations, map])

  return null
}

function MapView({ locations }) {
  return (
    <section className="map-card" aria-label="İstanbul açık alanlar haritası">
      {locations.length === 0 && (
        <div className="empty-state">Seçili filtrelerle eşleşen lokasyon bulunamadı.</div>
      )}

      <MapContainer
        center={ISTANBUL_CENTER}
        className="map-container"
        scrollWheelZoom
        zoom={DEFAULT_ZOOM}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapBounds locations={locations} />

        {locations.map((location) => (
          <Marker
            icon={gatheringIcon}
            key={location.id}
            position={[location.latitude, location.longitude]}
            title={location.name}
          >
            <Popup maxWidth={340}>
              <LocationPopup location={location} />
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </section>
  )
}

export default MapView
