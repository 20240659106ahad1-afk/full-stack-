import { useEffect, useState, type FormEvent } from 'react'
import { Alert, Badge, Button, Card, Col, Container, Form, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { api, useApi } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { ErrorState, LoadingState, Toast } from '../components/Feedback'
import { checkPasswordStrength, getPasswordColor, getPasswordFeedback } from '../lib/passwordStrength'
import { getCurrentTripDay, getTripStatus } from '../lib/tripDay'
import type { Booking, UserProfile } from '../types'

const money = (value: number) => `${Number(value || 0).toLocaleString()} ৳`

export default function ProfilePage() {
  const { profile } = useAuth()
  const { data, loading, error, refetch } = useApi<UserProfile>('/auth/profile')
  const { data: bookings, loading: bookingsLoading, error: bookingsError } = useApi<Booking[]>('/bookings/mine')
  const [form, setForm] = useState({ email: '', mobile: '', age: '', gender: '' })
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')

  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordNotice, setPasswordNotice] = useState('')
  const [changingPassword, setChangingPassword] = useState(false)

  useEffect(() => {
    if (!data) return
    setForm({
      email: data.email || '',
      mobile: data.mobile || '',
      age: data.age == null ? '' : String(data.age),
      gender: data.gender || '',
    })
  }, [data])

  const update = (key: keyof typeof form) => (event: { target: { value: string } }) =>
    setForm(current => ({ ...current, [key]: event.target.value }))

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    setNotice('')
    try {
      await api('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ ...form, age: Number(form.age) || null }),
      })
      setNotice('Your profile has been updated.')
      await refetch()
    } catch (reason) {
      setFormError(reason instanceof Error ? reason.message : 'Could not save your profile')
    } finally {
      setSaving(false)
    }
  }

  const changePassword = async (event: FormEvent) => {
    event.preventDefault()
    setPasswordError('')
    setPasswordNotice('')
    if (newPassword !== confirmPassword) {
      setPasswordError('The new passwords do not match.')
      return
    }
    if (checkPasswordStrength(newPassword) === 'weak') {
      setPasswordError('Choose a stronger password before saving.')
      return
    }
    setChangingPassword(true)
    try {
      await api('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ old_password: oldPassword, new_password: newPassword }),
      })
      setPasswordNotice('Your password has been changed.')
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (reason) {
      setPasswordError(reason instanceof Error ? reason.message : 'Could not change your password')
    } finally {
      setChangingPassword(false)
    }
  }

  const strength = newPassword ? checkPasswordStrength(newPassword) : null
  const activeBookings = (bookings || []).filter(booking =>
    booking.status === 'confirmed' && getCurrentTripDay(booking.travel_date, booking.nights) !== null)
  const completedBookings = (bookings || []).filter(booking =>
    booking.status === 'confirmed' && getTripStatus(booking.travel_date, booking.nights) === 'completed')

  if (loading) return <Container className="py-5"><LoadingState label="Loading your profile…" /></Container>

  return (
    <Container className="py-4 fade-in">
      <h1 className="section-title">My Profile</h1>
      <p className="section-subtitle">
        Signed in as <strong>{profile?.username}</strong> · role <span className="text-capitalize">{profile?.role}</span>
      </p>

      <ErrorState message={error} onDismiss={() => {}} />

      <Row className="g-4">
        <Col lg={7}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-white">
              <strong><i className="bi bi-person-gear me-2 text-primary" />Personal details</strong>
            </Card.Header>
            <Card.Body>
              <Toast message={notice} onClose={() => setNotice('')} />
              <ErrorState message={formError} onDismiss={() => setFormError('')} />
              <Form onSubmit={saveProfile}>
                <Row className="g-3">
                  <Col md={6}>
                    <Form.Label>Username</Form.Label>
                    <Form.Control value={profile?.username || ''} disabled />
                    <Form.Text className="text-muted">Your username cannot be changed.</Form.Text>
                  </Col>
                  <Col md={6}>
                    <Form.Label>Email address</Form.Label>
                    <Form.Control
                      type="email"
                      value={form.email}
                      onChange={update('email')}
                      required
                      autoComplete="email"
                    />
                    <Form.Text className="text-muted">Payment codes are sent here.</Form.Text>
                  </Col>
                  <Col md={6}>
                    <Form.Label>Mobile number</Form.Label>
                    <Form.Control
                      type="tel"
                      value={form.mobile}
                      onChange={update('mobile')}
                      required
                      pattern="01[0-9]{9}"
                      placeholder="01XXXXXXXXX"
                    />
                  </Col>
                  <Col md={3}>
                    <Form.Label>Age</Form.Label>
                    <Form.Control type="number" min={1} max={120} value={form.age} onChange={update('age')} />
                  </Col>
                  <Col md={3}>
                    <Form.Label>Gender</Form.Label>
                    <Form.Select value={form.gender} onChange={update('gender')} required>
                      <option value="">Choose</option>
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                    </Form.Select>
                  </Col>
                </Row>
                <Button type="submit" className="mt-3" disabled={saving}>
                  {saving ? 'Saving…' : 'Save changes'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={5}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-white">
              <strong><i className="bi bi-shield-lock me-2 text-primary" />Change password</strong>
            </Card.Header>
            <Card.Body>
              <Toast message={passwordNotice} onClose={() => setPasswordNotice('')} />
              <ErrorState message={passwordError} onDismiss={() => setPasswordError('')} />
              <Form onSubmit={changePassword}>
                <Form.Group className="mb-3">
                  <Form.Label>Current password</Form.Label>
                  <Form.Control
                    type="password"
                    value={oldPassword}
                    onChange={event => setOldPassword(event.target.value)}
                    required
                    autoComplete="current-password"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>New password</Form.Label>
                  <Form.Control
                    type="password"
                    value={newPassword}
                    onChange={event => setNewPassword(event.target.value)}
                    required
                    autoComplete="new-password"
                  />
                  {strength && (
                    <Form.Text className={`text-${getPasswordColor(strength)}`}>
                      {getPasswordFeedback(strength)}
                    </Form.Text>
                  )}
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Confirm new password</Form.Label>
                  <Form.Control
                    type="password"
                    value={confirmPassword}
                    onChange={event => setConfirmPassword(event.target.value)}
                    required
                    autoComplete="new-password"
                  />
                </Form.Group>
                <Button type="submit" variant="outline-primary" disabled={changingPassword}>
                  {changingPassword ? 'Updating…' : 'Update password'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="border-0 shadow-sm mt-4">
        <Card.Header className="bg-white">
          <strong><i className="bi bi-cup-hot me-2 text-primary" />Meals during your tour</strong>
        </Card.Header>
        <Card.Body>
          <p className="text-muted">
            When a confirmed tour is in progress, choose a restaurant and order that day's meals here.
            Booking starts with Day 1; each day's changes keep the other days' orders.
          </p>
          {bookingsLoading ? <LoadingState label="Checking your active tours…" /> : bookingsError ? (
            <ErrorState message={bookingsError} />
          ) : activeBookings.length ? (
            <Row className="g-3">
              {activeBookings.map(booking => {
                const day = getCurrentTripDay(booking.travel_date, booking.nights)
                return (
                  <Col md={6} key={booking.id}>
                    <Card className="h-100 bg-light border-0">
                      <Card.Body className="d-flex justify-content-between align-items-center gap-3 flex-wrap">
                        <div>
                          <strong>{booking.package || booking.division}</strong>
                          <div className="small text-muted">
                            {booking.customer_code} · Day {day} · {booking.travel_date}
                          </div>
                        </div>
                        <Link to={`/profile/bookings/${booking.id}/meals`} className="btn btn-primary btn-sm">
                          <i className="bi bi-shop me-1" />Order today's meals
                        </Link>
                      </Card.Body>
                    </Card>
                  </Col>
                )
              })}
            </Row>
          ) : (
            <Alert variant="light" className="mb-0">
              Meal ordering appears here once a confirmed tour is underway.
            </Alert>
          )}
        </Card.Body>
      </Card>

      <Card className="border-0 shadow-sm mt-4">
        <Card.Header className="bg-white">
          <strong><i className="bi bi-receipt me-2 text-primary" />Completed tour · overall account</strong>
        </Card.Header>
        <Card.Body>
          {bookingsLoading ? <LoadingState label="Loading completed tour accounts…" /> : bookingsError ? (
            <ErrorState message={bookingsError} />
          ) : completedBookings.length ? (
            <div className="d-flex flex-column gap-3">
              {completedBookings.map(booking => (
                <Card className="border bg-light" key={booking.id}>
                  <Card.Header className="bg-white d-flex justify-content-between align-items-center gap-2 flex-wrap">
                    <div>
                      <strong>{booking.package || booking.division}</strong>
                      <div className="small text-muted">{booking.customer_code} · {booking.travel_date}</div>
                    </div>
                    <Badge bg="secondary">Tour completed</Badge>
                  </Card.Header>
                  <Card.Body>
                    <Row className="g-2">
                      <Col sm={6} md={3}><span className="text-muted">Transport</span><strong className="d-block">{money(booking.transport_cost)}</strong></Col>
                      <Col sm={6} md={3}><span className="text-muted">Hotel</span><strong className="d-block">{money(booking.hotel_cost)}</strong></Col>
                      <Col sm={6} md={3}><span className="text-muted">Meals</span><strong className="d-block">{money(booking.meal_cost)}</strong></Col>
                      <Col sm={6} md={3}><span className="text-muted">Subtotal</span><strong className="d-block">{money(booking.total)}</strong></Col>
                    </Row>
                    <hr />
                    <Row className="g-2">
                      <Col sm={6} md={3}><span className="text-muted">Discount</span><strong className="d-block">−{money(booking.discount)}</strong></Col>
                      <Col sm={6} md={3}><span className="text-muted">Final total</span><strong className="d-block">{money(booking.final_total)}</strong></Col>
                      <Col sm={6} md={3}><span className="text-muted">Paid</span><strong className="d-block">{money(booking.advance)}</strong></Col>
                      <Col sm={6} md={3}><span className="text-muted">Remaining</span><strong className="d-block">{money(booking.remaining)}</strong></Col>
                    </Row>
                    <div className="mt-3">
                      <strong className="small">Meal order details</strong>
                      {booking.food_orders.length ? booking.food_orders.map(order => (
                        <div
                          className="small text-muted"
                          key={`${order.day}-${order.person_number}-${order.meal_type}-${order.menu_item_id}`}
                        >
                          Day {order.day} · {order.meal_type} · {order.restaurant_name} · Person {order.person_number}: {order.name}
                          {order.quantity > 1 ? ` × ${order.quantity}` : ''} — {money(order.price * order.quantity)}
                        </div>
                      )) : <div className="small text-muted">No restaurant meals were ordered.</div>}
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </div>
          ) : (
            <Alert variant="light" className="mb-0">
              Your overall trip account will appear here after a confirmed tour ends.
            </Alert>
          )}
        </Card.Body>
      </Card>

      <Alert variant="info" className="mt-4 mb-0">
        <i className="bi bi-info-circle me-2" />
        Need to change the email on a confirmed booking? Update it here first so payment codes reach you.
      </Alert>
    </Container>
  )
}
