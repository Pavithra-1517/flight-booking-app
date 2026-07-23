import { useEffect, useState } from 'react'
import SignUpPage from './components/SignUpPage.jsx'
import NavBar from './components/NavBar.jsx'
import HomePage from './components/HomePage.jsx'
import FlightResults from './components/FlightResults.jsx'
import SeatMap from './components/SeatMap.jsx'
import BaggageAddons from './components/BaggageAddons.jsx'
import PassengerForm from './components/PassengerForm.jsx'
import PaymentPage from './components/PaymentPage.jsx'
import BoardingPass from './components/BoardingPass.jsx'
import MyTrips from './components/MyTrips.jsx'
import ProfilePage from './components/ProfilePage.jsx'
import Toast from './components/Toast.jsx'
import { generateFlights } from './data/flights.js'
import { fetchLiveFlights } from './data/liveFlights.js'
import {
  getUser,
  saveUser,
  clearUser,
  getBookings,
  addBooking,
  cancelBooking,
  getTheme,
  saveTheme,
  getRecentSearches,
  addRecentSearch,
  getWishlist,
  toggleWishlist,
} from './utils/storage.js'

function generatePNR() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  let out = ''
  for (let i = 0; i < 6; i++) out += letters[Math.floor(Math.random() * letters.length)]
  return out
}

function buildLegs(sp) {
  if (sp.tripType === 'multicity') {
    return sp.legs.map((l, i) => ({ ...l, label: `Flight ${i + 1}` }))
  }
  if (sp.tripType === 'roundtrip') {
    return [
      { from: sp.from, to: sp.to, date: sp.date, label: 'Departure' },
      { from: sp.to, to: sp.from, date: sp.returnDate, label: 'Return' },
    ]
  }
  return [{ from: sp.from, to: sp.to, date: sp.date, label: 'Flight' }]
}

const RESULT_PAGES = ['results', 'seats', 'baggage', 'passengers', 'payment', 'confirmation']

