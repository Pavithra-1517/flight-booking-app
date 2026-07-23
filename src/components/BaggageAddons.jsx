import { useState } from 'react'

const BAG_OPTIONS = [
  { key: 'none', label: 'No extra baggage', price: 0 },
  { key: '15kg', label: '+15 kg checked bag', price: 800 },
  { key: '23kg', label: '+23 kg checked bag', price: 1400 },
]

export default function BaggageAddons({ passengerCount, initialAddons, onConfirm, onBack }) {
  const makeDefault = () =>
    initialAddons && initialAddons.length === passengerCount
      ? initialAddons
      : Array.from({ length: passengerCount }, () => ({ bag: 'none', priority: false }))

  const [addons, setAddons] = useState(makeDefault)

  const updateBag = (i, bag) => {
    setAddons((prev) => prev.map((a, idx) => (idx === i ? { ...a, bag } : a)))
  }

  const togglePriority = (i) => {
    setAddons((prev) => prev.map((a, idx) => (idx === i ? { ...a, priority: !a.priority } : a)))
  }

  const total = addons.reduce((sum, a) => {
    const bagPrice = BAG_OPTIONS.find((b) => b.key === a.bag)?.price || 0
    return sum + bagPrice + (a.priority ? 300 : 0)
  }, 0)

  return (
    <section className="baggage-section">
      <button className="btn-ghost" onClick={onBack}>
        ← Back to seats
      </button>
      <h2>Baggage &amp; extras</h2>
      <p className="results-sub">Add checked baggage or priority boarding for each traveller.</p>

      <div className="baggage-list">
        {addons.map((a, i) => (
          <div className="baggage-card" key={i}>
            <h3>Traveller {i + 1}</h3>
            <div className="baggage-options">
              {BAG_OPTIONS.map((opt) => (
                <label className={`baggage-option ${a.bag === opt.key ? 'active' : ''}`} key={opt.key}>
                  <input
                    type="radio"
                    name={`bag-${i}`}
                    checked={a.bag === opt.key}
                    onChange={() => updateBag(i, opt.key)}
                  />
                  <span>{opt.label}</span>
                  <span className="baggage-price">{opt.price ? `+₹${opt.price}` : 'Free'}</span>
                </label>
              ))}
            </div>
            <label className="filter-check">
              <input type="checkbox" checked={a.priority} onChange={() => togglePriority(i)} />
              Priority boarding (+₹300)
            </label>
          </div>
        ))}
      </div>

      <div className="baggage-footer">
        <span>Extras total: <strong>₹{total.toLocaleString('en-IN')}</strong></span>
        <button className="btn-primary" onClick={() => onConfirm(addons, total)}>
          Continue to passenger details
        </button>
      </div>
    </section>
  )
}
