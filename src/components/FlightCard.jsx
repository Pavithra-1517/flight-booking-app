import { formatDuration } from '../data/flights.js'

export default function FlightCard({ flight, onSelect }) {
  return (
    <div className="flight-card">
      <div className="flight-card-main">
        <div className="airline-block">
          <span className="airline-dot" style={{ background: flight.color }}>
            {flight.airlineCode}
          </span>
          <div>
            <p className="airline-name">{flight.airline}</p>
            <p className="flight-number">{flight.flightNumber}</p>
          </div>
        </div>

        <div className="route-block">
          <div className="time-point">
            <span className="time">{flight.depTime}</span>
            <span className="code">{flight.from}</span>
          </div>
          <div className="route-line">
            <span className="duration">{formatDuration(flight.durationMinutes)}</span>
            <div className="line">
              <span className="dot" />
              <span className="dash" />
              <span className="plane">✈</span>
            </div>
            <span className="stops">{flight.stops === 0 ? 'Non-stop' : '1 stop'}</span>
          </div>
          <div className="time-point">
            <span className="time">{flight.arrTime}</span>
            <span className="code">{flight.to}</span>
          </div>
        </div>

        <div className="price-block">
          <p className="price">₹{flight.price.toLocaleString('en-IN')}</p>
          <p className="seats">{flight.seatsLeft} seats left</p>
          <button className="btn-primary" onClick={() => onSelect(flight)}>
            Select
          </button>
        </div>
      </div>
    </div>
  )
}
