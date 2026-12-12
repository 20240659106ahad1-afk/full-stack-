import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useParams, useNavigate, Link, useLocation, useSearchParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, Col, Container, Form, Modal, Row } from 'react-bootstrap'
import { api, useApi } from '../lib/api'
import type { Availability, Booking, BookingDraft, Catalog, FoodOrderDraft, Policies, Quote } from '../types'
import { getTourPackageImage } from '../lib/packageImages'
import { ErrorState, LoadingState, MovingVehicle } from '../components/Feedback'
import { getRegionColors } from '../lib/regionColors'

const DEPARTURES = [
  { label: 'Morning', times: ['06:00', '08:00', '10:00'] },
  { label: 'Noon', times: ['12:00', '14:00'] },
  { label: 'Evening', times: ['16:00', '18:00'] },
  { label: 'Night', times: ['20:00', '22:00', '23:30'] },
]

const money = (value: number) => `${Number(value || 0).toLocaleString()} ৳`

const localDate = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export default function BookingPage() {
  const { packageId } = useParams<{ packageId: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const editId = Number(searchParams.get('edit')) || null
  const routeDraft = (location.state as { bookingDraft?: BookingDraft } | null)?.bookingDraft
  const { data: catalog, loading: catalogLoading, error: catalogError } = useApi<Catalog>('/catalog')
  const { data: editBooking, loading: editLoading, error: editError } = useApi<Booking>(
    editId ? `/bookings/${editId}` : null,
  )
  const { data: policies } = useApi<Policies>('/catalog/policies')
  const pkgId = Number(packageId)
  const pkg = catalog?.packages.find(item => item.id === pkgId) || null
  const draftInitialized = useRef(false)

  const [persons, setPersons] = useState(1)
  const [date, setDate] = useState('')
  const [departureTime, setDepartureTime] = useState('08:00')
  const [startDistrictId, setStartDistrictId] = useState('')
  const [transportId, setTransportId] = useState('')
  const [roomId, setRoomId] = useState('')
  const [nights, setNights] = useState(1)
  const [foodOrders, setFoodOrders] = useState<FoodOrderDraft[]>([])
  const [useRestaurantMenus, setUseRestaurantMenus] = useState(true)

  const [quote, setQuote] = useState<Quote | null>(null)
  const [availability, setAvailability] = useState<Availability[]>([])
  const [seatNumbers, setSeatNumbers] = useState<number[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [bookingId, setBookingId] = useState<number | null>(editId)
  const [bookingCode, setBookingCode] = useState('')
  const [notice, setNotice] = useState('')
  const [method, setMethod] = useState('Bkash')
  const [account, setAccount] = useState('')
  const [otp, setOtp] = useState('')
  const [sentTo, setSentTo] = useState('')
  const [showOtp, setShowOtp] = useState(false)
  const [paymentResult, setPaymentResult] = useState<{ advance: number; remaining: number; transaction_id: string } | null>(null)

  const selectedTransport = catalog?.transports.find(item => String(item.id) === transportId)
  const selectedAvailability = availability.find(item => String(item.id) === transportId)
  const rooms = catalog?.rooms || []
  const tripDays = Math.min(Math.max(1, nights), 7)
  const divisions = catalog?.divisions || []
  const regionColors = pkg ? getRegionColors(pkg.region) : null

  const validStartDistricts = useMemo(() => {
    if (!catalog || !pkg) return []
    return catalog.districts.filter(district =>
      catalog.routeDistances.some(route => route.start_district_id === district.id && route.package_id === pkg.id))
  }, [catalog, pkg])

  useEffect(() => {
    if (!catalog || !pkg) return
    setStartDistrictId(current => current || String(validStartDistricts[0]?.id || ''))
    setTransportId(current => current || String(catalog.transports[0]?.id || ''))
    setRoomId(current => current || String(rooms[0]?.id || ''))
  }, [catalog, pkg, validStartDistricts, rooms])

  useEffect(() => {
    if (routeDraft && !draftInitialized.current) {
      setPersons(routeDraft.persons)
      setDate(routeDraft.date)
      setDepartureTime(routeDraft.departureTime)
      setStartDistrictId(routeDraft.startDistrictId)
      setTransportId(routeDraft.transportId)
      setRoomId(routeDraft.roomId)
      setNights(routeDraft.nights)
      setFoodOrders(routeDraft.foodOrders)
      setUseRestaurantMenus(routeDraft.useRestaurantMenus)
      setSeatNumbers(routeDraft.seatNumbers)
      draftInitialized.current = true
    }

    if (editBooking) {
      setBookingCode(editBooking.customer_code)
      if (!draftInitialized.current) {
        setBookingId(editBooking.id)
        setPersons(editBooking.transport_persons)
        setDate(editBooking.travel_date)
        setDepartureTime(editBooking.departure_time || '08:00')
        setStartDistrictId(String(editBooking.start_district_id))
        setTransportId(String(editBooking.transport_id))
        setRoomId(String(editBooking.room_id))
        setNights(editBooking.nights)
        setFoodOrders(editBooking.food_orders.map(order => ({
          day: order.day,
          person_number: order.person_number,
          restaurant_id: order.restaurant_id,
          menu_item_id: order.menu_item_id,
          meal_type: order.meal_type,
          quantity: order.quantity,
        })))
        setUseRestaurantMenus(editBooking.food_orders.length > 0)
        setSeatNumbers(editBooking.seat_numbers)
        draftInitialized.current = true
      }
    }
  }, [editBooking, routeDraft])

  // Seat availability depends on the date and departure time, so it is fetched
  // separately from the catalog rather than through the cached useApi helper.
  useEffect(() => {
    setQuote(null)
    setSeatNumbers([])
    if (!date || !departureTime) {
      setAvailability([])
      return
    }
    let active = true
    const query = new URLSearchParams({ date, departure_time: departureTime })
    if (bookingId) query.set('booking_id', String(bookingId))
    api<Availability[]>(`/bookings/availability?${query}`)
      .then(items => { if (active) setAvailability(items) })
      .catch(reason => {
        if (active) setError(reason instanceof Error ? reason.message : 'Could not load seat availability')
      })
    return () => { active = false }
  }, [date, departureTime, bookingId])

  // Any change to the trip shape invalidates the previous quote and seat picks.
  useEffect(() => {
    setQuote(null)
    setSeatNumbers(current => current.slice(0, persons))
  }, [persons, startDistrictId, roomId, nights, transportId, foodOrders, useRestaurantMenus])

  const payload = () => ({
    persons,
    nights,
    travel_date: date,
    departure_time: departureTime,
    start_district_id: Number(startDistrictId),
    destination_division_id: pkg?.division_id,
    package_id: pkg?.id,
    transport_id: Number(transportId),
    room_id: Number(roomId),
    food_orders: useRestaurantMenus ? foodOrders : [],
  })

  const getQuote = async () => {
    if (!pkg || !date || !startDistrictId || !transportId || !roomId) {
      setError('Choose a starting district, transport, hotel room, and travel date before requesting a quote.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const result = await api<Quote>('/bookings/quote', {
        method: 'POST',
        body: JSON.stringify({ ...payload(), booking_id: bookingId || undefined }),
      })
      setQuote(result)
      setSeatNumbers([])
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not calculate a quote')
    } finally {
      setLoading(false)
    }
  }

  const saveChanges = async () => {
    if (!editId || !bookingId || !quote || !seatsSelected) return
    setLoading(true)
    setError('')
    setNotice('')
    try {
      await api(`/bookings/${bookingId}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...payload(),
          seat_numbers: seatNumbers,
          preserve_existing_meals: !useRestaurantMenus,
        }),
      })
      setNotice('Booking changes saved. You can request the payment code when ready.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save booking changes')
    } finally {
      setLoading(false)
    }
  }

  const openRestaurantMenu = () => {
    if (!pkg) return
    const draft: BookingDraft = {
      persons,
      date,
      departureTime,
      startDistrictId,
      transportId,
      roomId,
      nights,
      foodOrders,
      useRestaurantMenus,
      seatNumbers,
    }
    navigate(`/booking/${pkg.id}/restaurants`, {
      state: {
        returnTo: `${location.pathname}${location.search}`,
        draft,
        maxSelectableDay: 1,
      },
    })
  }

  const toggleSeat = (number: number) => {
    setSeatNumbers(current => current.includes(number)
      ? current.filter(seat => seat !== number)
      : current.length < persons ? [...current, number] : current)
  }

  const startPayment = async (event: FormEvent) => {
    event.preventDefault()
    if (!pkg || !quote) return
    setLoading(true)
    setError('')
    try {
      let id = bookingId
      if (!id) {
        const created = await api<{ id: number; customer_code: string }>('/bookings', {
          method: 'POST',
          body: JSON.stringify({ ...payload(), seat_numbers: seatNumbers }),
        })
        id = created.id
        setBookingId(id)
        setBookingCode(created.customer_code)
      } else if (editId) {
        await api(`/bookings/${id}`, {
          method: 'PUT',
          body: JSON.stringify({
            ...payload(),
            seat_numbers: seatNumbers,
            preserve_existing_meals: !useRestaurantMenus,
          }),
        })
      }
      const result = await api<{ sent_to: string; expires_in: number }>(`/payments/${id}/otp`, {
        method: 'POST',
        body: JSON.stringify({ method, account }),
      })
      setSentTo(result.sent_to)
      setShowOtp(true)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not start payment')
    } finally {
      setLoading(false)
    }
  }

  const confirmPayment = async () => {
    if (!bookingId) return
    setLoading(true)
    setError('')
    try {
      const result = await api<{ advance: number; remaining: number; transaction_id: string }>(`/payments/${bookingId}`, {
        method: 'POST',
        body: JSON.stringify({ method, account, otp }),
      })
      setPaymentResult(result)
      setShowOtp(false)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not verify the payment code')
    } finally {
      setLoading(false)
    }
  }

  if (catalogLoading || editLoading) return <Container className="py-5"><LoadingState label="Loading tour details…" /></Container>
  if (catalogError) return <Container className="py-5"><ErrorState message={catalogError} /></Container>
  if (editError) return <Container className="py-5"><ErrorState message={editError} /></Container>
  if (!catalog || !pkg) {
    return (
      <Container className="py-5 text-center">
        <Alert variant="warning">Package not found. <Link to="/packages">Back to packages</Link></Alert>
      </Container>
    )
  }
  if (editBooking && editBooking.package_id !== pkg.id) {
    return <Container className="py-5"><ErrorState message="This booking belongs to a different tour package." /></Container>
  }

  if (paymentResult) {
    return (
      <Container className="py-5 fade-in">
        <Row className="justify-content-center"><Col md={7}>
          <Card className="border-0 shadow text-center success-card"><Card.Body className="p-5">
            <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '3rem' }} />
            <h2 className="fw-bold text-success mt-3">Booking confirmed</h2>
            <p>Booking reference: <strong>{bookingCode}</strong></p>
            <p>Advance paid: <strong>{money(paymentResult.advance)}</strong></p>
            <p>Remaining due on travel day: <strong>{money(paymentResult.remaining)}</strong></p>
            <p className="small text-muted">Demo transaction: {paymentResult.transaction_id}</p>
            <div className="d-flex gap-2 justify-content-center">
              <Button variant="primary" onClick={() => navigate('/my-bookings')}>View My Bookings</Button>
              <Button variant="outline-primary" onClick={() => navigate('/packages')}>Browse More Tours</Button>
            </div>
          </Card.Body></Card>
        </Col></Row>
      </Container>
    )
  }

  const advanceRate = policies?.payment.advance_rate ?? 0.5
  const seatsReady = quote && selectedTransport && selectedAvailability
  const seatsSelected = seatNumbers.length === persons

  return (
    <Container className="py-4 fade-in">
      <Link to={`/packages/${pkg.id}`} className="btn btn-outline-primary mb-3">
        <i className="bi bi-arrow-left me-1" />Back to package
      </Link>
      <h1 className="section-title">{editId ? `Update booking: ${pkg.title}` : `Book: ${pkg.title}`}</h1>
      <p className="section-subtitle">
        {editId
          ? `Update booking ${bookingCode || editId}, review the new quote, then save your changes or request a payment code.`
          : 'Get a server-calculated quote, pick your seats, and confirm with an email code.'}
      </p>

      <ErrorState message={error} onDismiss={() => setError('')} />
      {notice && <Alert variant="success" dismissible onClose={() => setNotice('')}>{notice}</Alert>}

      <Row className="g-4">
        <Col lg={8}>
          <Card className="border-0 shadow-sm mb-4">
            <Card.Header className="bg-white"><strong><i className="bi bi-sliders me-2 text-primary" />Trip details</strong></Card.Header>
            <Card.Body>
              <Row className="g-3">
                <Col md={6}>
                  <Form.Label>Starting district</Form.Label>
                  <Form.Select value={startDistrictId} onChange={event => setStartDistrictId(event.target.value)} required>
                    {validStartDistricts.length === 0 && <option value="">No route available</option>}
                    {validStartDistricts.map(district => <option key={district.id} value={district.id}>{district.name}</option>)}
                  </Form.Select>
                </Col>
                <Col md={6}>
                  <Form.Label>Destination</Form.Label>
                  <Form.Control value={divisions.find(item => item.id === pkg.division_id)?.name || pkg.region} disabled />
                </Col>
                <Col md={6}>
                  <Form.Label>Travel date</Form.Label>
                  <Form.Control type="date" min={localDate()} value={date} onChange={event => setDate(event.target.value)} required />
                </Col>
                <Col md={6}>
                  <Form.Label>Departure time</Form.Label>
                  <Form.Select value={departureTime} onChange={event => setDepartureTime(event.target.value)}>
                    {DEPARTURES.map(group => <optgroup key={group.label} label={group.label}>
                      {group.times.map(time => <option key={time} value={time}>{time}</option>)}
                    </optgroup>)}
                  </Form.Select>
                </Col>
                <Col md={6}>
                  <Form.Label>Number of travellers</Form.Label>
                  <Form.Control
                    type="number"
                    min={1}
                    max={Math.min(selectedTransport?.capacity || 10, 10)}
                    value={persons}
                    onChange={event => setPersons(Math.max(1, Number(event.target.value) || 1))}
                  />
                </Col>
                <Col md={6}>
                  <Form.Label>Transport</Form.Label>
                  <Form.Select value={transportId} onChange={event => setTransportId(event.target.value)}>
                    {catalog.transports.map(item => (
                      <option key={item.id} value={item.id}>
                        {item.name} · {item.type} · {item.capacity} seats
                      </option>
                    ))}
                  </Form.Select>
                </Col>
                <Col md={8}>
                  <Form.Label>Hotel room</Form.Label>
                  <Form.Select value={roomId} onChange={event => setRoomId(event.target.value)}>
                    {rooms.map(room => <option key={room.id} value={room.id}>
                      {room.room_type} · {money(room.price_per_night)}/night · up to {room.capacity}
                    </option>)}
                  </Form.Select>
                </Col>
                <Col md={4}>
                  <Form.Label>Nights / meal days</Form.Label>
                  <Form.Control
                    type="number"
                    min={1}
                    max={7}
                    value={nights}
                    onChange={event => setNights(Math.min(7, Math.max(1, Number(event.target.value) || 1)))}
                  />
                </Col>
              </Row>
            </Card.Body>
          </Card>

          <Card className="border-0 shadow-sm mb-4">
            <Card.Header className="bg-white d-flex justify-content-between align-items-center">
              <strong><i className="bi bi-cup-hot me-2 text-primary" />Restaurant meals</strong>
              <Form.Check
                type="switch"
                id="use-restaurant-menus"
                label="Pick dishes per day"
                checked={useRestaurantMenus}
                onChange={event => setUseRestaurantMenus(event.target.checked)}
              />
            </Card.Header>
            <Card.Body>
              {useRestaurantMenus ? (
                <div>
                  <p className="text-muted">
                    Choose Day 1 meals on the restaurant page. During a confirmed tour, order each later day from My Profile.
                    {foodOrders.length > 0 && <strong className="ms-1">{foodOrders.length} meal selection{foodOrders.length === 1 ? '' : 's'} saved.</strong>}
                  </p>
                  <Button variant="outline-primary" onClick={openRestaurantMenu}>
                    <i className="bi bi-shop me-2" />Choose restaurants and meals
                  </Button>
                </div>
              ) : (
                <p className="text-muted mb-0">
                  <i className="bi bi-info-circle me-2" />
                  No meals selected. Your quote will cover transport and hotel only.
                </p>
              )}
            </Card.Body>
          </Card>

          <Button size="lg" className="w-100 mb-4" onClick={getQuote} disabled={loading}>
            {loading ? <><MovingVehicle compact />Calculating…</> : (
              <><i className="bi bi-calculator me-2" />{quote ? 'Refresh server quote' : 'Get server quote'}</>
            )}
          </Button>

          {quote && (
            <Card className="border-0 shadow-sm mb-4">
              <Card.Header className="bg-white"><strong><i className="bi bi-receipt me-2 text-primary" />Price quote</strong></Card.Header>
              <Card.Body>
                <div className="d-flex justify-content-between"><span>Transport (one way{selectedTransport?.type.toLowerCase() === 'ac' ? ', AC surcharge included' : ''})</span><strong>{money(quote.transport)}</strong></div>
                <div className="d-flex justify-content-between"><span>Hotel</span><strong>{money(quote.hotel)}</strong></div>
                <div className="d-flex justify-content-between"><span>Meals</span><strong>{money(quote.meal)}</strong></div>
                <div className="d-flex justify-content-between"><span>Subtotal</span><strong>{money(quote.total)}</strong></div>
                {quote.discount > 0 && (
                  <div className="d-flex justify-content-between text-success">
                    <span>Discount ({Math.round((policies?.discount.rate ?? 0.3) * 100)}%)</span>
                    <strong>-{money(quote.discount)}</strong>
                  </div>
                )}
                <hr />
                <div className="d-flex justify-content-between fs-5"><strong>Total</strong><strong>{money(quote.final_total)}</strong></div>
                <div className="d-flex justify-content-between text-primary fw-semibold">
                  <span>Advance to pay now</span><span>{money(Math.round(quote.final_total * advanceRate))}</span>
                </div>
                <small className="text-muted">
                  Route: {quote.distanceKm} km · Fare base/person: {money(quote.fareBasePerPerson)} · AC surcharge/seat: {money(quote.acSurchargePerSeat)}
                </small>
              </Card.Body>
            </Card>
          )}

          {seatsReady && (
            <Card className="border-0 shadow-sm mb-4">
              <Card.Header className="bg-white d-flex justify-content-between align-items-center">
                <strong><i className="bi bi-grid-3x3-gap me-2 text-primary" />Select seats</strong>
                <Badge bg="secondary">{selectedAvailability.left} available</Badge>
              </Card.Header>
              <Card.Body>
                <p className="text-muted small">
                  Choose {persons} different seat{persons === 1 ? '' : 's'}. Taken seats are greyed out.
                </p>
                <div className="seat-map">
                  {Array.from({ length: selectedAvailability.capacity }, (_, index) => index + 1).map(number => {
                    const taken = selectedAvailability.booked_seats.includes(number)
                    const chosen = seatNumbers.includes(number)
                    return (
                      <Button
                        key={number}
                        size="sm"
                        disabled={taken}
                        variant={chosen ? 'primary' : taken ? 'secondary' : 'outline-success'}
                        onClick={() => toggleSeat(number)}
                        aria-pressed={chosen}
                        aria-label={`Seat ${number}${taken ? ' (taken)' : ''}`}
                      >
                        {number}
                      </Button>
                    )
                  })}
                </div>
                <p className="mt-3 mb-0 small">
                  Selected seats: <strong>{seatNumbers.join(', ') || 'none'}</strong>
                  {seatsSelected && <span className="text-success ms-2"><i className="bi bi-check-circle me-1" />All travellers have a seat</span>}
                </p>
              </Card.Body>
            </Card>
          )}

          {editId && quote && seatsSelected && (
            <Button variant="success" className="w-100 mb-4" onClick={saveChanges} disabled={loading}>
              {loading ? 'Saving changes…' : <><i className="bi bi-check2-circle me-2" />Save booking changes</>}
            </Button>
          )}

          {quote && (
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-white"><strong><i className="bi bi-credit-card me-2 text-primary" />Payment (demo only)</strong></Card.Header>
              <Card.Body>
                <Alert variant="warning" className="small">
                  <i className="bi bi-exclamation-triangle me-2" />
                  No real payment is processed. A six-digit verification code is sent to your registered email.
                </Alert>
                <Form onSubmit={startPayment}>
                  <Row className="g-3">
                    <Col md={6}>
                      <Form.Label>Payment method</Form.Label>
                      <Form.Select value={method} onChange={event => setMethod(event.target.value)}>
                        <option value="Bkash">bKash</option>
                        <option value="Nagad">Nagad</option>
                        <option value="Rocket">Rocket</option>
                        <option value="Bank">Bank</option>
                      </Form.Select>
                    </Col>
                    <Col md={6}>
                      <Form.Label>{method === 'Bank' ? 'Bank account number' : 'Wallet mobile number'}</Form.Label>
                      <Form.Control
                        value={account}
                        onChange={event => setAccount(event.target.value)}
                        required
                        placeholder={method === 'Bank' ? '6 to 24 digits' : '01XXXXXXXXX'}
                      />
                    </Col>
                  </Row>
                  <Button type="submit" className="w-100 mt-3" size="lg" disabled={loading || !seatsSelected}>
                    {loading ? 'Please wait…' : bookingId
                      ? editId ? 'Update booking and request payment OTP' : 'Request payment OTP'
                      : `Create booking and pay ${money(Math.round(quote.final_total * advanceRate))}`}
                  </Button>
                  {!seatsSelected && (
                    <p className="text-center text-muted small mt-2 mb-0">
                      Select {persons} seat{persons === 1 ? '' : 's'} to continue.
                    </p>
                  )}
                </Form>
              </Card.Body>
            </Card>
          )}
        </Col>

        <Col lg={4}>
          <div
            className="booking-summary-card"
            style={regionColors ? {
              '--summary-gradient': regionColors.gradient,
              '--summary-soft': regionColors.soft,
            } as React.CSSProperties : undefined}
          >
            <img className="booking-summary-image" src={pkg.image_url || getTourPackageImage(pkg.title)} alt={pkg.title} />
            <div className="p-3">
              <h5 className="fw-bold mb-1">{pkg.title}</h5>
              <p className="text-muted small mb-3">{pkg.region} · {pkg.locations.join(' → ')}</p>
              <dl className="summary-list mb-3">
                <div><dt>Departure</dt><dd>{date || 'Select a date'} at {departureTime}</dd></div>
                <div><dt>Travellers</dt><dd>{persons}</dd></div>
                <div><dt>Nights</dt><dd>{nights}</dd></div>
                <div><dt>Transport</dt><dd>{selectedTransport?.name || 'Not chosen'}</dd></div>
                <div><dt>Seats</dt><dd>{seatNumbers.join(', ') || 'Not selected'}</dd></div>
                <div><dt>Meals</dt><dd>{foodOrders.length ? `${foodOrders.length} selection${foodOrders.length === 1 ? '' : 's'}` : 'None'}</dd></div>
              </dl>
              {quote && (
                <div className="summary-total">
                  <span>Total</span>
                  <strong>{money(quote.final_total)}</strong>
                </div>
              )}
              {selectedAvailability && (
                <p className="small text-muted mt-2 mb-0">
                  <i className="bi bi-people me-1" />
                  {selectedAvailability.left} of {selectedAvailability.capacity} seats left on this date
                </p>
              )}
            </div>
          </div>
        </Col>
      </Row>

      <Modal show={showOtp} onHide={() => setShowOtp(false)} centered backdrop="static">
        <Modal.Header closeButton><Modal.Title>Verify your payment</Modal.Title></Modal.Header>
        <Modal.Body>
          <p className="mb-2">A six-digit code was sent to <strong>{sentTo}</strong>. Enter it to confirm your booking.</p>
          {bookingCode && <p className="mb-2">Booking reference: <strong>{bookingCode}</strong></p>}
          {error && <ErrorState message={error} onDismiss={() => setError('')} />}
          <Form.Control
            inputMode="numeric"
            maxLength={6}
            value={otp}
            onChange={event => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
            aria-label="Six-digit email code"
            className="text-center otp-input"
            autoFocus
          />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setShowOtp(false)}>Cancel</Button>
          <Button onClick={confirmPayment} disabled={loading || otp.length !== 6}>
            {loading ? 'Verifying…' : 'Verify and confirm'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  )
}
