import { Map as MapLibreMap, Marker, setWorkerUrl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { boundsFor } from '../../lib/geo.ts'
import './map.css'
import { mapStyle } from './mapStyle.ts'

// MapLibre looks for its worker next to its own file, which no longer exists once Vite bundles it.
setWorkerUrl(workerUrl)

export type MapMarker = {
  id: string
  lat: number
  lng: number
  content: ReactNode
}

export function MapView({ markers }: { markers: MapMarker[] }) {
  const [map, setMap] = useState<MapLibreMap | null>(null)
  // The camera is framed once on mount; later marker changes must not move it.
  const [initialBounds] = useState(() => boundsFor(markers))

  const containerRef = useCallback(
    (container: HTMLDivElement | null) => {
      if (!container) return
      const instance = new MapLibreMap({
        container,
        style: mapStyle,
        center: [0, 20],
        zoom: 1,
        ...(initialBounds && {
          bounds: initialBounds,
          fitBoundsOptions: { padding: 96, maxZoom: 10 },
        }),
        dragRotate: false,
        touchPitch: false,
        pitchWithRotate: false,
      })
      instance.touchZoomRotate.disableRotation()
      instance.keyboard.disableRotation()
      setMap(instance)
      return () => {
        instance.remove()
        setMap(null)
      }
    },
    [initialBounds],
  )

  return (
    <>
      <div ref={containerRef} className="h-full w-full" />
      {map &&
        markers.map((marker) => (
          <HtmlMarker
            key={marker.id}
            map={map}
            lat={marker.lat}
            lng={marker.lng}
          >
            {marker.content}
          </HtmlMarker>
        ))}
    </>
  )
}

function HtmlMarker({
  map,
  lat,
  lng,
  children,
}: {
  map: MapLibreMap
  lat: number
  lng: number
  children: ReactNode
}) {
  const [element] = useState(() => document.createElement('div'))

  useEffect(() => {
    const marker = new Marker({ element, anchor: 'bottom' })
      .setLngLat([lng, lat])
      .addTo(map)
    return () => {
      marker.remove()
    }
  }, [map, element, lat, lng])

  return createPortal(children, element)
}
