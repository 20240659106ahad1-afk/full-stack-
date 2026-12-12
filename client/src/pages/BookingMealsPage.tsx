import { useEffect, useState } from 'react'
import { Alert, Button, Card, Container } from 'react-bootstrap'
import { Link, useParams } from 'react-router-dom'
import { FoodOrderPicker } from '../components/FoodOrderPicker'
import { ErrorState, LoadingState } from '../components/Feedback'
import { api, useApi } from '../lib/api'
import { getCurrentTripDay } from '../lib/tripDay'
import type { Booking, FoodOrderDraft } from '../types'

export default function BookingMealsPage() {
  const { bookingId } = useParams<{ bookingId: string }>()
  const { data: booking, loading, error } = useApi<Booking>(bookingId ? `/bookings/${bookingId}` : null)
  const [foodOrders, setFoodOrders] = useState<FoodOrderDraft[]>([])
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!booking) return
    setFoodOrders(booking.food_orders.map(order => ({
      day: order.day,
      person_number: order.person_number,
      restaurant_id: order.restaurant_id,
      menu_item_id: order.menu_item_id,
      meal_type: order.meal_type,
      quantity: order.quantity,
    })))
  }, [booking])

  const activeDay = booking?.status === 'confirmed'
    ? getCurrentTripDay(booking.travel_date, booking.nights)
    : null

  const saveMeals = async () => {
    if (!booking || activeDay === null) return
    setSaving(true)
    setSaveError('')
    setNotice('')
    try {
      const result = await api<{ booking: Booking }>(`/bookings/${booking.id}/food`, {
        method: 'PUT',
        body: JSON.stringify({
          day: activeDay,
          food_orders: foodOrders.filter(order => order.day === activeDay),
        }),
      })
      setFoodOrders(result.booking.food_orders.map(order => ({
        day: order.day,
        person_number: order.person_number,
        restaurant_id: order.restaurant_id,
        menu_item_id: order.menu_item_id,
        meal_type: order.meal_type,
        quantity: order.quantity,
      })))
      setNotice(`Day ${activeDay} meal order saved. Other days' orders were kept.`)
    } catch (reason) {
      setSaveError(reason instanceof Error ? reason.message : 'Could not save your meal order')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Container className="py-5"><LoadingState label="Loading your booking…" /></Container>
  if (error) return <Container className="py-5"><ErrorState message={error} /></Container>
  if (!booking) return <Container className="py-5"><ErrorState message="Booking not found." /></Container>

  return (
    <Container className="py-4 fade-in">
      <Link to="/profile" className="btn btn-outline-primary mb-3">
        <i className="bi bi-arrow-left me-1" />Back to profile
      </Link>
      <h1 className="section-title">Order today's meals</h1>
      <p className="section-subtitle">
        {booking.package || booking.division} · Booking {booking.customer_code}
      </p>

      {activeDay === null ? (
        <Alert variant="info">
          <i className="bi bi-info-circle me-2" />
          {booking.status !== 'confirmed'
            ? 'Meal ordering is available after your booking is confirmed and the tour begins.'
            : 'Meal ordering is available only while this confirmed tour is in progress.'}
        </Alert>
      ) : (
        <>
          <Alert variant="info">
            Select a restaurant and dishes for Day {activeDay}. Orders for other days will not be changed.
          </Alert>
          {notice && <Alert variant="success" dismissible onClose={() => setNotice('')}>{notice}</Alert>}
          <ErrorState message={saveError} onDismiss={() => setSaveError('')} />
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <FoodOrderPicker
                packageId={booking.package_id}
                persons={booking.transport_persons}
                nights={booking.nights}
                allowedDay={activeDay}
                value={foodOrders}
                onChange={setFoodOrders}
              />
              <div className="d-flex justify-content-end mt-4">
                <Button onClick={saveMeals} disabled={saving}>
                  {saving ? 'Saving…' : `Save Day ${activeDay} meals`}
                </Button>
              </div>
            </Card.Body>
          </Card>
          {!!booking.food_orders.filter(order => order.day !== activeDay).length && (
            <Card className="border-0 shadow-sm mt-3">
              <Card.Header className="bg-white"><strong>Other days' orders</strong></Card.Header>
              <Card.Body>
                {booking.food_orders.filter(order => order.day !== activeDay).map((order, index) => (
                  <div className="small text-muted" key={`${order.day}-${order.person_number}-${order.meal_type}-${index}`}>
                    Day {order.day} · {order.meal_type} · Person {order.person_number}: {order.name}
                  </div>
                ))}
              </Card.Body>
            </Card>
          )}
        </>
      )}
    </Container>
  )
}
