import { useMemo, useState } from 'react'
import { Badge, Button, Card, Col, Form, Row } from 'react-bootstrap'
import { api, useApi } from '../lib/api'
import { getFoodImage } from '../lib/foodImages'
import type { FoodOrder, FoodOrderDraft, FoodPreferences, MealType, PackageStop } from '../types'
import { ErrorState, LoadingState } from './Feedback'

const MEAL_TYPES: { key: MealType; label: string; icon: string }[] = [
  { key: 'breakfast', label: 'Breakfast', icon: 'bi-cup-hot' },
  { key: 'lunch', label: 'Lunch', icon: 'bi-egg-fried' },
  { key: 'dinner', label: 'Dinner', icon: 'bi-moon-stars' },
  { key: 'snacks', label: 'Snacks', icon: 'bi-cup-straw' },
]

/** Each meal type gets its own colour so the tabs and cards read at a glance. */
const MEAL_GRADIENT: Record<MealType, string> = {
  breakfast: 'linear-gradient(135deg, #b45309 0%, #a16207 100%)',
  lunch: 'linear-gradient(135deg, #047857 0%, #15803d 100%)',
  dinner: 'linear-gradient(135deg, #6d28d9 0%, #a21caf 100%)',
  snacks: 'linear-gradient(135deg, #0e7490 0%, #1d4ed8 100%)',
}

const orderKey = (order: FoodOrderDraft) => `${order.day}:${order.meal_type}:${order.person_number}`

/**
 * Lets the traveller pick restaurant dishes for each day and each person.
 * The server re-validates every order, so this component only collects intent.
 */
