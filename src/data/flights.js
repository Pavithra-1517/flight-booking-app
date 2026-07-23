export const CITIES = [
  { code: 'MAA', city: 'Chennai' },
  { code: 'BLR', city: 'Bengaluru' },
  { code: 'BOM', city: 'Mumbai' },
  { code: 'DEL', city: 'Delhi' },
  { code: 'HYD', city: 'Hyderabad' },
  { code: 'CCU', city: 'Kolkata' },
  { code: 'COK', city: 'Kochi' },
  { code: 'CJB', city: 'Coimbatore' },
  { code: 'TRZ', city: 'Tiruchirappalli' },
  { code: 'GOI', city: 'Goa' },
]

const AIRLINES = [
  { code: '6E', name: 'IndiGo', color: '#0B1E3D' },
  { code: 'AI', name: 'Air India', color: '#C0392B' },
  { code: 'UK', name: 'Vistara', color: '#5B3A8E' },
  { code: 'SG', name: 'SpiceJet', color: '#E4572E' },
  { code: 'QP', name: 'Akasa Air', color: '#E4572E' },
]

// simple seeded random so the same search gives stable-ish results
function seededRandom(seed) {
  let value = seed
  return () => {
    value = (value * 9301 + 49297) % 233280
    return value / 233280
  }
}

function pad(n) {
  return String(n).padStart(2, '0')
}

function minutesToTime(mins) {
  const h = Math.floor(mins / 60) % 24
  const m = mins % 60
  return `${pad(h)}:${pad(m)}`
}

export function generateFlights({ from, to, date, travelClass }) {
  const seed = (from + to + date).split('').reduce((a, c) => a + c.charCodeAt(0), 0) || 1
  const rand = seededRandom(seed)
  const count = 5 + Math.floor(rand() * 3)
  const flights = []

  for (let i = 0; i < count; i++) {
    const airline = AIRLINES[Math.floor(rand() * AIRLINES.length)]
    const depMinutes = 240 + Math.floor(rand() * 1080) // between 04:00 and 22:00
    const durationMinutes = 70 + Math.floor(rand() * 150)
    const arrMinutes = depMinutes + durationMinutes
    const stops = rand() > 0.78 ? 1 : 0
    const basePrice = travelClass === 'Business' ? 9000 : 2600
    const price = Math.round((basePrice + rand() * 4200 + durationMinutes * 6) / 10) * 10
    const seatsLeft = 1 + Math.floor(rand() * 9)
    const flightNumber = `${airline.code} ${100 + Math.floor(rand() * 899)}`

    flights.push({
      id: `${flightNumber}-${i}`,
      airline: airline.name,
      airlineCode: airline.code,
      color: airline.color,
      flightNumber,
      from,
      to,
      date,
      depTime: minutesToTime(depMinutes),
      arrTime: minutesToTime(arrMinutes % (24 * 60)),
      durationMinutes,
      stops,
      price,
      seatsLeft,
      travelClass,
    })
  }

  return flights.sort((a, b) => a.depTime.localeCompare(b.depTime))
}

export function formatDuration(mins) {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return `${h}h ${pad(m)}m`
}

export function cityName(code) {
  const found = CITIES.find((c) => c.code === code)
  return found ? found.city : code
}
