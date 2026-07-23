import { cityName } from '../data/flights.js'
import { downloadTicketPDF } from '../utils/pdf.js'

function gateFor(pnr, legIdx) {
  return `${String.fromCharCode(65 + ((pnr.charCodeAt(0) + legIdx) % 6))}${2 + (pnr.charCodeAt(3) % 20)}`
}

export default function BoardingPass({ booking, onNewSearch }) {
  const { pnr, legs, passengers } = booking
  const firstName = passengers[0]?.name?.split(' ')[0] || 'traveller'

  return (
    <section className="confirmation">
      <p className="confirmation-eyebrow">Booking confirmed</p>
      <h2>You're all set, {firstName}</h2>
      <p className="confirmation-sub">
        PNR <strong>{pnr}</strong> has been emailed to {passengers[0]?.email}
      </p>

      {legs.map((leg, legIdx) => {
        const gate = gateFor(pnr, legIdx)
        const flight = leg.flight
        return (
          <div className="boarding-pass" key={legIdx}>
            <div className="bp-main">
              <div className="bp-top">
                <span className="bp-airline">
                  {leg.label ? `${leg.label} · ` : ''}
                  {flight.airline}
                </span>
                <span className="bp-class">{flight.travelClass.toUpperCase()}</span>
              </div>

              <div className="bp-route">
                <div className="bp-city">
                  <span className="bp-code">{flight.from}</span>
                  <span className="bp-cityname">{cityName(flight.from)}</span>
                  <span className="bp-time">{flight.depTime}</span>
                </div>
                <div className="bp-plane-path">
                  <span className="dot" />
                  <span className="dash" />
                  <span className="plane">✈</span>
                </div>
                <div className="bp-city">
                  <span className="bp-code">{flight.to}</span>
                  <span className="bp-cityname">{cityName(flight.to)}</span>
                  <span className="bp-time">{flight.arrTime}</span>
                </div>
              </div>

              <div className="bp-grid">
                <div>
                  <span className="bp-label">Flight</span>
                  <span className="bp-value">{flight.flightNumber}</span>
                </div>
                <div>
                  <span className="bp-label">Date</span>
                  <span className="bp-value">{flight.date}</span>
                </div>
                <div>
                  <span className="bp-label">Gate</span>
                  <span className="bp-value">{gate}</span>
                </div>
                <div>
                  <span className="bp-label">Travellers</span>
                  <span className="bp-value">{passengers.length}</span>
                </div>
              </div>

              <div className="bp-passenger-list">
                {passengers.map((p, pIdx) => (
                  <div className="bp-passenger-row" key={pIdx}>
                    <span>{p.name}</span>
                    <span>Seat {leg.seats?.[pIdx] || '—'}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bp-stub">
              <span className="bp-stub-label">SEAT</span>
              <span className="bp-seat">{leg.seats?.[0] || '—'}</span>
              <span className="bp-stub-label">GATE</span>
              <span className="bp-value">{gate}</span>
              <span className="bp-stub-label">PNR</span>
              <span className="bp-value">{pnr}</span>
              <div className="barcode" aria-hidden="true">
                {Array.from({ length: 28 }).map((_, i) => (
                  <span key={i} style={{ width: (i * 7) % 3 === 0 ? 3 : 1 }} />
                ))}
              </div>
            </div>
          </div>
        )
      })}

      <div className="confirmation-actions">
        <button className="btn-ghost" onClick={() => downloadTicketPDF(booking)}>
          ⬇ Download ticket (PDF)
        </button>
        <button className="btn-primary" onClick={onNewSearch}>
          Book another flight
        </button>
      </div>
    </section>
  )
}
