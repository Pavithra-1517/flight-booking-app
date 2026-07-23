const USER_KEY = 'skyroute_user'
const BOOKINGS_KEY = 'skyroute_bookings'
const THEME_KEY = 'skyroute_theme'
const RECENT_KEY = 'skyroute_recent_searches'
const WISHLIST_KEY = 'skyroute_wishlist'

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function getUser() {
  return readJSON(USER_KEY, null)
}

export function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearUser() {
  localStorage.removeItem(USER_KEY)
}

export function getBookings() {
  return readJSON(BOOKINGS_KEY, [])
}

export function addBooking(booking) {
  const list = getBookings()
  list.unshift(booking)
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list))
}

export function cancelBooking(pnr) {
  const list = getBookings().map((b) => (b.pnr === pnr ? { ...b, status: 'cancelled' } : b))
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list))
  return list
}

export function getTheme() {
  return localStorage.getItem(THEME_KEY) || 'light'
}

export function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme)
}

export function getRecentSearches() {
  return readJSON(RECENT_KEY, [])
}

export function addRecentSearch(search) {
  const list = getRecentSearches().filter((s) => !(s.from === search.from && s.to === search.to))
  list.unshift(search)
  localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 5)))
}

export function getWishlist() {
  return readJSON(WISHLIST_KEY, [])
}

export function toggleWishlist(code) {
  let list = getWishlist()
  list = list.includes(code) ? list.filter((c) => c !== code) : [...list, code]
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(list))
  return list
}
