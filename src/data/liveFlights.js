const API_BASE = 'http://localhost:4000'

export async function fetchLiveFlights({ from, to, date, travelClass, passengers }) {
  const res = await fetch(`${API_BASE}/api/flights`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, date, travelClass, passengers }),
  })

  const json = await res.json()

  if (!res.ok) {
    throw new Error(json.error || 'Live flight search failed')
  }

  return json.flights
}
