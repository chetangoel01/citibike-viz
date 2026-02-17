import { useEffect, useRef, useState, useMemo } from 'react'
import mapboxgl from 'mapbox-gl'
import { MapboxOverlay } from '@deck.gl/mapbox'
import { ScatterplotLayer, ArcLayer } from '@deck.gl/layers'
import topRoutes from '../data/topRoutes.json'

const NYC_CENTER = [-73.985, 40.73]
const INITIAL_ZOOM = 13

const STYLES = {
  light: 'mapbox://styles/mapbox/light-v11',
  dark: 'mapbox://styles/mapbox/dark-v11'
}

// Refined color palette - warm coral to cool teal
function getStationColor(fillLevel) {
  if (fillLevel < 0.15) return [232, 93, 117, 255]    // Rose
  if (fillLevel < 0.35) return [247, 147, 111, 255]   // Peach
  if (fillLevel < 0.55) return [250, 200, 120, 255]   // Honey
  if (fillLevel < 0.75) return [134, 215, 182, 255]   // Seafoam
  return [82, 199, 207, 255]                           // Aqua
}

// Glow color (slightly more saturated)
function getGlowColor(fillLevel) {
  if (fillLevel < 0.15) return [232, 93, 117, 80]
  if (fillLevel < 0.35) return [247, 147, 111, 80]
  if (fillLevel < 0.55) return [250, 200, 120, 80]
  if (fillLevel < 0.75) return [134, 215, 182, 80]
  return [82, 199, 207, 80]
}

export function MapView({ stations = [], theme, mapboxToken }) {
  const mapContainer = useRef(null)
  const mapRef = useRef(null)
  const overlayRef = useRef(null)
  const [mapLoaded, setMapLoaded] = useState(false)

  // Initialize map
  useEffect(() => {
    if (mapRef.current || !mapboxToken) return

    mapboxgl.accessToken = mapboxToken

    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: STYLES[theme],
      center: NYC_CENTER,
      zoom: INITIAL_ZOOM,
      pitch: 0,
      bearing: 0,
      antialias: true
    })

    // Create deck.gl overlay
    const overlay = new MapboxOverlay({
      layers: []
    })

    map.on('load', () => {
      map.addControl(overlay)
      overlayRef.current = overlay
      setMapLoaded(true)
    })

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
      overlayRef.current = null
    }
  }, [mapboxToken])

  // Handle theme changes
  useEffect(() => {
    if (!mapRef.current || !mapLoaded) return
    mapRef.current.setStyle(STYLES[theme])
  }, [theme, mapLoaded])

  // Build arc data from stations
  const arcData = useMemo(() => {
    if (!stations || stations.length === 0) return []

    const stationMap = new window.Map()
    stations.forEach(s => stationMap.set(s.id, s))

    return topRoutes
      .map(route => {
        const from = stationMap.get(route.from)
        const to = stationMap.get(route.to)
        if (!from || !to) return null

        return {
          from: [from.lon, from.lat],
          to: [to.lon, to.lat],
          weight: route.weight
        }
      })
      .filter(Boolean)
  }, [stations])

  // Update deck.gl layers
  useEffect(() => {
    if (!overlayRef.current || !mapLoaded) return

    // Outer glow layer
    const glowLayer = new ScatterplotLayer({
      id: 'station-glow',
      data: stations,
      pickable: false,
      opacity: 0.4,
      stroked: false,
      filled: true,
      radiusScale: 1,
      radiusMinPixels: 8,
      radiusMaxPixels: 40,
      getPosition: d => [d.lon, d.lat],
      getRadius: d => Math.max(25, d.capacity * 1.8),
      getFillColor: d => getGlowColor(d.fillLevel),
      transitions: {
        getRadius: 600,
        getFillColor: 400
      },
      updateTriggers: {
        getFillColor: [stations],
        getRadius: [stations]
      }
    })

    // Main station circles
    const stationLayer = new ScatterplotLayer({
      id: 'stations',
      data: stations,
      pickable: false,
      opacity: 1,
      stroked: true,
      filled: true,
      radiusScale: 1,
      radiusMinPixels: 4,
      radiusMaxPixels: 24,
      lineWidthMinPixels: 1,
      lineWidthMaxPixels: 2,
      getPosition: d => [d.lon, d.lat],
      getRadius: d => Math.max(15, d.capacity * 1.2),
      getFillColor: d => getStationColor(d.fillLevel),
      getLineColor: [255, 255, 255, 100],
      transitions: {
        getRadius: 600,
        getFillColor: 400
      },
      updateTriggers: {
        getFillColor: [stations],
        getRadius: [stations]
      }
    })

    // Elegant arc layer with refined colors
    const arcLayer = new ArcLayer({
      id: 'arcs',
      data: arcData,
      pickable: false,
      getWidth: d => Math.max(1.5, d.weight / 20),
      getHeight: 0.4,
      getSourcePosition: d => d.from,
      getTargetPosition: d => d.to,
      getSourceColor: [167, 139, 250, 140],   // Soft violet
      getTargetColor: [251, 146, 160, 140],   // Soft rose
      greatCircle: false
    })

    overlayRef.current.setProps({
      layers: [arcLayer, glowLayer, stationLayer]
    })
  }, [stations, arcData, mapLoaded])

  return (
    <div ref={mapContainer} className="w-full h-full" />
  )
}
