import { useState } from 'react'

function luhnValid(numStr) {
  const digits = numStr.replace(/\s/g, '')
  if (!/^\d{13,19}$/.test(digits)) return false
  let sum = 0
  let alt = false
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = parseInt(digits[i], 10)
    if (alt) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
    alt = !alt
  }
  return sum % 10 === 0
}

function formatCardNumber(value) {
  return value
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(.{4})/g, '$1 ')
    .trim()
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export default function PaymentPage({ breakdown, total, onPay, onBack }) {
  const [method, setMethod] = useState('card')
  const [cardName, setCardName] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [upiId, setUpiId] = useState('')
  const [errors, setErrors] = useState({})
  const [processing, setProcessing] = useState(false)

  const validate = () => {
    const e = {}
    if (method === 'card') {
      if (!cardName.trim()) e.cardName = 'Name on card is required'
      if (!luhnValid(cardNumber)) e.cardNumber = 'Enter a valid card number'
      if (!/^\d{2}\/\d{2}$/.test(expiry)) {
        e.expiry = 'Use MM/YY format'
      } else {
        const [mm, yy] = expiry.split('/').map(Number)
        if (mm < 1 || mm > 12) e.expiry = 'Invalid month'
        else {
          const now = new Date()
          const expDate = new Date(2000 + yy, mm)
          if (expDate < now) e.expiry = 'Card has expired'
        }
      }
      if (!/^\d{3,4}$/.test(cvv)) e.cvv = 'Enter a valid CVV'
    } else {
      if (!/^[\w.\-]+@[\w]+$/.test(upiId)) e.upiId = 'Enter a valid UPI ID, e.g. name@bank'
    }
    return e
  }

  const handleSubmit = (ev) => {
    ev.preventDefault()
    const foundErrors = validate()
    if (Object.keys(foundErrors).length > 0) {
      setErrors(foundErrors)
      return
    }
    setErrors({})
    setProcessing(true)
    setTimeout(() => {
      onPay()
    }, 1400)
  }

  return (
    <section className="payment-section">
      <button className="btn-ghost" onClick={onBack} disabled={processing}>
        ← Back
      </button>
      <h2>Payment</h2>

      <div className="payment-layout">
        <form className="passenger-form" onSubmit={handleSubmit} noValidate>
          <div className="payment-method-row">
            <button
              type="button"
              className={`trip-type-btn ${method === 'card' ? 'active' : ''}`}
              onClick={() => setMethod('card')}
            >
              Card
            </button>
            <button
              type="button"
              className={`trip-type-btn ${method === 'upi' ? 'active' : ''}`}
              onClick={() => setMethod('upi')}
            >
              UPI
            </button>
          </div>

          {method === 'card' ? (
            <>
              <div className="field">
                <label>Name on card</label>
                <input type="text" value={cardName} onChange={(e) => setCardName(e.target.value)} />
                {errors.cardName && <span className="form-error">{errors.cardName}</span>}
              </div>
              <div className="field">
                <label>Card number</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="4242 4242 4242 4242"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                />
                {errors.cardNumber && <span className="form-error">{errors.cardNumber}</span>}
              </div>
              <div className="search-row">
                <div className="field">
                  <label>Expiry</label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                  />
                  {errors.expiry && <span className="form-error">{errors.expiry}</span>}
                </div>
                <div className="field">
                  <label>CVV</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                  />
                  {errors.cvv && <span className="form-error">{errors.cvv}</span>}
                </div>
              </div>
              <p className="autofill-note">Test card: use any Luhn-valid number, e.g. 4242 4242 4242 4242.</p>
            </>
          ) : (
            <div className="field">
              <label>UPI ID</label>
              <input
                type="text"
                placeholder="yourname@bank"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
              />
              {errors.upiId && <span className="form-error">{errors.upiId}</span>}
            </div>
          )}

          <button type="submit" className="btn-primary full-width" disabled={processing}>
            {processing ? 'Processing payment…' : `Pay ₹${total.toLocaleString('en-IN')}`}
          </button>
        </form>

        <aside className="summary-card">
          <h3>Fare summary</h3>
          {breakdown.map((line, i) => (
            <div className="summary-line" key={i}>
              <span>{line.label}</span>
              <span>₹{line.amount.toLocaleString('en-IN')}</span>
            </div>
          ))}
          <div className="summary-line total">
            <span>Total payable</span>
            <span>₹{total.toLocaleString('en-IN')}</span>
          </div>
        </aside>
      </div>
    </section>
  )
}
