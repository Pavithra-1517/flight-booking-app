import { useState } from 'react'
import { CITIES } from '../data/flights.js'

const todayISO = () => new Date().toISOString().split('T')[0]

function CitySelect({ label, value, onChange }) {
  return (
    <div className="field">
      <label>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {CITIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.city} ({c.code})
          </option>
        ))}
      </select>
    </div>
  )
}

export default function SearchForm({ onSearch }) {
  const [tripType, setTripType] = useState('oneway') // oneway | roundtrip | multicity
  const [from, setFrom] = useState('MAA')
  const [to, setTo] = useState('BLR')
  const [date, setDate] = useState(todayISO())
  const [returnDate, setReturnDate] = useState(todayISO())
  const [legs, setLegs] = useState([
    { from: 'MAA', to: 'BLR', date: todayISO() },
    { from: 'BLR', to: 'DEL', date: todayISO() },
  ])
  const [passengers, setPassengers] = useState(1)
  const [travelClass, setTravelClass] = useState('Economy')
  const [error, setError] = useState('')

  const swap = () => {
    setFrom(to)
    setTo(from)
  }

  const updateLeg = (i, field, value) => {
    setLegs((prev) => prev.map((l, idx) => (idx === i ? { ...l, [field]: value } : l)))
  }

  const addLeg = () => {
    if (legs.length >= 5) return
    const last = legs[legs.length - 1]
    setLegs((prev) => [...prev, { from: last.to, to: 'DEL', date: last.date }])
  }

  const removeLeg = (i) => {
    if (legs.length <= 2) return
    setLegs((prev) => prev.filter((_, idx) => idx !== i))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (tripType === 'multicity') {
      for (const l of legs) {
        if (l.from === l.to) {
          setError('Each flight needs different origin and destination cities.')
          return
        }
      }
      setError('')
      onSearch({ tripType, legs, passengers, travelClass })
      return
    }

    if (from === to) {
      setError('Origin and destination cannot be the same city.')
      return
    }
    if (tripType === 'roundtrip' && returnDate < date) {
      setError('Return date cannot be before the departure date.')
      return
    }
    setError('')
    onSearch({ tripType, from, to, date, returnDate, passengers, travelClass })
  }

  return (
    <form className="search-panel" onSubmit={handleSubmit}>
      <div className="trip-type-row">
        {[
          ['oneway', 'One-way'],
          ['roundtrip', 'Round-trip'],
          ['multicity', 'Multi-city'],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`trip-type-btn ${tripType === key ? 'active' : ''}`}
            onClick={() => setTripType(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {tripType !== 'multicity' && (
        <div className="search-row">
          <CitySelect label="From" value={from} onChange={setFrom} />
          <button type="button" className="swap-btn" onClick={swap} aria-label="Swap cities">
            ⇄
          </button>
          <CitySelect label="To" value={to} onChange={setTo} />

          <div className="field">
            <label>Departure</label>
            <input type="date" value={date} min={todayISO()} onChange={(e) => setDate(e.target.value)} />
          </div>

          {tripType === 'roundtrip' && (
            <div className="field">
              <label>Return</label>
              <input
                type="date"
                value={returnDate}
                min={date}
                onChange={(e) => setReturnDate(e.target.value)}
              />
            </div>
          )}

          <div className="field field-narrow">
            <label>Travellers</label>
            <input
              type="number"
              min="1"
              max="9"
              value={passengers}
              onChange={(e) => setPassengers(Number(e.target.value))}
            />
          </div>

          <div className="field field-narrow">
            <label>Class</label>
            <select value={travelClass} onChange={(e) => setTravelClass(e.target.value)}>
              <option>Economy</option>
              <option>Business</option>
            </select>
          </div>

          <button type="submit" className="btn-primary search-btn">
            Search flights
          </button>
        </div>
      )}

      {tripType === 'multicity' && (
        <div className="multicity-block">
          {legs.map((leg, i) => (
            <div className="search-row multicity-leg" key={i}>
              <span className="leg-index">{i + 1}</span>
              <CitySelect label="From" value={leg.from} onChange={(v) => updateLeg(i, 'from', v)} />
              <CitySelect label="To" value={leg.to} onChange={(v) => updateLeg(i, 'to', v)} />
              <div className="field">
                <label>Date</label>
                <input
                  type="date"
                  value={leg.date}
                  min={todayISO()}
                  onChange={(e) => updateLeg(i, 'date', e.target.value)}
                />
              </div>
              {legs.length > 2 && (
                <button type="button" className="remove-leg-btn" onClick={() => removeLeg(i)} aria-label="Remove flight">
                  ✕
                </button>
              )}
            </div>
          ))}

          <div className="multicity-actions">
            <button type="button" className="btn-ghost" onClick={addLeg} disabled={legs.length >= 5}>
              + Add another flight
            </button>

            <div className="field field-narrow">
              <label>Travellers</label>
              <input
                type="number"
                min="1"
                max="9"
                value={passengers}
                onChange={(e) => setPassengers(Number(e.target.value))}
              />
            </div>

            <div className="field field-narrow">
              <label>Class</label>
              <select value={travelClass} onChange={(e) => setTravelClass(e.target.value)}>
                <option>Economy</option>
                <option>Business</option>
              </select>
            </div>

            <button type="submit" className="btn-primary search-btn">
              Search flights
            </button>
          </div>
        </div>
      )}

      {error && <p className="form-error">{error}</p>}
    </form>
  )
}
