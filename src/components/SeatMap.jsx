import { useMemo, useState } from 'react'
import { cityName } from '../data/flights.js'

const COLS = ['A', 'B', 'C', 'D', 'E', 'F']
const ROWS = 24

function seededRandom(seed) {
  let value = seed
  return () => {
    value = (value * 9301 + 49297) % 233280
    return value / 233280
  }
}

function seatType(row) {
  if (row <= 3) return { type: 'premium', price: 600, label: 'Premium' }
  if (row === 12 || row === 13) return { type: 'legroom', price: 350, label: 'Extra legroom' }
  return { type: 'standard', price: 0, label: 'Standard' }
}

export default function SeatMap({ flight, passengerCount, initialSeats, onConfirm, onBack }) {
  const seed = flight.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0) || 1
  const occupied = useMemo(() => {
    const rand = seededRandom(seed)
    const set = new Set()
    for (let r = 1; r <= ROWS; r++) {
      for (const c of COLS) {
        if (rand() < 0.22) set.add(`${r}${c}`)
      }
    }
    return set
  }, [seed])

  const [selected, setSelected] = useState(initialSeats || [])

  const toggleSeat = (seatId) => {
    if (occupied.has(seatId)) return
    setSelected((prev) => {
      if (prev.includes(seatId)) return prev.filter((s) => s !== seatId)
      if (prev.length >= passengerCount) return prev
      return [...prev, seatId]
    })
  }

  const seatFee = selected.reduce((sum, seatId) => {
    const row = parseInt(seatId, 10)
    return sum + seatType(row).price
  }, 0)

  return (
    <section className="seatmap-section">
      <button className="btn-ghost" onClick={onBack}>
        ← Back
      </button>
      <h2>Choose your seats</h2>
      <p className="results-sub">
        {cityName(flight.from)} → {cityName(flight.to)} · {flight.flightNumber} · Pick {passengerCount} seat
        {passengerCount > 1 ? 's' : ''}
      </p>

      <div className="seatmap-layout">
        <div className="seatmap-grid-wrap">
          <div className="seatmap-legend">
            <span><i className="seat-swatch standard" /> Standard</span>
            <span><i className="seat-swatch legroom" /> Extra legroom · ₹350</span>
            <span><i className="seat-swatch premium" /> Premium · ₹600</span>
            <span><i className="seat-swatch occupied" /> Occupied</span>
            <span><i className="seat-swatch selected" /> Selected</span>
          </div>

          <div className="seatmap-grid">
            {Array.from({ length: ROWS }).map((_, ri) => {
              const row = ri + 1
              const info = seatType(row)
              return (
                <div className="seat-row" key={row}>
                  <span className="seat-row-num">{row}</span>
                  {COLS.map((col, ci) => {
                    const seatId = `${row}${col}`
                    const isOccupied = occupied.has(seatId)
                    const isSelected = selected.includes(seatId)
                    return (
                      <div key={col} className={ci === 3 ? 'seat-aisle' : ''}>
                        <button
                          type="button"
                          className={`seat ${info.type} ${isOccupied ? 'occupied' : ''} ${isSelected ? 'selected' : ''}`}
                          disabled={isOccupied}
                          onClick={() => toggleSeat(seatId)}
                          title={`${seatId} · ${info.label}${info.price ? ` (+₹${info.price})` : ''}`}
                        >
                          {col}
                        </button>
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>

        <aside className="summary-card">
          <h3>Your selection</h3>
          {selected.length === 0 && <p className="empty-note">Tap seats on the map to select.</p>}
          {selected.map((s) => {
            const row = parseInt(s, 10)
            const info = seatType(row)
            return (
              <div className="summary-line" key={s}>
                <span>Seat {s} ({info.label})</span>
                <span>{info.price ? `+₹${info.price}` : 'Free'}</span>
              </div>
            )
          })}
          <div className="summary-line total">
            <span>Seat total</span>
            <span>₹{seatFee.toLocaleString('en-IN')}</span>
          </div>
          <button
            className="btn-primary full-width"
            disabled={selected.length !== passengerCount}
            onClick={() => onConfirm(selected, seatFee)}
          >
            {selected.length === passengerCount
              ? 'Continue'
              : `Select ${passengerCount - selected.length} more seat${passengerCount - selected.length > 1 ? 's' : ''}`}
          </button>
        </aside>
      </div>
    </section>
  )
}
