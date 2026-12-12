import { useState } from 'react'
import { Button, Card, Container } from 'react-bootstrap'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { FoodOrderPicker } from '../components/FoodOrderPicker'
import { ErrorState, LoadingState } from '../components/Feedback'
import { useApi } from '../lib/api'
import type { BookingDraft, Catalog, FoodOrderDraft, RestaurantMenuRouteState } from '../types'

const emptyDraft: BookingDraft = {
  persons: 1,
  date: '',
  departureTime: '08:00',
  startDistrictId: '',
  transportId: '',
  roomId: '',
  nights: 1,
  foodOrders: [],
  useRestaurantMenus: true,
  seatNumbers: [],
}

export default function RestaurantMenuPage() {
  const { packageId } = useParams<{ packageId: string }>()
  const location = useLocation()
  const navigate = useNavigate()
  const routeState = location.state as RestaurantMenuRouteState | null
  const { data: catalog, loading, error } = useApi<Catalog>('/catalog')
  const id = Number(packageId)
  const pkg = catalog?.packages.find(item => item.id === id)
  const draft = routeState?.draft || emptyDraft
  const [foodOrders, setFoodOrders] = useState<FoodOrderDraft[]>(draft.foodOrders)
  const returnTo = routeState?.returnTo || `/booking/${id}`
  const maxSelectableDay = routeState?.maxSelectableDay ?? 1

  const returnToBooking = (orders: FoodOrderDraft[]) => {
    navigate(returnTo, {
      state: {
        bookingDraft: {
          ...draft,
          foodOrders: orders,
          useRestaurantMenus: true,
        },
      },
    })
  }

  if (loading) return <Container className="py-5"><LoadingState label="Loading restaurants…" /></Container>
  if (error) return <Container className="py-5"><ErrorState message={error} /></Container>
  if (!pkg) {
    return (
      <Container className="py-5 text-center">
        <ErrorState message="Tour package not found." />
        <Link to="/packages" className="btn btn-outline-primary">Back to packages</Link>
      </Container>
    )
  }

  return (
    <Container className="py-4 fade-in">
      <Button variant="outline-primary" className="mb-3" onClick={() => returnToBooking(draft.foodOrders)}>
        <i className="bi bi-arrow-left me-1" />Back to booking
      </Button>
      <h1 className="section-title">Restaurants &amp; menus</h1>
      <p className="section-subtitle">
        Choose a restaurant along <strong>{pkg.title}</strong>, then select meals for each traveller.
        {maxSelectableDay === 1 && ' Booking includes Day 1 meals; order later days from My Profile during your tour.'}
      </p>

      <Card className="border-0 shadow-sm">
        <Card.Body>
          <FoodOrderPicker
            packageId={id}
            persons={draft.persons}
            nights={draft.nights}
            maxDay={maxSelectableDay}
            value={foodOrders}
            onChange={setFoodOrders}
          />
          <div className="d-flex justify-content-end mt-4">
            <Button onClick={() => returnToBooking(foodOrders)}>
              <i className="bi bi-check2 me-1" />Save meals and return to booking
            </Button>
          </div>
        </Card.Body>
      </Card>
    </Container>
  )
}
