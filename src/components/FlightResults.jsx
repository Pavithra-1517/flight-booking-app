import { useMemo, useState } from 'react'
import { cityName } from '../data/flights.js'
import FlightCard from './FlightCard.jsx'

const TIME_BANDS = [
  { key: 'morning', label: 'Morning', sub: '5AM–12PM', from: 300, to: 720 },
  { key: 'afternoon', label: 'Afternoon', sub: '12PM–5PM', from: 720, to: 1020 },
  { key: 'evening', label: 'Evening', sub: '5PM–9PM', from: 1020, to: 1260 },
  { key: 'night', label: 'Night', sub: '9PM–5AM', from: 1260, to: 1740 },
]

function timeToMinutes(t) {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

export default function FlightResults({ flights, searchParams, onSelect, onBack, legLabel }) {
  const [sortBy, setSortBy] = useState('price')
  const [nonStopOnly, setNonStopOnly] = useState(false)
  const [airlineFilter, setAirlineFilter] = useState([])
  const [timeBand, setTimeBand] = useState('')
  const [maxPrice, setMaxPrice] = useState(null)

  const airlines = useMemo(() => [...new Set(flights.map((f) => f.airline))], [flights])
  const priceBounds = useMemo(() => {
    if (flights.length === 0) return [0, 0]
    const prices = flights.map((f) => f.price)
    return [Math.min(...prices), Math.max(...prices)]
  }, [flights])
  const effectiveMax = maxPrice ?? priceBounds[1]

  const toggleAirline = (name) => {
    setAirlineFilter((prev) => (prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name]))
  }

  const visibleFlights = useMemo(() => {
    let list = [...flights]
    if (nonStopOnly) list = list.filter((f) => f.stops === 0)
    if (airlineFilter.length > 0) list = list.filter((f) => airlineFilter.includes(f.airline))
    if (timeBand) {
      const band = TIME_BANDS.find((b) => b.key === timeBand)
      list = list.filter((f) => {
        const mins = timeToMinutes(f.depTime)
        return mins >= band.from && mins < band.to
      })
    }
    if (maxPrice != null) list = list.filter((f) => f.price <= maxPrice)

    if (sortBy === 'price') list.sort((a, b) => a.price - b.price)
    else if (sortBy === 'duration') list.sort((a, b) => a.durationMinutes - b.durationMinutes)
    else if (sortBy === 'departure') list.sort((a, b) => a.depTime.localeCompare(b.depTime))

    return list
  }, [flights, sortBy, nonStopOnly, airlineFilter, timeBand, maxPrice])

  return (
    <section className="results">
      <div className="results-header">
        <button className="btn-ghost" onClick={onBack}>
          ← Edit search
        </button>
        <h2>
          {legLabel ? `${legLabel} · ` : ''}
          {cityName(searchParams.from)} → {cityName(searchParams.to)}
        </h2>
        <p className="results-sub">
          {searchParams.date} · {searchParams.passengers} traveller
          {searchParams.passengers > 1 ? 's' : ''} · {searchParams.travelClass}
        </p>
      </div>

      <div className="results-body">
        <aside className="filters-panel">
          <div className="filter-block">
            <span className="filter-title">Max price</span>
            <input
              type="range"
              min={priceBounds[0]}
              max={priceBounds[1]}
              value={effectiveMax}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            />
            <span className="filter-range-value">₹{effectiveMax.toLocaleString('en-IN')}</span>
          </div>

          <div className="filter-block">
            <span className="filter-title">Departure time</span>
            <div className="time-band-grid">
              {TIME_BANDS.map((b) => (
                <button
                  key={b.key}
                  type="button"
                  className={`time-band-btn ${timeBand === b.key ? 'active' : ''}`}
                  onClick={() => setTimeBand(timeBand === b.key ? '' : b.key)}
                >
                  <span>{b.label}</span>
                  <span className="time-band-sub">{b.sub}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="filter-block">
            <span className="filter-title">Airlines</span>
            {airlines.map((name) => (
              <label className="filter-check" key={name}>
                <input
                  type="checkbox"
                  checked={airlineFilter.includes(name)}
                  onChange={() => toggleAirline(name)}
                />
                {name}
              </label>
            ))}
          </div>

          <label className="filter-check">
            <input
              type="checkbox"
              checked={nonStopOnly}
              onChange={(e) => setNonStopOnly(e.target.checked)}
            />
            Non-stop only
          </label>
        </aside>

        <div className="results-main">
          <div className="results-toolbar">
            <div className="sort-group">
              <span>Sort by</span>
              <button className={sortBy === 'price' ? 'active' : ''} onClick={() => setSortBy('price')}>
                Price
              </button>
              <button className={sortBy === 'duration' ? 'active' : ''} onClick={() => setSortBy('duration')}>
                Duration
              </button>
              <button className={sortBy === 'departure' ? 'active' : ''} onClick={() => setSortBy('departure')}>
                Departure
              </button>
            </div>
            <span className="results-count">{visibleFlights.length} flights</span>
          </div>

          <div className="results-list">
            {visibleFlights.length === 0 && <p className="empty-note">No flights match these filters.</p>}
            {visibleFlights.map((f) => (
              <FlightCard key={f.id} flight={f} onSelect={onSelect} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
