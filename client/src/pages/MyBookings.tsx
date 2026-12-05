import { useEffect, useState } from 'react'
import { Container, Card, Row, Col, Badge, Spinner, Alert, Table, Accordion } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { Booking, BookingMeal } from '../types'

interface BookingWithPackage extends Booking {
  package_title: string
  region: string
  hotel_room_type: string | null
}

export default function MyBookings() {
  const { session } = useAuth()
  const [bookings, setBookings] = useState<BookingWithPackage[]>([])
  const [mealsByBooking, setMealsByBooking] = useState<Record<string, BookingMeal[]>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!session) return
    Promise.all([
      supabase
        .from('bookings')
        .select(`
          *,
          tour_packages!inner(title, region),
          hotel_rooms(room_type)
        `)
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false }),
    ]).then(async ([bookingsRes]) => {
      const data = (bookingsRes.data as any[]) || []
      const mapped: BookingWithPackage[] = data.map((b) => ({
        ...b,
        package_title: b.tour_packages?.title || 'Unknown',
        region: b.tour_packages?.region || '',
        hotel_room_type: b.hotel_rooms?.room_type || null,
      }))
      setBookings(mapped)

      // Load meals for each booking
      if (mapped.length > 0) {
        const mealsPromises = mapped.map((b) =>
          supabase.from('booking_meals').select('*').eq('booking_id', b.id).order('day_number, meal_type')
        )
        const mealsResults = await Promise.all(mealsPromises)
        const mealsMap: Record<string, BookingMeal[]> = {}
        mapped.forEach((b, i) => {
          mealsMap[b.id] = (mealsResults[i].data as BookingMeal[]) || []
        })
        setMealsByBooking(mealsMap)
      }

      setLoading(false)
    })
  }, [session])

  if (loading) return <Container className="py-5 text-center"><Spinner animation="border" /></Container>

  return (
    <Container className="py-4 fade-in">
      <h1 className="section-title">My Bookings</h1>
      <p className="section-subtitle">View and manage your tour bookings</p>

      {bookings.length === 0 ? (
        <Card className="text-center py-5 border-0 shadow-sm">
          <Card.Body>
            <i className="bi bi-calendar-x" style={{ fontSize: '3rem', color: '#cbd5e0' }}></i>
            <h5 className="mt-3">No bookings yet</h5>
            <p className="text-muted">Browse our tour packages and book your first trip!</p>
            <Link to="/packages" className="btn btn-primary">Browse Packages</Link>
          </Card.Body>
        </Card>
      ) : (
        <Accordion>
          {bookings.map((b, idx) => {
            const meals = mealsByBooking[b.id] || []
            const daysWithMeals = [...new Set(meals.map((m) => m.day_number))].sort((a, c) => a - c)
            return (
              <Accordion.Item key={b.id} eventKey={String(idx)}>
                <Accordion.Header>
                  <div className="d-flex justify-content-between align-items-center w-100 me-3 flex-wrap gap-2">
                    <div>
                      <strong>{b.package_title}</strong>
                      <span className="text-muted ms-2 small">({b.region})</span>
                    </div>
                    <div className="d-flex gap-2">
                      <Badge bg={b.status === 'confirmed' ? 'success' : 'warning'}>
                        {b.status}
                      </Badge>
                      {b.otp_verified && <Badge bg="info"><i className="bi bi-shield-check me-1"></i>OTP Verified</Badge>}
                    </div>
                  </div>
                </Accordion.Header>
                <Accordion.Body>
                  <Row>
                    <Col md={6}>
                      <Table size="sm" className="mb-0">
                        <tbody>
                          <tr><td className="text-muted">Booking Ref</td><td><strong>{b.booking_reference}</strong></td></tr>
                          <tr><td className="text-muted">User Code</td><td><strong className="text-primary" style={{letterSpacing:'0.1em'}}>{b.user_code || 'N/A'}</strong></td></tr>
                          <tr><td className="text-muted">Transaction ID</td><td><code>{b.transaction_id}</code></td></tr>
                          <tr><td className="text-muted">Travel Date</td><td>{b.travel_date || 'Not set'}</td></tr>
                          <tr><td className="text-muted">Travelers</td><td>{b.num_travelers}</td></tr>
                          <tr><td className="text-muted">Hotel Room</td><td>{b.hotel_room_type || 'None'}</td></tr>
                          <tr><td className="text-muted">Nights</td><td>{b.num_nights}</td></tr>
                          <tr><td className="text-muted">Payment Method</td><td>{b.payment_method}</td></tr>
                        </tbody>
                      </Table>
                    </Col>
                    <Col md={6}>
                      <Table size="sm" className="mb-0">
                        <tbody>
                          <tr><td className="text-muted">Total Price</td><td><strong>{b.total_price.toLocaleString()} BDT</strong></td></tr>
                          {b.discount_amount > 0 && (
                            <tr><td className="text-muted">Discount (35%)</td><td className="text-success">-{b.discount_amount.toLocaleString()} BDT</td></tr>
                          )}
                          <tr><td className="text-muted">Advance Paid (50%)</td><td className="text-success">{b.advance_paid.toLocaleString()} BDT</td></tr>
                          <tr><td className="text-muted">Remaining Due</td><td className="text-warning fw-semibold">{b.remaining_due.toLocaleString()} BDT</td></tr>
                          <tr><td className="text-muted">Booked On</td><td>{new Date(b.created_at).toLocaleDateString()}</td></tr>
                        </tbody>
                      </Table>
                    </Col>
                  </Row>

                  {meals.length > 0 && (
                    <div className="mt-3">
                      <h6 className="fw-bold mb-2"><i className="bi bi-egg-fried me-1"></i>Meal Selections</h6>
                      {daysWithMeals.map((day) => (
                        <div key={day} className="mb-2">
                          <strong className="small">Day {day}:</strong>{' '}
                          {meals
                            .filter((m) => m.day_number === day)
                            .map((m) => `${m.meal_item_name} (${m.meal_type})`)
                            .join(' · ')}
                        </div>
                      ))}
                    </div>
                  )}
                </Accordion.Body>
              </Accordion.Item>
            )
          })}
        </Accordion>
      )}
    </Container>
  )
}
