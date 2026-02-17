import { useState } from 'react'
import { MapView } from './components/Map'
import { Controls, THEMES } from './components/Controls'
import { useCitibikeData } from './hooks/useCitibikeData'

// You'll need to set your Mapbox token here or via environment variable
const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || 'YOUR_MAPBOX_TOKEN_HERE'

function App() {
  const [theme, setTheme] = useState('dark')
  const { stations, loading, error, lastUpdated, stats } = useCitibikeData()

  if (!MAPBOX_TOKEN || MAPBOX_TOKEN === 'YOUR_MAPBOX_TOKEN_HERE') {
    return (
      <div className="w-full h-full bg-gray-900 flex items-center justify-center">
        <div className="bg-gray-800 rounded-lg p-8 max-w-md text-center">
          <h1 className="text-white text-2xl font-bold mb-4">Mapbox Token Required</h1>
          <p className="text-gray-300 mb-4">
            To run this visualization, you need a Mapbox access token.
          </p>
          <ol className="text-gray-400 text-left text-sm space-y-2 mb-4">
            <li>1. Go to <a href="https://mapbox.com" className="text-blue-400 underline">mapbox.com</a> and create a free account</li>
            <li>2. Copy your default public token from the dashboard</li>
            <li>3. Create a <code className="bg-gray-700 px-1 rounded">.env</code> file with:</li>
          </ol>
          <code className="block bg-gray-700 p-3 rounded text-green-400 text-sm">
            VITE_MAPBOX_TOKEN=pk.your_token_here
          </code>
          <p className="text-gray-500 text-sm mt-4">Then restart the dev server.</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="w-full h-full bg-gray-900 flex items-center justify-center">
        <div className="bg-red-900/50 rounded-lg p-8 text-center">
          <h1 className="text-white text-xl font-bold mb-2">Error Loading Data</h1>
          <p className="text-red-300">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-full bg-gray-900">
      <MapView
        stations={stations}
        theme={theme}
        mapboxToken={MAPBOX_TOKEN}
      />
      <Controls
        theme={theme}
        setTheme={setTheme}
        stats={stats}
        lastUpdated={lastUpdated}
      />
      {loading && stations.length === 0 && (
        <div className="fixed inset-0 bg-gray-900/80 flex items-center justify-center">
          <div className="text-white text-xl">Loading stations...</div>
        </div>
      )}
    </div>
  )
}

export default App
