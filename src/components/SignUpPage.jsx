import { useState } from 'react'

export default function SignUpPage({ onSignUp }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!name.trim()) e.name = 'Enter your full name'
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Enter a valid email'
    if (!/^\d{10}$/.test(phone)) e.phone = 'Enter a 10-digit phone number'
    if (password.length < 4) e.password = 'Password must be at least 4 characters'
    return e
  }

  const handleSubmit = (ev) => {
    ev.preventDefault()
    const found = validate()
    if (Object.keys(found).length > 0) {
      setErrors(found)
      return
    }
    onSignUp({ name, email, phone, avatar: null })
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="brand auth-brand">
          <span className="brand-mark">✈</span>
          <span className="brand-name">SkyRoute</span>
        </div>
        <p className="auth-eyebrow">CREATE YOUR ACCOUNT</p>
        <h1>Welcome aboard</h1>
        <p className="auth-sub">Sign up once — we'll remember you the next time you open the app.</p>

        <form onSubmit={handleSubmit} noValidate className="auth-form">
          <div className="field">
            <label>Full name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="field">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="field">
            <label>Phone</label>
            <input
              type="tel"
              placeholder="10-digit mobile number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            {errors.phone && <span className="form-error">{errors.phone}</span>}
          </div>

          <div className="field">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            {errors.password && <span className="form-error">{errors.password}</span>}
          </div>

          <button type="submit" className="btn-primary full-width">
            Create account
          </button>
        </form>
        <p className="auth-footnote">This is a demo login — no real account is created anywhere else.</p>
      </div>
    </div>
  )
}
