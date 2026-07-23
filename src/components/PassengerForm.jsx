import { useState } from 'react'
import { cityName } from '../data/flights.js'

function emptyPassenger(prefill) {
  return { name: prefill?.name || '', age: '', gender: 'Female', email: prefill?.email || '', phone: prefill?.phone || '' }
}

export default function PassengerForm({ legs, passengerCount, fareTotal, onConfirm, onBack, user }) {
  const [passengers, setPassengers] = useState(() =>
    Array.from({ length: passengerCount }, (_, i) => emptyPassenger(i === 0 ? user : null))
  )
  const [errors, setErrors] = useState([])

  const updateField = (i, field, value) => {
    setPassengers((prev) => prev.map((p, idx) => (idx === i ? { ...p, [field]: value } : p)))
  }

  const validate = () => {
    return passengers.map((p) => {
      const e = {}
      if (!p.name.trim()) e.name = 'Full name is required'
      if (!p.age || p.age < 1 || p.age > 120) e.age = 'Enter a valid age'
      if (!/^\S+@\S+\.\S+$/.test(p.email)) e.email = 'Enter a valid email'
      if (!/^\d{10}$/.test(p.phone)) e.phone = 'Enter a 10-digit phone number'
      return e
    })
  }

  const handleSubmit = (ev) => {
    ev.preventDefault()
    const foundErrors = validate()
    if (foundErrors.some((e) => Object.keys(e).length > 0)) {
      setErrors(foundErrors)
      return
    }
    onConfirm(passengers)
  }

  return (
    <section className="passenger-section">
      <button className="btn-ghost" onClick={onBack}>
        ← Back
      </button>

      <div className="passenger-layout">
        <form className="passenger-form" onSubmit={handleSubmit} noValidate>
          <h2>Passenger details</h2>
          {user && <p className="autofill-note">Traveller 1 auto-filled from your profile.</p>}

          {passengers.map((p, i) => {
            const e = errors[i] || {}
            return (
              <div className="passenger-block" key={i}>
                <h3>Traveller {i + 1}</h3>
                <div className="field">
                  <label>Full name</label>
                  <input
                    type="text"
                    placeholder="As per government ID"
                    value={p.name}
                    onChange={(ev) => updateField(i, 'name', ev.target.value)}
                  />
                  {e.name && <span className="form-error">{e.name}</span>}
                </div>

                <div className="search-row">
                  <div className="field">
                    <label>Age</label>
                    <input type="number" value={p.age} onChange={(ev) => updateField(i, 'age', ev.target.value)} />
                    {e.age && <span className="form-error">{e.age}</span>}
                  </div>
                  <div className="field">
                    <label>Gender</label>
                    <select value={p.gender} onChange={(ev) => updateField(i, 'gender', ev.target.value)}>
                      <option>Female</option>
                      <option>Male</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>

                <div className="field">
                  <label>Email</label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={p.email}
                    onChange={(ev) => updateField(i, 'email', ev.target.value)}
                  />
                  {e.email && <span className="form-error">{e.email}</span>}
                </div>

                <div className="field">
                  <label>Phone</label>
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={p.phone}
                    onChange={(ev) => updateField(i, 'phone', ev.target.value)}
                  />
                  {e.phone && <span className="form-error">{e.phone}</span>}
                </div>
              </div>
            )
          })}

          <button type="submit" className="btn-primary full-width">
            Continue to payment
          </button>
        </form>

        <aside className="summary-card">
          <h3>Trip summary</h3>
          {legs.map((leg, i) => (
            <div key={i} className="summary-line">
              <span>{leg.label || `Flight ${i + 1}`}</span>
              <span>
                {cityName(leg.from)} → {cityName(leg.to)}
              </span>
            </div>
          ))}
          <div className="summary-line">
            <span>Travellers</span>
            <span>{passengerCount}</span>
          </div>
          <div className="summary-line total">
            <span>Total so far</span>
            <span>₹{fareTotal.toLocaleString('en-IN')}</span>
          </div>
        </aside>
      </div>
    </section>
  )
}
