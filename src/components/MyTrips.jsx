import { useState } from 'react'
import { cityName } from '../data/flights.js'
import { downloadTicketPDF } from '../utils/pdf.js'

export default function MyTrips({ bookings, onBookNew, onCancelBooking }) {
  const [filter, setFilter] = useState('all')

  if (bookings.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon">🧳</span>
        <h2>No trips booked yet</h2>
        <p>Your confirmed bookings will show up here.</p>
        <button className="btn-primary" onClick={onBookNew}>
          Search flights
        </button>
      </div>
    )
  }

  const visible = bookings.filter((b) => {
    if (filter === 'all') return true
    return (b.status || 'confirmed') === filter
  })

  return (
    <section className="trips-page">
      <div className="results-header">
        <h2>My Trips</h2>
      </div>
      <div className="sort-group">
        <span>Show</span>
        {['all', 'confirmed', 'cancelled'].map((f) => (
          <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>
            {f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="trips-list">
        {visible.map((b) => (
          <div key={b.pnr} className="trip-card">
            <div className="trip-route">
              <span className="trip-cities">
                {b.legs.map((l) => `${cityName(l.flight.from)} → ${cityName(l.flight.to)}`).join('  •  ')}
              </span>
              <span className={`trip-status ${b.status || 'confirmed'}`}>
                {(b.status || 'confirmed').toUpperCase()}
              </span>
            </div>

            {b.legs.map((leg, i) => (
              <div className="trip-grid" key={i}>
                <div>
                  <span className="bp-label">{leg.label || `Flight ${i + 1}`}</span>
                  <span className="bp-value">{leg.flight.flightNumber}</span>
                </div>
                <div>
                  <span className="bp-label">Date</span>
                  <span className="bp-value">{leg.flight.date}</span>
                </div>
                <div>
                  <span className="bp-label">Seats</span>
                  <span className="bp-value">{(leg.seats || []).join(', ') || '—'}</span>
                </div>
              </div>
            ))}

            <div className="trip-grid">
              <div>
                <span className="bp-label">Passengers</span>
                <span className="bp-value">{b.passengers.map((p) => p.name).join(', ')}</span>
              </div>
              <div>
                <span className="bp-label">PNR</span>
                <span className="bp-value">{b.pnr}</span>
              </div>
              <div>
                <span className="bp-label">Fare paid</span>
                <span className="bp-value">₹{b.total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="trip-actions">
              <button className="btn-ghost" onClick={() => downloadTicketPDF(b)}>
                ⬇ Download PDF
              </button>
              {(b.status || 'confirmed') === 'confirmed' && (
                <button className="btn-ghost danger" onClick={() => onCancelBooking(b.pnr)}>
                  Cancel trip
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
