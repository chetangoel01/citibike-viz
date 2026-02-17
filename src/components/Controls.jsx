import { useState, useEffect } from 'react'

const THEMES = [
  { id: 'dark', name: 'Night' },
  { id: 'light', name: 'Day' }
]

export function Controls({ theme, setTheme, stats, lastUpdated }) {
  const [visible, setVisible] = useState(true)
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    let timeout
    const handleMouseMove = () => {
      setVisible(true)
      clearTimeout(timeout)
      timeout = setTimeout(() => setVisible(false), 5000)
    }

    window.addEventListener('mousemove', handleMouseMove)
    timeout = setTimeout(() => setVisible(false), 5000)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      clearTimeout(timeout)
    }
  }, [])

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  const fillRate = stats.totalDocks > 0
    ? Math.round(stats.totalBikes / stats.totalDocks * 100)
    : 0

  return (
    <div
      className={`controls-wrapper ${visible ? 'visible' : 'hidden'}`}
    >
      {/* Header */}
      <header className="header">
        <div className="brand">
          <div className="brand-mark">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-name">CITI BIKE</span>
            <span className="brand-sub">NYC Live</span>
          </div>
        </div>

        <div className="clock">
          <span className="clock-time">{formatTime(time)}</span>
          {lastUpdated && (
            <span className="clock-live">
              <span className="live-dot"></span>
              Live
            </span>
          )}
        </div>
      </header>

      {/* Theme Toggle */}
      <div className="theme-toggle">
        {THEMES.map(t => (
          <button
            key={t.id}
            onClick={() => setTheme(t.id)}
            className={`theme-btn ${theme === t.id ? 'active' : ''}`}
          >
            {t.id === 'dark' ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="5" />
                <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
              </svg>
            )}
            <span>{t.name}</span>
          </button>
        ))}
      </div>

      {/* Stats Panel */}
      <div className="stats-panel">
        <div className="stat-card stat-available">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" />
              <path d="M8 12l2 2 4-4" />
            </svg>
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.totalBikes.toLocaleString()}</span>
            <span className="stat-label">Available</span>
          </div>
        </div>

        <div className="stat-card stat-inuse">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <path d="M22 4L12 14.01l-3-3" />
            </svg>
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.bikesInUse.toLocaleString()}</span>
            <span className="stat-label">In Use</span>
          </div>
        </div>

        <div className="stat-card stat-fill">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 20V10M18 20V4M6 20v-4" />
            </svg>
          </div>
          <div className="stat-content">
            <span className="stat-value">{fillRate}%</span>
            <span className="stat-label">Fill Rate</span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="legend">
        <span className="legend-title">Station Availability</span>
        <div className="legend-bar">
          <div className="legend-gradient"></div>
          <div className="legend-labels">
            <span>Empty</span>
            <span>Full</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export { THEMES }