export function FoodOrderPicker({
  packageId,
  persons,
  nights,
  maxDay,
  allowedDay,
  value,
  onChange,
}: {
  packageId: number
  persons: number
  nights: number
  maxDay?: number
  allowedDay?: number
  value: FoodOrderDraft[]
  onChange: (orders: FoodOrderDraft[]) => void
}) {
  const { data, loading, error } = useApi<{ stops: PackageStop[] }>(
    `/catalog/restaurants?package_id=${packageId}`,
  )
  const [day, setDay] = useState(allowedDay || 1)
  const [person, setPerson] = useState(1)
  const [type, setType] = useState<MealType>('breakfast')
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<number | null>(null)

  const days = Math.min(Math.max(1, nights), 7, maxDay ?? 7)
  const stops = data?.stops || []
  const restaurants = useMemo(
    () => stops.flatMap(stop => stop.restaurants.map(restaurant => ({
      ...restaurant,
      stop_name: stop.stop_name,
    }))),
    [stops],
  )

  const allMenuItems = useMemo(() => {
    const items: { id: number; name: string; price: number; restaurant_id: number; restaurant_name: string; meal_type: MealType; image_url: string }[] = []
    restaurants.forEach(restaurant => {
      restaurant.menu.forEach(item => items.push({
        ...item,
        restaurant_id: restaurant.id,
        restaurant_name: restaurant.name,
      }))
    })
    return items
  }, [restaurants])

  const menuItems = useMemo(
    () => allMenuItems.filter(item =>
      item.meal_type === type && item.restaurant_id === selectedRestaurantId),
    [allMenuItems, selectedRestaurantId, type],
  )

  const selectedForSlot = (menuItemId: number, restaurantId: number) =>
    value.some(order =>
      order.day === day && order.person_number === person && order.meal_type === type
      && order.menu_item_id === menuItemId && order.restaurant_id === restaurantId)

  const toggle = (menuItemId: number, restaurantId: number, itemType: MealType) => {
    const rest = value.filter(order => !(order.day === day && order.person_number === person && order.meal_type === itemType))
    const existing = value.find(order =>
      order.day === day && order.person_number === person && order.meal_type === itemType)
    if (existing && existing.menu_item_id === menuItemId && existing.restaurant_id === restaurantId) {
      onChange(rest)
      return
    }
    onChange([...rest, {
      day, person_number: person, restaurant_id: restaurantId,
      menu_item_id: menuItemId, meal_type: itemType, quantity: 1,
    }])
  }

  const increment = (menuItemId: number, restaurantId: number, itemType: MealType, delta: number) => {
    const existing = value.find(order =>
      order.day === day && order.person_number === person && order.meal_type === itemType)
    if (!existing) return
    const quantity = existing.quantity + delta
    if (quantity < 1) {
      onChange(value.filter(order => !(order.day === day && order.person_number === person && order.meal_type === itemType)))
      return
    }
    onChange(value.map(order =>
      order.day === day && order.person_number === person && order.meal_type === itemType
        ? { ...order, quantity: Math.min(10, quantity) }
        : order))
  }

  const quantityFor = (menuItemId: number, restaurantId: number, itemType: MealType) => {
    const existing = value.find(order =>
      order.day === day && order.person_number === person && order.meal_type === itemType
      && order.menu_item_id === menuItemId && order.restaurant_id === restaurantId)
    return existing?.quantity || 0
  }

  const total = value.reduce((sum, order) => {
    const item = allMenuItems.find(candidate =>
      candidate.id === order.menu_item_id && candidate.restaurant_id === order.restaurant_id)
    return sum + (item ? item.price * order.quantity : 0)
  }, 0)

  if (loading) return <LoadingState label="Loading restaurant menus…" />
  if (error) return <ErrorState message={error} />
  if (!restaurants.length) {
    return (
      <p className="text-muted mb-0">
        <i className="bi bi-info-circle me-2" />
        No restaurant menus are published for this tour yet. You can still book the trip.
      </p>
    )
  }

  return (
    <div>
      <Row className="g-3 align-items-end mb-3">
        <Col sm={4} md={3}>
          <Form.Label className="small fw-semibold">Day</Form.Label>
          <Form.Select value={day} onChange={event => setDay(Number(event.target.value))} disabled={allowedDay !== undefined}>
            {allowedDay !== undefined ? (
              <option value={allowedDay}>Day {allowedDay} · today</option>
            ) : Array.from({ length: days }, (_, index) => (
              <option key={index + 1} value={index + 1}>Day {index + 1}</option>
            ))}
          </Form.Select>
        </Col>
        <Col sm={4} md={3}>
          <Form.Label className="small fw-semibold">Traveller</Form.Label>
          <Form.Select value={person} onChange={event => setPerson(Number(event.target.value))}>
            {Array.from({ length: persons }, (_, index) => (
              <option key={index + 1} value={index + 1}>Person {index + 1}</option>
            ))}
          </Form.Select>
        </Col>
        <Col sm={4} md={3}>
          <Form.Label className="small fw-semibold">Meal</Form.Label>
          <Form.Select value={type} onChange={event => setType(event.target.value as MealType)}>
            {MEAL_TYPES.map(item => (
              <option key={item.key} value={item.key}>{item.label}</option>
            ))}
          </Form.Select>
        </Col>
        <Col md={3} className="text-md-end">
          <Badge bg="primary" className="fs-6">{value.length} selection{value.length === 1 ? '' : 's'}</Badge>
        </Col>
        <Col md={6}>
          <Form.Label className="small fw-semibold">Restaurant</Form.Label>
          <Form.Select
            value={selectedRestaurantId ?? ''}
            onChange={event => setSelectedRestaurantId(event.target.value ? Number(event.target.value) : null)}
            aria-label="Choose a restaurant to view its menu"
          >
            <option value="">Choose a restaurant to see its menu</option>
            {restaurants.map(restaurant => (
              <option key={restaurant.id} value={restaurant.id}>
                {restaurant.name} · {restaurant.stop_name}
              </option>
            ))}
          </Form.Select>
        </Col>
      </Row>

      {selectedRestaurantId === null ? (
        <p className="text-muted mb-0">
          <i className="bi bi-shop me-2" />
          Select a restaurant above to browse its {type} menu.
        </p>
      ) : menuItems.length === 0 ? (
        <p className="text-muted">
          <i className="bi bi-info-circle me-2" />
          No {type} dishes are available at this restaurant.
        </p>
      ) : (
        <Row xs={1} sm={2} lg={3} className="g-3">
          {menuItems.map(item => {
            const quantity = quantityFor(item.id, item.restaurant_id, type)
            const chosen = selectedForSlot(item.id, item.restaurant_id)
            return (
              <Col key={`${item.restaurant_id}-${item.id}`}>
                <Card
                  className={`food-item-card h-100 ${chosen ? 'selected' : ''}`}
                  style={{ '--food-gradient': MEAL_GRADIENT[type] } as React.CSSProperties}
                >
                  <Card.Img
                    variant="top"
                    className="food-menu-image"
                    src={getFoodImage(item.name, item.image_url, type)}
                    alt={item.name}
                    loading="lazy"
                  />
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                      <div>
                        <Card.Title className="fs-6 fw-bold mb-1">{item.name}</Card.Title>
                        <small className="text-muted d-block">
                          <i className="bi bi-shop me-1" />{item.restaurant_name}
                        </small>
                      </div>
                      <Badge bg="primary-subtle" text="primary" className="text-nowrap food-price-badge">
                        {Number(item.price).toLocaleString()} ৳
                      </Badge>
                    </div>
                    {chosen ? (
                      <div className="d-flex align-items-center gap-2 mt-2">
                        <Button size="sm" variant="outline-primary" onClick={() => increment(item.id, item.restaurant_id, type, -1)} aria-label="Decrease quantity">
                          <i className="bi bi-dash" />
                        </Button>
                        <span className="fw-bold">{quantity}</span>
                        <Button size="sm" variant="outline-primary" onClick={() => increment(item.id, item.restaurant_id, type, 1)} aria-label="Increase quantity">
                          <i className="bi bi-plus" />
                        </Button>
                        <Button size="sm" variant="link" className="ms-auto p-0 text-danger" onClick={() => toggle(item.id, item.restaurant_id, type)}>
                          Remove
                        </Button>
                      </div>
                    ) : (
                      <Button size="sm" variant="outline-primary" className="mt-2 w-100" onClick={() => toggle(item.id, item.restaurant_id, type)}>
                        <i className="bi bi-plus-lg me-1" />Add
                      </Button>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            )
          })}
        </Row>
      )}

      {value.length > 0 && (
        <div className="food-summary mt-3">
          <strong>{value.length} selection{value.length === 1 ? '' : 's'}</strong> · estimated{' '}
          <strong>{total.toLocaleString()} ৳</strong> for the days shown so far.
        </div>
      )}
    </div>
  )
}

/** Saves a traveller's favourite dishes so they can be reused on the next booking. */
export function FoodPreferencesPanel({ packageId }: { packageId: number }) {
  const { data, loading, error, refetch } = useApi<FoodPreferences>('/bookings/preferences')
  const { data: catalog } = useApi<{ meals: { meal_type: string; name: string }[] }>('/catalog')
  const [saving, setSaving] = useState(false)
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [notice, setNotice] = useState('')
  const [saveError, setSaveError] = useState('')

  const meals = catalog?.meals || []

  const save = async () => {
    setSaving(true)
    setSaveError('')
    try {
      await api('/bookings/preferences', { method: 'PUT', body: JSON.stringify(draft) })
      setNotice('Your food preferences have been saved.')
      await refetch()
    } catch (reason) {
      setSaveError(reason instanceof Error ? reason.message : 'Could not save your preferences')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return null

  const valueFor = (key: string) => draft[key] ?? data?.[key as keyof FoodPreferences] ?? ''

  return (
    <Card className="border-0 shadow-sm mt-3">
      <Card.Header className="bg-white">
        <strong><i className="bi bi-heart me-2 text-primary" />My food favourites</strong>
      </Card.Header>
      <Card.Body>
        {error && <ErrorState message={error} />}
        {saveError && <ErrorState message={saveError} onDismiss={() => setSaveError('')} />}
        {notice && <p className="text-success small"><i className="bi bi-check-circle me-1" />{notice}</p>}
        <Row className="g-3">
          {MEAL_TYPES.filter(item => item.key !== 'snacks').map(item => (
            <Col sm={6} md={3} key={item.key}>
              <Form.Label className="small fw-semibold">{item.label}</Form.Label>
              <Form.Select
                value={valueFor(item.key)}
                onChange={event => setDraft(current => ({ ...current, [item.key]: event.target.value }))}
              >
                <option value="">No preference</option>
                {meals.filter(meal => meal.meal_type === item.key).map(meal => (
                  <option key={meal.name} value={meal.name}>{meal.name}</option>
                ))}
              </Form.Select>
            </Col>
          ))}
        </Row>
        <Button size="sm" className="mt-3" onClick={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save preferences'}
        </Button>
      </Card.Body>
    </Card>
  )
}
