import { Fragment, useEffect, useState } from 'react'
import { Container, Card, Row, Col, Table, Spinner, Badge, Accordion } from 'react-bootstrap'
import { supabase } from '../lib/supabase'

interface AdminBooking {
  id: string
  booking_reference: string
  transaction_id: string
  num_travelers: number
  travel_date: string
  hotel_room_type: string | null
  num_nights: number
  total_price: number
  discount_amount: number
  advance_paid: number
  remaining_due: number
  user_code: string | null
  payment_method: string
  otp_verified: boolean
  status: string
  created_at: string
  package_title: string
  region: string
  user_username: string
  user_email: string
  user_full_name: string | null
  user_mobile: string | null
}

interface AdminMeal {
  id: string
  day_number: number
  meal_type: string
  meal_item_name: string
  price: number
}

export default function AdminPanel() {
  const [bookings, setBookings] = useState<AdminBooking[]>([])
  const [mealsByBooking, setMealsByBooking] = useState<Record<string, AdminMeal[]>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('bookings')
      .select(`
        id, booking_reference, transaction_id, num_travelers, travel_date,
        num_nights, total_price, discount_amount, advance_paid, remaining_due,
        user_code, payment_method, otp_verified, status, created_at,
        tour_packages!inner(title, region),
        hotel_rooms!left(room_type),
        profiles!inner(username, email, full_name, mobile)
      `)
      .order('created_at', { ascending: false })
      .then(async ({ data, error }) => {
        if (error) {
          console.error(error)
          setLoading(false)
          return
        }
        const mapped: AdminBooking[] = (data as any[]).map((b) => ({
          id: b.id,
          booking_reference: b.booking_reference,
          transaction_id: b.transaction_id,
          num_travelers: b.num_travelers,
          travel_date: b.travel_date,
          hotel_room_type: b.hotel_rooms?.room_type || null,
          num_nights: b.num_nights,
          total_price: b.total_price,
          discount_amount: b.discount_amount || 0,
          advance_paid: b.advance_paid,
          remaining_due: b.remaining_due,
          user_code: b.user_code || null,
          payment_method: b.payment_method,
          otp_verified: b.otp_verified,
          status: b.status,
          created_at: b.created_at,
          package_title: b.tour_packages?.title || 'Unknown',
          region: b.tour_packages?.region || '',
          user_username: b.profiles?.username || '',
          user_email: b.profiles?.email || '',
          user_full_name: b.profiles?.full_name || null,
          user_mobile: b.profiles?.mobile || null,
        }))
        setBookings(mapped)

        if (mapped.length > 0) {
          const mealsPromises = mapped.map((b) =>
            supabase.from('booking_meals').select('*').eq('booking_id', b.id).order('day_number, meal_type')
          )
          const mealsResults = await Promise.all(mealsPromises)
          const mealsMap: Record<string, AdminMeal[]> = {}
          mapped.forEach((b, i) => {
            mealsMap[b.id] = (mealsResults[i].data as AdminMeal[]) || []
          })
          setMealsByBooking(mealsMap)
        }
        setLoading(false)
      })
  }, [])

  if (loading) return <Container className="py-5 text-center"><Spinner animation="border" /></Container>

  const totalRevenue = bookings.reduce((sum, b) => sum + b.advance_paid, 0)
  const totalDue = bookings.reduce((sum, b) => sum + b.remaining_due, 0)
  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length
  const totalTravelers = bookings.reduce((sum, b) => sum + b.num_travelers, 0)

  return (
    <Container className="py-4 fade-in">
      <h1 className="section-title">Admin Panel</h1>
      <p className="section-subtitle">View all booking details and customer information</p>

      {/* Stats */}
      <Row className="g-3 mb-4">
        <Col sm={6} md={3}>
          <Card className="stat-card p-3">
            <div className="stat-value">{bookings.length}</div>
            <div className="stat-label">Total Bookings</div>
          </Card>
        </Col>
        <Col sm={6} md={3}>
          <Card className="stat-card p-3">
            <div className="stat-value">{confirmedCount}</div>
            <div className="stat-label">Confirmed</div>
          </Card>
        </Col>
        <Col sm={6} md={3}>
          <Card className="stat-card p-3">
            <div className="stat-value">{totalTravelers}</div>
            <div className="stat-label">Total Travelers</div>
          </Card>
        </Col>
        <Col sm={6} md={3}>
          <Card className="stat-card p-3">
            <div className="stat-value">{totalRevenue.toLocaleString()}</div>
            <div className="stat-label">Revenue (Advance) BDT</div>
          </Card>
        </Col>
      </Row>

      <Card className="border-0 shadow-sm mb-3">
        <Card.Header className="bg-white py-3">
          <h5 className="mb-0 fw-bold"><i className="bi bi-table me-2"></i>All Booking Records</h5>
        </Card.Header>
        <Card.Body className="p-0">
          {bookings.length === 0 ? (
            <p className="text-center text-muted py-5 mb-0">No bookings found.</p>
          ) : (
            <div className="table-responsive">
              <Table hover className="admin-table mb-0">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Package</th>
                    <th>Travelers</th>
                    <th>Total</th>
                    <th>Advance</th>
                    <th>Due</th>
                    <th>Method</th>
                    <th>User Code</th>
                    <th>Txn ID</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b, idx) => {
                    const meals = mealsByBooking[b.id] || []
                    return (
                      <Fragment key={b.id}>
                        <tr>
                          <td>
                            <div className="fw-semibold">{b.user_username}</div>
                            <small className="text-muted">{b.user_email}</small>
                          </td>
                          <td>
                            <div>{b.package_title}</div>
                            <small className="text-muted">{b.region}</small>
                          </td>
                          <td>{b.num_travelers}</td>
                          <td className="fw-semibold">{b.total_price.toLocaleString()} BDT</td>
                          <td className="text-success">{b.advance_paid.toLocaleString()}</td>
                          <td className="text-warning">{b.remaining_due.toLocaleString()}</td>
                          <td><Badge bg="secondary">{b.payment_method}</Badge></td>
                          <td><code className="small text-primary">{b.user_code || 'N/A'}</code></td>
                          <td><code className="small">{b.transaction_id}</code></td>
                          <td>
                            <Badge bg={b.status === 'confirmed' ? 'success' : 'warning'}>
                              {b.status}
                            </Badge>
                            {b.otp_verified && <Badge bg="info" className="ms-1">OTP</Badge>}
                          </td>
                          <td>
                            <Accordion>
                              <Accordion.Item eventKey={String(idx)}>
                                <Accordion.Header className="p-0">
                                  <i className="bi bi-eye text-primary"></i>
                                </Accordion.Header>
                                <Accordion.Body>
                                  <Row>
                                    <Col md={6}>
                                      <h6 className="fw-bold mb-2">Customer Info</h6>
                                      <Table size="sm">
                                        <tbody>
                                          <tr><td className="text-muted">Username</td><td>{b.user_username}</td></tr>
                                          <tr><td className="text-muted">Email</td><td>{b.user_email}</td></tr>
                                          <tr><td className="text-muted">Full Name</td><td>{b.user_full_name || 'N/A'}</td></tr>
                                          <tr><td className="text-muted">Mobile</td><td>{b.user_mobile || 'N/A'}</td></tr>
                                        </tbody>
                                      </Table>
                                    </Col>
                                    <Col md={6}>
                                      <h6 className="fw-bold mb-2">Booking Info</h6>
                                      <Table size="sm">
                                        <tbody>
                                          <tr><td className="text-muted">Ref</td><td><code>{b.booking_reference}</code></td></tr>
                                          <tr><td className="text-muted">User Code</td><td><code className="text-primary">{b.user_code || 'N/A'}</code></td></tr>
                                          <tr><td className="text-muted">Travel Date</td><td>{b.travel_date || 'N/A'}</td></tr>
                                          <tr><td className="text-muted">Hotel Room</td><td>{b.hotel_room_type || 'None'}</td></tr>
                                          <tr><td className="text-muted">Nights</td><td>{b.num_nights}</td></tr>
                                          <tr><td className="text-muted">Booked On</td><td>{new Date(b.created_at).toLocaleString()}</td></tr>
                                        </tbody>
                                      </Table>
                                    </Col>
                                  </Row>
                                  {meals.length > 0 && (
                                    <div className="mt-2">
                                      <h6 className="fw-bold mb-2">Meal Selections</h6>
                                      {[...new Set(meals.map((m) => m.day_number))].sort((a, c) => a - c).map((day) => (
                                        <div key={day} className="mb-1">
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
                            </Accordion>
                          </td>
                        </tr>
                      </Fragment>
                    )
                  })}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  )
}
