import { useState, useEffect, useCallback } from 'react'

const STATION_INFO_URL = 'https://gbfs.citibikenyc.com/gbfs/en/station_information.json'
const STATION_STATUS_URL = 'https://gbfs.citibikenyc.com/gbfs/en/station_status.json'
const REFRESH_INTERVAL = 30000 // 30 seconds

export function useCitibikeData() {
  const [stations, setStations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [stats, setStats] = useState({ totalBikes: 0, totalDocks: 0, bikesInUse: 0 })

  const fetchData = useCallback(async () => {
    try {
      const [infoRes, statusRes] = await Promise.all([
        fetch(STATION_INFO_URL),
        fetch(STATION_STATUS_URL)
      ])

      const infoData = await infoRes.json()
      const statusData = await statusRes.json()

      const stationInfo = infoData.data.stations
      const stationStatus = statusData.data.stations

      // Create a map of status by station_id
      const statusMap = new Map()
      stationStatus.forEach(s => statusMap.set(s.station_id, s))

      // Merge station info with status
      const mergedStations = stationInfo
        .map(info => {
          const status = statusMap.get(info.station_id)
          if (!status) return null

          const capacity = info.capacity || 0
          const availableBikes = status.num_bikes_available || 0
          const availableDocks = status.num_docks_available || 0
          const fillLevel = capacity > 0 ? availableBikes / capacity : 0

          return {
            id: info.station_id,
            name: info.name,
            lat: info.lat,
            lon: info.lon,
            capacity,
            availableBikes,
            availableDocks,
            fillLevel,
            isActive: status.is_installed === 1 && status.is_renting === 1,
            ebikes: status.num_ebikes_available || 0
          }
        })
        .filter(s => s !== null && s.isActive && s.capacity > 0)

      // Calculate stats
      const totalBikes = mergedStations.reduce((sum, s) => sum + s.availableBikes, 0)
      const totalDocks = mergedStations.reduce((sum, s) => sum + s.capacity, 0)
      const bikesInUse = totalDocks - totalBikes - mergedStations.reduce((sum, s) => sum + s.availableDocks, 0)

      setStations(mergedStations)
      setStats({ totalBikes, totalDocks, bikesInUse: Math.max(0, bikesInUse) })
      setLastUpdated(new Date())
      setLoading(false)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, REFRESH_INTERVAL)
    return () => clearInterval(interval)
  }, [fetchData])

  return { stations, loading, error, lastUpdated, stats, refetch: fetchData }
}
