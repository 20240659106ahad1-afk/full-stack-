import { useEffect, useState, useMemo, type FormEvent } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  Container, Row, Col, Card, Form, Button, Spinner, Alert, Nav, Tab, Badge, InputGroup, Modal,
} from 'react-bootstrap'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { TourPackage, HotelRoom, MealItem } from '../types'
import { getTourPackageImage } from '../lib/packageImages'

interface DayMeals {
  breakfast: MealItem | null
  lunch: MealItem | null
  dinner: MealItem | null
}

interface BookingSuccess {
  userCode: string
  bookingRef: string
  total: number
  advance: number
  due: number
  discount: number
  packageName: string
  travelDate: string
  travelers: number
}

export default function BookingPage() {
  const { packageId } = useParams<{ packageId: string }>()
  const navigate = useNavigate()
  const { session } = useAuth()

  const [pkg, setPkg] = useState<TourPackage | null>(null)
  const [rooms, setRooms] = useState<HotelRoom[]>([])
  const [meals, setMeals] = useState<MealItem[]>([])
  const [bookedSeats, setBookedSeats] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('details')
  const [showSuccess, setShowSuccess] = useState(false)
  const [successData, setSuccessData] = useState<BookingSuccess | null>(null)

  // Booking form state
  const [numTravelers, setNumTravelers] = useState(1)
  const [travelDate, setTravelDate] = useState('')
  const [roomId, setRoomId] = useState('')
  const [numNights, setNumNights] = useState(1)
  const [paymentMethod, setPaymentMethod] = useState('bKash')
  const [dayMeals, setDayMeals] = useState<Record<number, DayMeals>>({})
  const [activeDay, setActiveDay] = useState(1)

  // OTP state
  const [showOtpModal, setShowOtpModal] = useState(false)
  const [otpInput, setOtpInput] = useState('')
  const [otpError, setOtpError] = useState('')
  const [otpSending, setOtpSending] = useState(false)
  const [generatedTransactionId, setGeneratedTransactionId] = useState('')

  const remainingCapacity = pkg ? pkg.capacity - bookedSeats : 0
  const canBook = remainingCapacity >= numTravelers

  const days = useMemo(() => {
    if (!pkg) return []
    return Array.from({ length: pkg.duration_days }, (_, i) => i + 1).slice(0, 7)
  }, [pkg])

  useEffect(() => {
    if (!packageId) return
    Promise.all([
      supabase.from('tour_packages').select('*').eq('id', packageId).maybeSingle(),
      supabase.from('hotel_rooms').select('*').order('price_per_night', { ascending: true }),
      supabase.from('meal_items').select('*').order('meal_type, price'),
      supabase.from('bookings').select('num_travelers').eq('package_id', packageId).neq('status', 'cancelled'),
    ]).then(([pkgRes, roomsRes, mealsRes, bookingsRes]) => {
      setPkg(pkgRes.data as TourPackage | null)
      setRooms((roomsRes.data as HotelRoom[]) || [])
      setMeals((mealsRes.data as MealItem[]) || [])
      const bookings = (bookingsRes.data as { num_travelers: number }[]) || []
      setBookedSeats(bookings.reduce((sum, b) => sum + b.num_travelers, 0))
      setLoading(false)
    })
  }, [packageId])

  useEffect(() => {
    if (pkg && days.length > 0 && Object.keys(dayMeals).length === 0) {
      const init: Record<number, DayMeals> = {}
      days.forEach((d) => { init[d] = { breakfast: null, lunch: null, dinner: null } })
      setDayMeals(init)
    }
  }, [pkg, days, dayMeals])

  const breakfastItems = meals.filter((m) => m.meal_type === 'breakfast')
  const lunchItems = meals.filter((m) => m.meal_type === 'lunch')
  const dinnerItems = meals.filter((m) => m.meal_type === 'dinner')

  // Price calculations
  const packageTotal = pkg ? pkg.price_per_person * numTravelers : 0
  const selectedRoom = rooms.find((r) => r.id === roomId)
  const hotelTotal = selectedRoom ? selectedRoom.price_per_night * numNights : 0
  const mealsTotal = Object.values(dayMeals).reduce((sum, dm) => {
    return sum + (dm.breakfast?.price || 0) + (dm.lunch?.price || 0) + (dm.dinner?.price || 0)
  }, 0)
  const mealsTotalForAll = mealsTotal * numTravelers
  const subtotal = packageTotal + hotelTotal + mealsTotalForAll

  // 35% discount if bill > 5000
  const eligibleForDiscount = subtotal > 5000
  const discountAmount = eligibleForDiscount ? Math.round(subtotal * 0.35) : 0
  const grandTotal = subtotal - discountAmount

  // Half amount as advance
  const advancePaid = Math.round(grandTotal / 2)
  const remainingDue = grandTotal - advancePaid

  const handleMealSelect = (day: number, mealType: 'breakfast' | 'lunch' | 'dinner', item: MealItem | null) => {
    setDayMeals((prev) => ({
      ...prev,
      [day]: { ...prev[day], [mealType]: item },
    }))
  }

  const generateTransactionId = () => {
    const ts = Date.now().toString(36).toUpperCase()
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase()
    return `TXN${ts}${rand}`
  }

  const generateUserCode = () => {
    return `BDT-${crypto.randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`
  }

  const handlePaymentSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!session || !pkg) return
    if (!canBook) {
      setError('Not enough seats available for the number of travelers.')
      return
    }
    if (!travelDate) {
      setError('Please select a travel date.')
      setActiveTab('details')
      return
    }
    setSubmitting(true)

    const txnId = generateTransactionId()
    setGeneratedTransactionId(txnId)

    try {
      setOtpSending(true)
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString()
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000).toISOString()

      const functionUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-otp`
      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          email: session.user.email,
          otp_code: otpCode,
          transaction_id: txnId,
        }),
      })

      if (!response.ok) {
        const errText = await response.text()
        throw new Error(`Failed to send OTP: ${errText}`)
      }

      const { error: otpErr } = await supabase.from('otp_codes').insert({
        email: session.user.email,
        code: otpCode,
        transaction_id: txnId,
        expires_at: otpExpiry,
        used: false,
      })
      if (otpErr) throw otpErr

      setOtpSending(false)
      setShowOtpModal(true)
    } catch (err) {
      const message = err instanceof Error
        ? err.message
        : typeof err === 'object' && err !== null && 'message' in err && typeof err.message === 'string'
          ? err.message
          : 'An error occurred while starting booking confirmation'
      setError(message)
      setOtpSending(false)
      setSubmitting(false)
    }
  }

  const verifyOtpAndConfirm = async () => {
    setOtpError('')
    if (!session || !pkg) return

    try {
      const { data: otpData, error: otpErr } = await supabase
        .from('otp_codes')
        .select('id, expires_at, used')
        .eq('email', session.user.email)
        .eq('code', otpInput)
        .eq('transaction_id', generatedTransactionId)
        .eq('used', false)
        .maybeSingle()

      if (otpErr || !otpData) {
        setOtpError('Invalid OTP code. Please check and try again.')
        return
      }
      if (new Date(otpData.expires_at) < new Date()) {
        setOtpError('OTP has expired. Please request a new one.')
        return
      }

      const bookingRef = `BK${Date.now().toString(36).toUpperCase()}`
      let bookingData: { id: string; user_code: string } | null = null

      for (let attempt = 0; attempt < 3; attempt++) {
        const { data, error } = await supabase
          .from('bookings')
          .insert({
            user_id: session.user.id,
            package_id: pkg.id,
            booking_reference: bookingRef,
            num_travelers: numTravelers,
            travel_date: travelDate,
            hotel_room_id: roomId || null,
            num_nights: numNights,
            total_price: grandTotal,
            discount_amount: discountAmount,
            advance_paid: advancePaid,
            remaining_due: remainingDue,
            payment_method: paymentMethod,
            transaction_id: generatedTransactionId,
            user_code: generateUserCode(),
            otp_verified: true,
            status: 'confirmed',
          })
          .select('id, user_code')
          .single()

        if (!error) {
          bookingData = data
          break
        }
        if (error.code !== '23505' || attempt === 2) throw error
      }
      if (!bookingData) throw new Error('Could not create a unique booking code. Please try again.')

      const mealInserts: { booking_id: string; day_number: number; meal_type: string; meal_item_id: string; meal_item_name: string; price: number }[] = []
      Object.entries(dayMeals).forEach(([day, dm]) => {
        const dayNum = parseInt(day)
        if (dm.breakfast) mealInserts.push({ booking_id: bookingData.id, day_number: dayNum, meal_type: 'breakfast', meal_item_id: dm.breakfast.id, meal_item_name: dm.breakfast.name, price: dm.breakfast.price })
        if (dm.lunch) mealInserts.push({ booking_id: bookingData.id, day_number: dayNum, meal_type: 'lunch', meal_item_id: dm.lunch.id, meal_item_name: dm.lunch.name, price: dm.lunch.price })
        if (dm.dinner) mealInserts.push({ booking_id: bookingData.id, day_number: dayNum, meal_type: 'dinner', meal_item_id: dm.dinner.id, meal_item_name: dm.dinner.name, price: dm.dinner.price })
      })

      if (mealInserts.length > 0) {
        const { error: mealsErr } = await supabase.from('booking_meals').insert(mealInserts)
        if (mealsErr) throw mealsErr
      }

      const { error: updateOtpErr } = await supabase
        .from('otp_codes')
        .update({ used: true })
        .eq('id', otpData.id)
      if (updateOtpErr) throw updateOtpErr

      setShowOtpModal(false)
      setSubmitting(false)
      setSuccessData({
        userCode: bookingData.user_code,
        bookingRef,
        total: grandTotal,
        advance: advancePaid,
        due: remainingDue,
        discount: discountAmount,
        packageName: pkg.title,
        travelDate,
        travelers: numTravelers,
      })
      setShowSuccess(true)
    } catch (err) {
      const message = err instanceof Error
        ? err.message
        : typeof err === 'object' && err !== null && 'message' in err && typeof err.message === 'string'
          ? err.message
          : 'An error occurred while confirming booking'
      setOtpError(message)
    }
  }

  if (loading) return <Container className="py-5 text-center"><Spinner animation="border" /></Container>
  if (!pkg) return <Container className="py-5"><Alert variant="warning">Package not found.</Alert></Container>

  // Booking success screen
  if (showSuccess && successData) {
    return (
      <Container className="py-5 fade-in">
        <Row className="justify-content-center">
          <Col md={7}>
            <Card className="border-0 shadow-lg text-center">
              <Card.Body className="p-5">
                <div style={{ width: '80px', height: '80px', margin: '0 auto' }} className="d-flex align-items-center justify-content-center rounded-circle bg-success-subtle mb-3">
                  <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '3rem' }}></i>
                </div>
                <h2 className="fw-bold text-success mb-2">Booking Successful!</h2>
                <p className="text-muted mb-4">Your tour has been confirmed. Save your user code — you'll need to show it to the traveler on the day of your trip.</p>

                <div className="bg-light rounded-3 p-4 mb-4">
                  <p className="text-muted small mb-1">Your User Code</p>
                  <h3 className="fw-bold text-primary mb-0" style={{ letterSpacing: '0.15em' }}>{successData.userCode}</h3>
                  <p className="small text-muted mt-2 mb-0">Show this code to your traveler on the trip day.</p>
                </div>

                <Row className="text-start mb-4">
                  <Col xs={6}>
                    <div className="mb-3">
                      <p className="text-muted small mb-0">Package</p>
                      <p className="fw-bold mb-0">{successData.packageName}</p>
                    </div>
                    <div className="mb-3">
                      <p className="text-muted small mb-0">Travel Date</p>
                      <p className="fw-bold mb-0">{successData.travelDate}</p>
                    </div>
                    <div className="mb-3">
                      <p className="text-muted small mb-0">Travelers</p>
                      <p className="fw-bold mb-0">{successData.travelers}</p>
                    </div>
                  </Col>
                  <Col xs={6}>
                    <div className="mb-3">
                      <p className="text-muted small mb-0">Total Amount</p>
                      <p className="fw-bold mb-0">{successData.total.toLocaleString()} BDT</p>
                    </div>
                    {successData.discount > 0 && (
                      <div className="mb-3">
                        <p className="text-muted small mb-0">Discount (35%)</p>
                        <p className="fw-bold text-success mb-0">-{successData.discount.toLocaleString()} BDT</p>
                      </div>
                    )}
                    <div className="mb-3">
                      <p className="text-muted small mb-0">Advance Paid (50%)</p>
                      <p className="fw-bold text-success mb-0">{successData.advance.toLocaleString()} BDT</p>
                    </div>
                    <div className="mb-3">
                      <p className="text-muted small mb-0">Remaining Due</p>
                      <p className="fw-bold text-warning mb-0">{successData.due.toLocaleString()} BDT</p>
                    </div>
                  </Col>
                </Row>

                <div className="bg-warning-subtle rounded p-3 mb-4">
                  <p className="mb-0 small">
                    <i className="bi bi-info-circle me-1"></i>
                    Booking Reference: <strong>{successData.bookingRef}</strong>
                  </p>
                </div>

                <div className="d-flex gap-2 justify-content-center">
                  <Button variant="primary" onClick={() => navigate('/my-bookings')}>
                    <i className="bi bi-list-check me-2"></i>View My Bookings
                  </Button>
                  <Button variant="outline-primary" onClick={() => navigate('/packages')}>
                    Browse More Tours
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    )
  }

  return (
    <Container className="py-4 fade-in">
      <Link to={`/packages/${pkg.id}`} className="btn btn-outline-primary mb-3">
        <i className="bi bi-arrow-left me-1"></i>Back to Package
      </Link>

      <h1 className="section-title">Book: {pkg.title}</h1>
      <p className="section-subtitle">Complete your booking in 3 simple steps</p>

      <Row>
        <Col lg={8}>
          {error && <Alert variant="danger">{error}</Alert>}

          {/* Capacity warning */}
          <Card className="border-0 shadow-sm mb-4">
            <Card.Body>
              <h5 className="fw-bold mb-3">Seat Availability</h5>
              <div className="d-flex justify-content-between mb-2">
                <span>Booked: <strong>{bookedSeats}</strong> / {pkg.capacity}</span>
                <span>Remaining: <strong className={remainingCapacity > 0 ? 'text-success' : 'text-danger'}>{remainingCapacity}</strong></span>
              </div>
              <div className="capacity-bar mb-2">
                <div
                  className="capacity-bar-fill"
                  style={{
                    width: `${Math.round((bookedSeats / pkg.capacity) * 100)}%`,
                    background: bookedSeats / pkg.capacity >= 0.8 ? '#dc3545' : bookedSeats / pkg.capacity >= 0.6 ? '#ffc107' : '#198754',
                  }}
                />
              </div>
              {!canBook && (
                <Alert variant="danger" className="mt-2 mb-0 py-2">
                  Only {remainingCapacity} seats left — reduce travelers to continue.
                </Alert>
              )}
            </Card.Body>
          </Card>

          {/* Tabbed booking flow */}
          <Card className="border-0 shadow-sm mb-4">
            <Card.Body>
              <Tab.Container activeKey={activeTab} onSelect={(k) => k && setActiveTab(k)}>
                <Nav variant="pills" className="mb-4 booking-step-nav">
                  <Nav.Item>
                    <Nav.Link eventKey="details">
                      <Badge pill bg="primary" className="me-2">1</Badge>
                      Booking Details
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="meals">
                      <Badge pill bg="primary" className="me-2">2</Badge>
                      Meal Packages
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="payment">
                      <Badge pill bg="primary" className="me-2">3</Badge>
                      Payment
                    </Nav.Link>
                  </Nav.Item>
                </Nav>

                <Tab.Content>
                  {/* TAB 1: Booking Details */}
                  <Tab.Pane eventKey="details">
                    <h5 className="fw-bold mb-3"><i className="bi bi-calendar-check me-2"></i>Trip Details</h5>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Number of Travelers</Form.Label>
                          <Form.Control
                            type="number"
                            min={1}
                            max={Math.min(remainingCapacity, 10)}
                            value={numTravelers}
                            onChange={(e) => setNumTravelers(Math.max(1, parseInt(e.target.value) || 1))}
                            required
                          />
                          <Form.Text className="text-muted">Max {Math.min(remainingCapacity, 10)} per booking</Form.Text>
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Travel Date</Form.Label>
                          <Form.Control
                            type="date"
                            value={travelDate}
                            onChange={(e) => setTravelDate(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                            required
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <h6 className="fw-bold mt-3 mb-2"><i className="bi bi-building me-2"></i>Hotel Room</h6>
                    <Row>
                      <Col md={8}>
                        <Form.Group className="mb-3">
                          <Form.Label>Room Type</Form.Label>
                          <Form.Select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
                            <option value="">No hotel room</option>
                            {rooms.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.room_type} — {r.price_per_night.toLocaleString()} BDT/night
                              </option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>Nights</Form.Label>
                          <Form.Control
                            type="number"
                            min={1}
                            max={pkg.duration_days}
                            value={numNights}
                            onChange={(e) => setNumNights(Math.max(1, parseInt(e.target.value) || 1))}
                            disabled={!roomId}
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Button variant="primary" size="lg" className="w-100 mt-2" onClick={() => setActiveTab('meals')} disabled={!canBook}>
                      Next: Meal Packages <i className="bi bi-arrow-right ms-2"></i>
                    </Button>
                  </Tab.Pane>

                  {/* TAB 2: Meal Packages */}
                  <Tab.Pane eventKey="meals">
                    <h6 className="fw-bold mt-2 mb-3">
                      <i className="bi bi-egg-fried me-2"></i>Meal Packages
                      <Badge bg="primary" className="ms-2">Up to {days.length} days</Badge>
                    </h6>

                    <Tab.Container activeKey={activeDay} onSelect={(k) => k && setActiveDay(Number(k))}>
                      <Nav variant="tabs" className="mb-3 flex-wrap">
                        {days.map((d) => {
                          const dm = dayMeals[d]
                          const selectedCount = dm ? [dm.breakfast, dm.lunch, dm.dinner].filter(Boolean).length : 0
                          return (
                            <Nav.Item key={d}>
                              <Nav.Link eventKey={d} className="meal-day-tab">
                                Day {d}
                                {selectedCount > 0 && (
                                  <Badge pill bg="success" className="ms-1">{selectedCount}</Badge>
                                )}
                              </Nav.Link>
                            </Nav.Item>
                          )
                        })}
                      </Nav>
                      <Tab.Content>
                        {days.map((d) => (
                          <Tab.Pane key={d} eventKey={d}>
                            <DayMealSelector
                              day={d}
                              breakfastItems={breakfastItems}
                              lunchItems={lunchItems}
                              dinnerItems={dinnerItems}
                              selected={dayMeals[d] || { breakfast: null, lunch: null, dinner: null }}
                              onSelect={handleMealSelect}
                            />
                          </Tab.Pane>
                        ))}
                      </Tab.Content>
                    </Tab.Container>

                    <div className="d-flex gap-2 mt-3">
                      <Button variant="outline-primary" size="lg" onClick={() => setActiveTab('details')}>
                        <i className="bi bi-arrow-left me-2"></i>Back
                      </Button>
                      <Button variant="primary" size="lg" className="flex-grow-1" onClick={() => setActiveTab('payment')}>
                        Next: Payment <i className="bi bi-arrow-right ms-2"></i>
                      </Button>
                    </div>
                  </Tab.Pane>

                  {/* TAB 3: Payment */}
                  <Tab.Pane eventKey="payment">
                    <h5 className="fw-bold mb-3"><i className="bi bi-credit-card me-2"></i>Payment Details</h5>

                    {/* Price breakdown */}
                    <div className="bg-light rounded p-3 mb-4">
                      <h6 className="fw-bold mb-3">Price Breakdown</h6>
                      <div className="d-flex justify-content-between mb-2">
                        <span>Package ({numTravelers} × {pkg.price_per_person.toLocaleString()})</span>
                        <span>{packageTotal.toLocaleString()} BDT</span>
                      </div>
                      {selectedRoom && (
                        <div className="d-flex justify-content-between mb-2">
                          <span>{selectedRoom.room_type} ({numNights} nights)</span>
                          <span>{hotelTotal.toLocaleString()} BDT</span>
                        </div>
                      )}
                      {mealsTotalForAll > 0 && (
                        <div className="d-flex justify-content-between mb-2">
                          <span>Meals ({numTravelers} travelers)</span>
                          <span>{mealsTotalForAll.toLocaleString()} BDT</span>
                        </div>
                      )}
                      <div className="d-flex justify-content-between mb-2 text-muted">
                        <span>Subtotal</span>
                        <span>{subtotal.toLocaleString()} BDT</span>
                      </div>
                      {eligibleForDiscount && (
                        <div className="d-flex justify-content-between mb-2 text-success fw-bold">
                          <span><i className="bi bi-tags me-1"></i>Discount (35% on bills above 5,000)</span>
                          <span>-{discountAmount.toLocaleString()} BDT</span>
                        </div>
                      )}
                      <hr />
                      <div className="d-flex justify-content-between fw-bold mb-1">
                        <span>Total</span>
                        <span className="text-primary">{grandTotal.toLocaleString()} BDT</span>
                      </div>
                    </div>

                    {/* Payment method */}
                    <Form onSubmit={handlePaymentSubmit}>
                      <Form.Group className="mb-4">
                        <Form.Label>Payment Method</Form.Label>
                        <Form.Select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                          <option value="bKash">bKash</option>
                          <option value="Nagad">Nagad</option>
                          <option value="Rocket">Rocket</option>
                        </Form.Select>
                      </Form.Group>

                      {/* Advance & Due breakdown */}
                      <div className="bg-primary-subtle rounded p-4 mb-4">
                        <div className="d-flex justify-content-between mb-3">
                          <div>
                            <p className="text-muted small mb-0">Advance Payment (50%)</p>
                            <h4 className="text-success fw-bold mb-0">{advancePaid.toLocaleString()} BDT</h4>
                          </div>
                          <div className="text-end">
                            <p className="text-muted small mb-0">Remaining Due (50%)</p>
                            <h4 className="text-warning fw-bold mb-0">{remainingDue.toLocaleString()} BDT</h4>
                          </div>
                        </div>
                        <p className="small text-muted mb-0">
                          <i className="bi bi-info-circle me-1"></i>
                          You pay half now and the remaining amount on the trip day.
                        </p>
                      </div>

                      <div className="d-flex gap-2">
                        <Button variant="outline-primary" size="lg" onClick={() => setActiveTab('meals')}>
                          <i className="bi bi-arrow-left me-2"></i>Back
                        </Button>
                        <Button type="submit" variant="success" size="lg" className="flex-grow-1" disabled={submitting || !canBook}>
                          {submitting ? 'Processing...' : (
                            <><i className="bi bi-shield-lock me-2"></i>Pay {advancePaid.toLocaleString()} BDT & Confirm Booking</>
                          )}
                        </Button>
                      </div>
                    </Form>
                  </Tab.Pane>
                </Tab.Content>
              </Tab.Container>
            </Card.Body>
          </Card>
        </Col>

        {/* Summary sidebar */}
        <Col lg={4}>
          <div className="booking-summary-card fade-in">
            <h5 className="fw-bold mb-3">Booking Summary</h5>
            <div className="mb-2 d-flex" style={{ height: '120px', overflow: 'hidden', borderRadius: '8px' }}>
              <img
                src={pkg.image_url || getTourPackageImage(pkg.title)}
                alt={pkg.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <p className="fw-bold mb-1">{pkg.title}</p>
            <p className="text-muted small mb-3">{pkg.region} · {pkg.duration_days} days</p>
            <hr />
            <div className="d-flex justify-content-between mb-2">
              <span>Package ({numTravelers} × {pkg.price_per_person.toLocaleString()})</span>
              <span>{packageTotal.toLocaleString()} BDT</span>
            </div>
            {selectedRoom && (
              <div className="d-flex justify-content-between mb-2">
                <span>{selectedRoom.room_type} ({numNights} nights)</span>
                <span>{hotelTotal.toLocaleString()} BDT</span>
              </div>
            )}
            {mealsTotalForAll > 0 && (
              <div className="d-flex justify-content-between mb-2">
                <span>Meals ({numTravelers} travelers)</span>
                <span>{mealsTotalForAll.toLocaleString()} BDT</span>
              </div>
            )}
            {eligibleForDiscount && (
              <div className="d-flex justify-content-between mb-2 text-success fw-bold">
                <span><i className="bi bi-tags me-1"></i>Discount (35%)</span>
                <span>-{discountAmount.toLocaleString()} BDT</span>
              </div>
            )}
            <hr />
            <div className="d-flex justify-content-between fw-bold mb-1">
              <span>Total</span>
              <span className="text-primary">{grandTotal.toLocaleString()} BDT</span>
            </div>
            <div className="d-flex justify-content-between small text-muted mb-1">
              <span>Advance (50%)</span>
              <span className="text-success fw-semibold">{advancePaid.toLocaleString()} BDT</span>
            </div>
            <div className="d-flex justify-content-between small">
              <span>Remaining Due (50%)</span>
              <span className="text-warning fw-semibold">{remainingDue.toLocaleString()} BDT</span>
            </div>
          </div>
        </Col>
      </Row>

      {/* OTP Modal */}
      <Modal show={showOtpModal} onHide={() => { setShowOtpModal(false); setSubmitting(false) }} centered backdrop="static">
        <Modal.Header>
          <Modal.Title><i className="bi bi-shield-lock me-2"></i>OTP Verification</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="mb-3">A 6-digit verification code has been sent to your email address. Please enter it below to confirm your booking.</p>
          <p className="small text-muted mb-3">
            Transaction ID: <strong>{generatedTransactionId}</strong>
          </p>
          {otpError && <Alert variant="danger">{otpError}</Alert>}
          <InputGroup className="mb-3">
            <InputGroup.Text><i className="bi bi-key"></i></InputGroup.Text>
            <Form.Control
              type="text"
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').substring(0, 6))}
              placeholder="Enter 6-digit code"
              style={{ fontSize: '1.5rem', letterSpacing: '0.5rem', textAlign: 'center' }}
            />
          </InputGroup>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => { setShowOtpModal(false); setSubmitting(false) }}>
            Cancel
          </Button>
          <Button variant="primary" onClick={verifyOtpAndConfirm} disabled={otpInput.length !== 6}>
            Verify & Confirm Booking
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  )
}

function DayMealSelector({
  day,
  breakfastItems,
  lunchItems,
  dinnerItems,
  selected,
  onSelect,
}: {
  day: number
  breakfastItems: MealItem[]
  lunchItems: MealItem[]
  dinnerItems: MealItem[]
  selected: DayMeals
  onSelect: (day: number, mealType: 'breakfast' | 'lunch' | 'dinner', item: MealItem | null) => void
}) {
  return (
    <div>
      <p className="text-muted small mb-3">Select meals for Day {day}. Click a meal to select or deselect it.</p>
      <MealSection title="Breakfast" icon="bi-cup-hot" items={breakfastItems} selected={selected.breakfast} onSelect={(item) => onSelect(day, 'breakfast', item)} />
      <MealSection title="Lunch" icon="bi-egg-fried" items={lunchItems} selected={selected.lunch} onSelect={(item) => onSelect(day, 'lunch', item)} />
      <MealSection title="Dinner" icon="bi-moon-stars" items={dinnerItems} selected={selected.dinner} onSelect={(item) => onSelect(day, 'dinner', item)} />
    </div>
  )
}

function MealSection({
  title,
  icon,
  items,
  selected,
  onSelect,
}: {
  title: string
  icon: string
  items: MealItem[]
  selected: MealItem | null
  onSelect: (item: MealItem | null) => void
}) {
  return (
    <div className="mb-3">
      <h6 className="fw-bold mb-2"><i className={`bi ${icon} me-1`}></i>{title}</h6>
      <Row xs={1} sm={2} md={3} className="g-2">
        {items.map((item) => (
          <Col key={item.id}>
            <div
              className={`meal-card ${selected?.id === item.id ? 'selected' : ''}`}
              onClick={() => onSelect(selected?.id === item.id ? null : item)}
            >
              <div className="d-flex justify-content-between align-items-center">
                <span className="fw-semibold small">{item.name}</span>
                <span className="text-primary fw-bold small">{item.price} TK</span>
              </div>
              {item.description && <p className="text-muted mb-0 mt-1" style={{ fontSize: '0.75rem' }}>{item.description}</p>}
            </div>
          </Col>
        ))}
      </Row>
    </div>
  )
}
