export type LatLng = { lat: number; lng: number }

export type Bounds = [west: number, south: number, east: number, north: number]

export function boundsFor(points: LatLng[]): Bounds | null {
  if (points.length === 0) return null
  const lngs = points.map((point) => point.lng)
  const lats = points.map((point) => point.lat)
  return [
    Math.min(...lngs),
    Math.min(...lats),
    Math.max(...lngs),
    Math.max(...lats),
  ]
}
