/** Build URL for staff profile photos served by the API */
export function staffPhotoUrl(path) {
  if (!path) return null
  if (path.startsWith('http')) return path
  const clean = path.replace(/^uploads[/\\]/, '')
  return `/uploads/${clean}`
}

/** Haversine distance in meters (same formula as backend) */
export function distanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

const GEO_HINTS = {
  1: 'Location permission denied. Allow location access in your browser and Windows Settings → Privacy → Location.',
  2: 'GPS unavailable. Turn on Windows Location, use a device with GPS, or try outdoors.',
  3: 'Location request timed out. Try again with better signal.',
}

export function geolocationErrorMessage(err) {
  return GEO_HINTS[err?.code] || err?.message || 'Could not get GPS location'
}
