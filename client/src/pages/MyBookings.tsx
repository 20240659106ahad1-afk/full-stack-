import { useMemo, useState } from 'react'
import { Container, Card, Row, Col, Badge, Table, Button, Form, InputGroup } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { api, useApi } from '../lib/api'
import type { Booking, BookingStatus } from '../types'
import { ConfirmModal, ErrorState, LoadingState, Toast } from '../components/Feedback'
import { getRegionColors } from '../lib/regionColors'

const money = (value: number) => `${Number(value || 0).toLocaleString()} ৳`

const STATUS_VARIANT: Record<BookingStatus, string> = {
  confirmed: 'success',
  cancelled: 'secondary',
  pending: 'warning',
}

const STATUS_ICON: Record<BookingStatus, string> = {
  confirmed: 'bi-check-circle-fill',
  cancelled: 'bi-x-circle-fill',
  pending: 'bi-hourglass-split',
}

export default function MyBookings() {
  const { data: bookings, loading, error, refetch } = useApi<Booking[]>('/bookings/mine')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [cancelling, setCancelling] = useState<number | null>(null)
  const [target, setTarget] = useState<Booking | null>(null)
  const [filter, setFilter] = useState<'all' | BookingStatus>('all')
  const [search, setSearch] = useState('')

  const rows = bookings || []
  const filtered = useMemo(() => rows.filter(booking => {
    if (filter !== 'all' && booking.status !== filter) return false
    if (!search.trim()) return true
    const term = search.trim().toLowerCase()
    return [booking.customer_code, booking.package, booking.division, booking.travel_date]
      .filter(Boolean)
      .some(value => String(value).toLowerCase().includes(term))
  }), [rows, filter, search])

  const counts = useMemo(() => ({
    all: rows.length,
    confirmed: rows.filter(row => row.status === 'confirmed').length,
    pending: rows.filter(row => row.status === 'pending').length,
    cancelled: rows.filter(row => row.status === 'cancelled').length,
  }), [rows])

  const cancelBooking = async () => {
    if (!target) return
    setCancelling(target.id)
    setActionError('')
    try {
      const result = await api<{ refund: number }>(`/bookings/${target.id}`, { method: 'DELETE' })
      setNotice(`${target.customer_code ? `Booking ${target.customer_code}` : 'Booking'} cancelled. Refund due: ${money(result.refund)}.`)
      setTarget(null)
      await refetch()
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : 'Could not cancel this booking')
    } finally {
      setCancelling(null)
    }
  }

  if (loading) return <Container className="py-5"><LoadingState label="Loading your bookings…" /></Container>

  return (
    <Container className="py-4 fade-in">
      <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-3">
        <div>
          <h1 className="section-title mb-1">My Bookings</h1>
          <p className="section-subtitle mb-0">Track trips, pay balances, and check refund estimates.</p>
        </div>
        <Link to="/packages" className="btn btn-primary">
          <i className="bi bi-plus-lg me-1" />New booking
        </Link>
      </div>

      <Toast message={notice} onClose={() => setNotice('')} />
      <ErrorState message={error || actionError} onDismiss={() => setActionError('')} />

      {rows.length > 0 && (
        <Row className="g-2 mb-4">
          {(['all', 'confirmed', 'pending', 'cancelled'] as const).map(status => (
            <Col sm={6} md={3} key={status}>
              <button
                type="button"
                className={`filter-chip w-100 ${filter === status ? 'active' : ''}`}
                onClick={() => setFilter(status)}
              >
                <span className="filter-chip-label">{status === 'all' ? 'All' : status}</span>
                <span className="filter-chip-count">{counts[status]}</span>
              </button>
            </Col>
          ))}
        </Row>
      )}

      {rows.length > 0 && (
        <InputGroup className="mb-4" style={{ maxWidth: 420 }}>
          <InputGroup.Text><i className="bi bi-search" /></InputGroup.Text>
          <Form.Control
            placeholder="Search by reference, package, or date"
            value={search}
            onChange={event => setSearch(event.target.value)}
            aria-label="Search bookings"
          />
        </InputGroup>
      )}

      {!rows.length ? (
        <Card className="text-center py-5 border-0 shadow-sm"><Card.Body>
          <i className="bi bi-suitcase-lg text-primary" style={{ fontSize: '2.5rem' }} />
          <h5 className="mt-3">No bookings yet</h5>
          <p className="text-muted">Browse our tour packages and book your first trip.</p>
          <Link to="/packages" className="btn btn-primary">Browse Packages</Link>
        </Card.Body></Card>
      ) : !filtered.length ? (
        <Card className="text-center py-5 border-0 shadow-sm"><Card.Body>
          <h5>Nothing matches that filter</h5>
          <p className="text-muted">Try a different status or clear your search.</p>
          <Button variant="outline-primary" onClick={() => { setFilter('all'); setSearch('') }}>Clear filters</Button>
        </Card.Body></Card>
      ) : (
        filtered.map(booking => (
          <Card
            key={booking.id}
            className="border-0 shadow-sm mb-3 booking-row"
            style={{ '--booking-gradient': getRegionColors(booking.division).gradient } as React.CSSProperties}
          >
            <Card.Header className="d-flex justify-content-between align-items-center flex-wrap gap-2 bg-white">
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <Badge bg={STATUS_VARIANT[booking.status]}>
                  <i className={`bi ${STATUS_ICON[booking.status]} me-1`} />
                  {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                </Badge>
                <strong>{booking.package || booking.division}</strong>
                {booking.status === 'confirmed' && (
                  <span className="text-muted small">{booking.customer_code}</span>
                )}
              </div>
              <div className="text-md-end">
                <div className="fw-bold">{money(booking.final_total)}</div>
                <small className="text-muted">total</small>
              </div>
            </Card.Header>
            <Card.Body>
              <Row className="g-3">
                <Col md={6}>
                  <Table size="sm" className="mb-0 booking-detail-table">
                    <tbody>
                      <tr><td>Travel date</td><td>{booking.travel_date || 'Not set'}</td></tr>
                      <tr><td>Departure</td><td>{booking.departure_time || 'Not set'}</td></tr>
                      <tr><td>From</td><td>{booking.start_district || 'Not set'}</td></tr>
                      <tr><td>Travellers</td><td>{booking.transport_persons}</td></tr>
                      <tr><td>Seats</td><td>{booking.seat_numbers?.join(', ') || 'Not assigned'}</td></tr>
                      <tr><td>Hotel / nights</td><td>{booking.room_type || 'None'} / {booking.nights}</td></tr>
                      <tr><td>Payment</td><td>{booking.method || 'Not paid'}</td></tr>
                    </tbody>
                  </Table>
                </Col>
                <Col md={6}>
                  <Table size="sm" className="mb-0 booking-detail-table">
                    <tbody>
                      <tr><td>Subtotal</td><td>{money(booking.total)}</td></tr>
                      {booking.discount > 0 && <tr><td>Discount</td><td className="text-success">-{money(booking.discount)}</td></tr>}
                      <tr><td>Total</td><td><strong>{money(booking.final_total)}</strong></td></tr>
                      <tr><td>Advance paid</td><td>{money(booking.advance)}</td></tr>
                      <tr><td>Remaining</td><td>{money(booking.remaining)}</td></tr>
                      {booking.status === 'confirmed' && <tr><td>Refund estimate</td><td>{money(booking.refund_preview)}</td></tr>}
                      {booking.status === 'cancelled' && <tr><td>Refund</td><td>{money(booking.refund_amount)}</td></tr>}
                    </tbody>
                  </Table>
                </Col>
              </Row>

              {!!booking.meals?.length && (
                <div className="booking-meals mt-3">
                  <strong className="d-block mb-1"><i className="bi bi-cup-hot me-1 text-primary" />Meals</strong>
                  {booking.meals.map((meal, index) => (
                    <div key={index} className="small text-muted">{meal}</div>
                  ))}
                </div>
              )}

              <div className="d-flex gap-2 mt-3 flex-wrap">
                {booking.status === 'pending' && (
                  <>
                    <Link to={`/booking/${booking.package_id}?edit=${booking.id}`} className="btn btn-primary btn-sm">
                      <i className="bi bi-credit-card me-1" />Pay advance
                    </Link>
                    <Link to={`/booking/${booking.package_id}?edit=${booking.id}`} className="btn btn-outline-primary btn-sm">
                      <i className="bi bi-pencil-square me-1" />Update booking
                    </Link>
                  </>
                )}
                {booking.status !== 'cancelled' && (
                  <Button variant="outline-danger" size="sm" disabled={cancelling === booking.id} onClick={() => setTarget(booking)}>
                    <i className="bi bi-x-circle me-1" />Cancel booking
                  </Button>
                )}
                {booking.transaction_id && (
                  <span className="align-self-center small text-muted">Ref: {booking.transaction_id}</span>
                )}
              </div>
            </Card.Body>
          </Card>
        ))
      )}

      <ConfirmModal
        show={Boolean(target)}
        title="Cancel this booking?"
        body={target
          ? `${target.customer_code ? `Booking ${target.customer_code}` : 'This booking'} for ${target.package || target.division} on ${bookingDate(target)} will be cancelled. The estimated refund is ${money(target.refund_preview)}.`
          : ''}
        confirmLabel="Yes, cancel it"
        busy={cancelling !== null}
        onConfirm={cancelBooking}
        onCancel={() => setTarget(null)}
      />
    </Container>
  )
}

const bookingDate = (booking: Booking) => booking.travel_date || 'the scheduled date'