export default function App() {
  const [user, setUser] = useState(() => getUser())
  const [theme, setTheme] = useState(() => getTheme())
  const [page, setPage] = useState('home')
  const [bookings, setBookings] = useState(() => getBookings())
  const [recentSearches, setRecentSearches] = useState(() => getRecentSearches())
  const [wishlist, setWishlist] = useState(() => getWishlist())
  const [toast, setToast] = useState('')

  // active trip-in-progress state
  const [trip, setTrip] = useState(null) // { tripType, legs, passengers, travelClass }
  const [legIndex, setLegIndex] = useState(0)
  const [flights, setFlights] = useState([])
  const [selectedLegs, setSelectedLegs] = useState([]) // [{label, flight}]
  const [seatLegIndex, setSeatLegIndex] = useState(0)
  const [seatSelections, setSeatSelections] = useState([]) // [{seats, fee}] parallel to selectedLegs
  const [baggageAddons, setBaggageAddons] = useState([])
  const [baggageFee, setBaggageFee] = useState(0)
  const [passengersInfo, setPassengersInfo] = useState([])
  const [currentBooking, setCurrentBooking] = useState(null)
  const [isSearching, setIsSearching] = useState(false)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 3000)
    return () => clearTimeout(t)
  }, [toast])

  const handleSignUp = (info) => {
    saveUser(info)
    setUser(info)
  }

  const handleToggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    saveTheme(next)
  }

  const resetToHome = () => {
    setPage('home')
    setTrip(null)
    setLegIndex(0)
    setFlights([])
    setSelectedLegs([])
    setSeatLegIndex(0)
    setSeatSelections([])
    setBaggageAddons([])
    setBaggageFee(0)
    setPassengersInfo([])
    setCurrentBooking(null)
  }

  const loadFlightsForLeg = async (leg, sp) => {
    setIsSearching(true)
    try {
      const live = await fetchLiveFlights({
        from: leg.from,
        to: leg.to,
        date: leg.date,
        travelClass: sp.travelClass,
        passengers: sp.passengers,
      })
      if (live && live.length > 0) {
        setFlights(live)
        setIsSearching(false)
        return
      }
      throw new Error('No live offers returned')
    } catch (err) {
      setFlights(generateFlights({ from: leg.from, to: leg.to, date: leg.date, travelClass: sp.travelClass }))
      setToast('Showing demo flights — live search unavailable (is the backend server running?)')
      setIsSearching(false)
    }
  }

  const handleSearch = (sp) => {
    const legs = buildLegs(sp)
    const newTrip = { ...sp, legs }
    setTrip(newTrip)
    setLegIndex(0)
    setSelectedLegs([])
    setSeatLegIndex(0)
    setSeatSelections([])
    loadFlightsForLeg(legs[0], sp)
    if (sp.from && sp.to) {
      addRecentSearch(sp)
      setRecentSearches(getRecentSearches())
    }
    setPage('results')
  }

  const handleSelectFlight = (flight) => {
    const leg = trip.legs[legIndex]
    const nextSelected = [...selectedLegs, { label: leg.label, flight }]
    setSelectedLegs(nextSelected)

    if (legIndex + 1 < trip.legs.length) {
      const nextIndex = legIndex + 1
      const nl = trip.legs[nextIndex]
      setLegIndex(nextIndex)
      loadFlightsForLeg(nl, trip)
      setPage('results')
    } else {
      setSeatLegIndex(0)
      setPage('seats')
    }
  }

  const handleSeatConfirm = (seats, fee) => {
    const next = [...seatSelections]
    next[seatLegIndex] = { seats, fee }
    setSeatSelections(next)

    if (seatLegIndex + 1 < selectedLegs.length) {
      setSeatLegIndex(seatLegIndex + 1)
    } else {
      setPage('baggage')
    }
  }

  const handleBaggageConfirm = (addons, fee) => {
    setBaggageAddons(addons)
    setBaggageFee(fee)
    setPage('passengers')
  }

  const seatFeeTotal = seatSelections.reduce((sum, s) => sum + (s?.fee || 0), 0)
  const baseFare = selectedLegs.reduce((sum, sl) => sum + sl.flight.price, 0) * (trip?.passengers || 1)
  const runningTotal = baseFare + seatFeeTotal

  const handlePassengersConfirm = (passengers) => {
    setPassengersInfo(passengers)
    setPage('payment')
  }

  const fareBreakdown = [
    { label: `Base fare × ${trip?.passengers || 1} traveller${(trip?.passengers || 1) > 1 ? 's' : ''}`, amount: baseFare },
    { label: 'Seat selection', amount: seatFeeTotal },
    { label: 'Baggage & extras', amount: baggageFee },
  ]
  const grandTotal = baseFare + seatFeeTotal + baggageFee

  const handlePay = () => {
    const pnr = generatePNR()
    const booking = {
      pnr,
      tripType: trip.tripType,
      legs: selectedLegs.map((sl, i) => ({
        label: sl.label,
        flight: sl.flight,
        seats: seatSelections[i]?.seats || [],
      })),
      passengers: passengersInfo,
      addons: baggageAddons,
      fareBreakdown,
      total: grandTotal,
      status: 'confirmed',
      bookedAt: new Date().toISOString(),
    }
    addBooking(booking)
    setBookings(getBookings())
    setCurrentBooking(booking)
    setToast('Payment successful! Boarding pass is ready.')
    setPage('confirmation')
  }

  const handleCancelBooking = (pnr) => {
    setBookings(cancelBooking(pnr))
    setToast('Trip cancelled.')
  }

  const handleToggleWishlist = (code) => {
    setWishlist(toggleWishlist(code))
  }

  const handleSaveProfile = (updated) => {
    const merged = { ...user, ...updated }
    saveUser(merged)
    setUser(merged)
    setToast('Profile updated')
  }

  const handleLogout = () => {
    clearUser()
    setUser(null)
    resetToHome()
  }

  if (!user) {
    return <SignUpPage onSignUp={handleSignUp} />
  }

  return (
    <div className="app-shell">
      <NavBar
        page={RESULT_PAGES.includes(page) ? 'home' : page}
        onNavigate={(p) => (p === 'home' ? resetToHome() : setPage(p))}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        user={user}
      />

      <main>
        {page === 'home' && (
          <HomePage
            onSearch={handleSearch}
            recentSearches={recentSearches}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            userName={user.name}
          />
        )}

        {page === 'results' && trip && isSearching && (
          <div className="empty-state">
            <span className="empty-icon">✈</span>
            <h2>Searching live flights…</h2>
            <p>Talking to Duffel for real fares and schedules.</p>
          </div>
        )}

        {page === 'results' && trip && !isSearching && (
          <FlightResults
            flights={flights}
            searchParams={{
              from: trip.legs[legIndex].from,
              to: trip.legs[legIndex].to,
              date: trip.legs[legIndex].date,
              passengers: trip.passengers,
              travelClass: trip.travelClass,
            }}
            legLabel={trip.legs.length > 1 ? trip.legs[legIndex].label : null}
            onSelect={handleSelectFlight}
            onBack={resetToHome}
          />
        )}

        {page === 'seats' && selectedLegs[seatLegIndex] && (
          <SeatMap
            flight={selectedLegs[seatLegIndex].flight}
            passengerCount={trip.passengers}
            initialSeats={seatSelections[seatLegIndex]?.seats}
            onConfirm={handleSeatConfirm}
            onBack={() => (seatLegIndex > 0 ? setSeatLegIndex(seatLegIndex - 1) : setPage('results'))}
          />
        )}

        {page === 'baggage' && trip && (
          <BaggageAddons
            passengerCount={trip.passengers}
            initialAddons={baggageAddons}
            onConfirm={handleBaggageConfirm}
            onBack={() => {
              setSeatLegIndex(selectedLegs.length - 1)
              setPage('seats')
            }}
          />
        )}

        {page === 'passengers' && trip && (
          <PassengerForm
            legs={selectedLegs.map((sl) => ({ label: sl.label, from: sl.flight.from, to: sl.flight.to }))}
            passengerCount={trip.passengers}
            fareTotal={runningTotal}
            onConfirm={handlePassengersConfirm}
            onBack={() => setPage('baggage')}
            user={user}
          />
        )}

        {page === 'payment' && trip && (
          <PaymentPage breakdown={fareBreakdown} total={grandTotal} onPay={handlePay} onBack={() => setPage('passengers')} />
        )}

        {page === 'confirmation' && currentBooking && (
          <BoardingPass booking={currentBooking} onNewSearch={resetToHome} />
        )}

        {page === 'trips' && <MyTrips bookings={bookings} onBookNew={resetToHome} onCancelBooking={handleCancelBooking} />}

        {page === 'profile' && (
          <ProfilePage
            user={user}
            onSave={handleSaveProfile}
            onLogout={handleLogout}
            tripsCount={bookings.length}
          />
        )}
      </main>

      <footer className="site-footer">
        <span>SkyRoute is a demo booking flow — no real payments or tickets are issued.</span>
      </footer>

      <Toast message={toast} />
    </div>
  )
}
