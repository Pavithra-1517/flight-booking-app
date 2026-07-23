import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

const DUFFEL_TOKEN = process.env.DUFFEL_TOKEN
const PORT = process.env.PORT || 4000

// Rough, static FX rates to INR just for display purposes (Duffel's test
// sandbox airline returns fake prices, often in GBP/USD/EUR).
const FX_TO_INR = { GBP: 105, USD: 86, EUR: 92, INR: 1 }

const AIRLINE_COLORS = {
  ZZ: '#0B1E3D', // Duffel Airways (sandbox)
  '6E': '#0B1E3D',
  AI: '#C0392B',
  UK: '#5B3A8E',
  SG: '#E4572E',
  QP: '#E4572E',
}

function colorFor(code) {
  return AIRLINE_COLORS[code] || '#3E7CB1'
}

function parseISODuration(iso) {
  if (!iso) return 0
  const match = /PT(?:(\d+)H)?(?:(\d+)M)?/.exec(iso)
  if (!match) return 0
  const h = parseInt(match[1] || '0', 10)
  const m = parseInt(match[2] || '0', 10)
  return h * 60 + m
}

function timePart(isoDateTime) {
  if (!isoDateTime) return '--:--'
  const t = isoDateTime.split('T')[1] || ''
  return t.slice(0, 5)
}

function mapOffer(offer, passengerCount, cabinClassLabel) {
  const slice = offer.slices[0]
  const segments = slice.segments
  const firstSeg = segments[0]
  const lastSeg = segments[segments.length - 1]

  const totalAmount = parseFloat(offer.total_amount)
  const currency = offer.total_currency || 'GBP'
  const rate = FX_TO_INR[currency] || 1
  const perPassengerINR = (totalAmount * rate) / Math.max(passengerCount, 1)

  const durationMinutes = segments.reduce((sum, s) => sum + parseISODuration(s.duration), 0)
  const airlineCode = firstSeg.marketing_carrier?.iata_code || offer.owner?.iata_code || 'ZZ'
  const airlineName = firstSeg.marketing_carrier?.name || offer.owner?.name || 'Airline'
  const flightNumber = `${airlineCode} ${firstSeg.marketing_carrier_flight_number || ''}`.trim()

  const seedNum = offer.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)

  return {
    id: offer.id,
    airline: airlineName,
    airlineCode,
    color: colorFor(airlineCode),
    flightNumber,
    from: firstSeg.origin?.iata_code,
    to: lastSeg.destination?.iata_code,
    date: (firstSeg.departing_at || '').split('T')[0],
    depTime: timePart(firstSeg.departing_at),
    arrTime: timePart(lastSeg.arriving_at),
    durationMinutes,
    stops: segments.length - 1,
    price: Math.round(perPassengerINR / 10) * 10,
    seatsLeft: 1 + (seedNum % 9),
    travelClass: cabinClassLabel,
    live: true,
    rawTotal: totalAmount,
    rawCurrency: currency,
  }
}

app.post('/api/flights', async (req, res) => {
  try {
    if (!DUFFEL_TOKEN) {
      return res.status(500).json({ error: 'Server is missing DUFFEL_TOKEN. Add it to server/.env and restart.' })
    }

    const { from, to, date, travelClass, passengers } = req.body
    if (!from || !to || !date) {
      return res.status(400).json({ error: 'from, to and date are required' })
    }

    const cabinClass = travelClass === 'Business' ? 'business' : 'economy'
    const passengerCount = Number(passengers) > 0 ? Number(passengers) : 1

    const duffelRes = await fetch('https://api.duffel.com/air/offer_requests?return_offers=true', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${DUFFEL_TOKEN}`,
        'Duffel-Version': 'v2',
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        data: {
          slices: [{ origin: from, destination: to, departure_date: date }],
          passengers: Array.from({ length: passengerCount }, () => ({ type: 'adult' })),
          cabin_class: cabinClass,
        },
      }),
    })

    const json = await duffelRes.json()

    if (!duffelRes.ok) {
      const message = json.errors?.[0]?.message || 'Duffel API request failed'
      return res.status(duffelRes.status).json({ error: message, details: json.errors })
    }

    const offers = (json.data?.offers || []).slice(0, 12)
    const flights = offers.map((o) => mapOffer(o, passengerCount, travelClass)).sort((a, b) => a.price - b.price)

    res.json({ flights })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Unexpected server error', details: String(err) })
  }
})

app.get('/api/health', (req, res) => res.json({ ok: true }))

app.listen(PORT, () => {
  console.log(`SkyRoute Duffel proxy running on http://localhost:${PORT}`)
})
