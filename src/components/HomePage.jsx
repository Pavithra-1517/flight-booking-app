import SearchForm from './SearchForm.jsx'
import { DESTINATIONS } from '../data/destinations.js'
import { cityName } from '../data/flights.js'

export default function HomePage({ onSearch, recentSearches, wishlist, onToggleWishlist, userName }) {
  return (
    <div className="hero">
      <p className="hero-eyebrow">NOW BOARDING</p>
      <h1>Hi {userName ? userName.split(' ')[0] : 'there'}, where to next?</h1>
      <p className="hero-sub">
        Search across Chennai, Bengaluru, Mumbai, Delhi and more — real routes, real fares, zero hassle.
      </p>

      <SearchForm onSearch={onSearch} />

      {recentSearches.length > 0 && (
        <div className="recent-searches">
          <span className="recent-label">Recent searches</span>
          <div className="chip-row">
            {recentSearches.map((s, i) => (
              <button key={i} className="chip" onClick={() => onSearch(s)}>
                {cityName(s.from)} → {cityName(s.to)}
              </button>
            ))}
          </div>
        </div>
      )}

      <section className="destinations">
        <h2>Popular destinations</h2>
        <div className="destination-grid">
          {DESTINATIONS.map((d) => (
            <div key={d.code} className="destination-card">
              <div className="destination-image-wrap">
                <img src={d.image} alt={d.city} loading="lazy" />
                <button
                  className={`wishlist-btn ${wishlist.includes(d.code) ? 'active' : ''}`}
                  onClick={() => onToggleWishlist(d.code)}
                  aria-label={`Save ${d.city} to wishlist`}
                >
                  {wishlist.includes(d.code) ? '♥' : '♡'}
                </button>
              </div>
              <div className="destination-info">
                <h3>{d.city}</h3>
                <p>{d.tagline}</p>
                <button
                  className="btn-ghost"
                  onClick={() =>
                    onSearch({
                      tripType: 'oneway',
                      from: 'MAA',
                      to: d.code,
                      date: new Date().toISOString().split('T')[0],
                      returnDate: new Date().toISOString().split('T')[0],
                      passengers: 1,
                      travelClass: 'Economy',
                    })
                  }
                >
                  View flights →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
