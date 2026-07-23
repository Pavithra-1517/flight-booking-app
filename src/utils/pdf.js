import { jsPDF } from 'jspdf'
import { cityName } from '../data/flights.js'

export function downloadTicketPDF(booking) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  let y = 50

  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('SkyRoute — E-Ticket', 40, y)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(`PNR: ${booking.pnr}`, pageWidth - 160, y)
  y += 30

  doc.setDrawColor(200)
  doc.line(40, y, pageWidth - 40, y)
  y += 25

  booking.legs.forEach((leg, legIdx) => {
    if (y > 700) {
      doc.addPage()
      y = 50
    }
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.text(`${leg.label || `Flight ${legIdx + 1}`}: ${cityName(leg.flight.from)} → ${cityName(leg.flight.to)}`, 40, y)
    y += 18

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(
      `${leg.flight.airline} ${leg.flight.flightNumber}  ·  ${leg.flight.date}  ·  Dep ${leg.flight.depTime} — Arr ${leg.flight.arrTime}  ·  ${leg.flight.travelClass}`,
      40,
      y
    )
    y += 22

    booking.passengers.forEach((p, pIdx) => {
      const seat = leg.seats?.[pIdx] || '—'
      doc.text(`Passenger: ${p.name}  (Age ${p.age}, ${p.gender})   Seat ${seat}`, 50, y)
      y += 16
    })
    y += 12
  })

  doc.line(40, y, pageWidth - 40, y)
  y += 25

  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('Fare breakdown', 40, y)
  y += 18
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  ;(booking.fareBreakdown || []).forEach((line) => {
    doc.text(line.label, 50, y)
    doc.text(`Rs. ${line.amount.toLocaleString('en-IN')}`, pageWidth - 130, y)
    y += 16
  })
  y += 6
  doc.setFont('helvetica', 'bold')
  doc.text('Total paid', 50, y)
  doc.text(`Rs. ${booking.total.toLocaleString('en-IN')}`, pageWidth - 130, y)

  y += 40
  doc.setFontSize(8)
  doc.setFont('helvetica', 'italic')
  doc.text('SkyRoute is a demo booking flow — no real payments or tickets are issued.', 40, y)

  doc.save(`SkyRoute-${booking.pnr}.pdf`)
}
