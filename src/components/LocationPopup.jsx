import { useState } from 'react'
import { categoryMedia } from '../services/categoryMedia'

function isYouTubeUrl(url) {
  return /youtube\.com|youtu\.be/i.test(url)
}

function isVideoUrl(url) {
  return /\.(mp4|ogg|webm)(\?.*)?$/i.test(url)
}

function getPopupMediaUrl(location) {
  return location.mediaUrl?.trim() || categoryMedia[location.category] || ''
}

function LocationPopup({ location }) {
  const [imageFailed, setImageFailed] = useState(false)
  const mediaUrl = getPopupMediaUrl(location)
  const originalMediaUrl = location.mediaUrl?.trim()
  const shouldShowImage = mediaUrl && !isYouTubeUrl(mediaUrl) && !isVideoUrl(mediaUrl)
  const shouldShowMediaLink = originalMediaUrl && !shouldShowImage
  const capacityText =
    location.capacity && location.capacity !== 'Bilinmiyor'
      ? `${location.capacity} kişi tahmini`
      : 'Bilinmiyor'

  return (
    <article className="location-popup">
      <div>
        <h3>{location.name}</h3>
        <div className="popup-place">
          {location.district} / {location.neighborhood}
        </div>
      </div>

      {shouldShowImage && !imageFailed && (
        <img
          className="popup-media"
          src={mediaUrl}
          alt={location.name}
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      )}

      {shouldShowImage && imageFailed && (
        <div className="popup-media-fallback">Görsel yüklenemedi</div>
      )}

      {shouldShowMediaLink && (
        <a className="popup-link" href={originalMediaUrl} target="_blank" rel="noreferrer">
          Video / medya bağlantısını aç
        </a>
      )}

      <div className="popup-details">
        {location.description && <p>{location.description}</p>}
        <p>
          <strong>Kategori:</strong> {location.category || 'Belirtilmemiş'}
        </p>
        <p>
          <strong>Kapasite:</strong> {capacityText}
        </p>
      </div>
    </article>
  )
}

export default LocationPopup
