import { useState } from 'react'

export default function ProfilePage({ user, onSave, onLogout, tripsCount }) {
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [phone, setPhone] = useState(user.phone)
  const [avatar, setAvatar] = useState(user.avatar)
  const [saved, setSaved] = useState(false)

  const handlePhoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setAvatar(reader.result)
    reader.readAsDataURL(file)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({ name, email, phone, avatar })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const initials = name
    ? name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  return (
    <section className="profile-page">
      <h2>Your profile</h2>

      <div className="profile-layout">
        <form className="profile-form" onSubmit={handleSubmit}>
          <div className="avatar-upload">
            <div className="avatar-preview">
              {avatar ? <img src={avatar} alt="" /> : <span>{initials}</span>}
            </div>
            <label className="btn-ghost avatar-label">
              Change photo
              <input type="file" accept="image/*" onChange={handlePhoto} hidden />
            </label>
          </div>

          <div className="field">
            <label>Full name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="field">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <div className="field">
            <label>Phone</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>

          <button type="submit" className="btn-primary full-width">
            {saved ? 'Saved ✓' : 'Save changes'}
          </button>
        </form>

        <aside className="summary-card profile-stats">
          <h3>Account</h3>
          <div className="summary-line">
            <span>Trips booked</span>
            <span>{tripsCount}</span>
          </div>
          <div className="summary-line total">
            <span>Member since</span>
            <span>2026</span>
          </div>
          <button className="btn-ghost logout-btn" onClick={onLogout}>
            Log out
          </button>
        </aside>
      </div>
    </section>
  )
}
