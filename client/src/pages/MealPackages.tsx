import { Container, Row, Col, Card, Badge, Tab, Nav, Alert } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useApi } from '../lib/api'
import type { MealItem } from '../types'
import { ErrorState, LoadingState } from '../components/Feedback'
import { getFoodImage } from '../lib/foodImages'

type TabKey = 'breakfast' | 'lunch' | 'dinner' | 'snacks'

const TABS: { key: TabKey; label: string; icon: string; blurb: string; gradient: string }[] = [
  { key: 'breakfast', label: 'Breakfast', icon: 'bi-cup-hot', blurb: 'Start the day with local paratha, omelette and fresh juice.', gradient: 'linear-gradient(135deg, #b45309 0%, #a16207 100%)' },
  { key: 'lunch', label: 'Lunch', icon: 'bi-egg-fried', blurb: 'Traditional khichuri, biryani and curry served with rice.', gradient: 'linear-gradient(135deg, #047857 0%, #15803d 100%)' },
  { key: 'dinner', label: 'Dinner', icon: 'bi-moon-stars', blurb: 'Evening meals of BBQ, rezala and seasonal vegetables.', gradient: 'linear-gradient(135deg, #6d28d9 0%, #a21caf 100%)' },
  { key: 'snacks', label: 'Snacks', icon: 'bi-cup-straw', blurb: 'Tea, fuchka, singara and other light bites between stops.', gradient: 'linear-gradient(135deg, #0e7490 0%, #1d4ed8 100%)' },
]

export default function MealPackages() {
  const { data, loading, error } = useApi<{ meals: MealItem[]; snacks: MealItem[] }>('/catalog')

  // Snacks are their own category and are no longer folded into dinner.
  const byType = (type: TabKey): MealItem[] => {
    if (!data) return []
    if (type === 'snacks') {
      return data.snacks.map(item => ({ ...item, meal_type: 'snacks' as const }))
    }
    return data.meals.filter(item => item.meal_type === type)
  }

  if (loading) return <Container className="py-5"><LoadingState label="Loading meal packages…" /></Container>

  const totalItems = TABS.reduce((sum, tab) => sum + byType(tab.key).length, 0)

  return (
    <Container className="py-4 fade-in">
      <div className="text-center mb-4">
        <h1 className="section-title">Meal Packages</h1>
        <p className="section-subtitle">
          Customise your meals for each day of your tour — breakfast, lunch, dinner and snacks for up to seven days.
        </p>
      </div>
      <ErrorState message={error} />

      <Tab.Container defaultActiveKey="breakfast">
        <Nav variant="pills" className="justify-content-center mb-4 flex-wrap gap-1">
          {TABS.map(tab => (
            <Nav.Item key={tab.key}>
              <Nav.Link eventKey={tab.key}>
                <i className={`bi ${tab.icon} me-2`} />{tab.label}
                <Badge bg="light text-dark ms-2">{byType(tab.key).length}</Badge>
              </Nav.Link>
            </Nav.Item>
          ))}
        </Nav>

        <Tab.Content>
          {TABS.map(tab => (
            <Tab.Pane eventKey={tab.key} key={tab.key}>
              <p className="text-muted text-center mb-4">{tab.blurb}</p>
              <MealGrid items={byType(tab.key)} icon={tab.icon} gradient={tab.gradient} />
            </Tab.Pane>
          ))}
        </Tab.Content>
      </Tab.Container>

      <Card className="mt-5 border-0 shadow-sm">
        <Card.Body>
          <h5 className="fw-bold mb-3"><i className="bi bi-info-circle me-2 text-primary" />How meal booking works</h5>
          <Row className="g-3">
            <Col md={4}>
              <div className="how-step">
                <span className="how-step-number">1</span>
                <p className="mb-0">Pick a tour package and start your booking.</p>
              </div>
            </Col>
            <Col md={4}>
              <div className="how-step">
                <span className="how-step-number">2</span>
                <p className="mb-0">Choose meals for each day, up to seven days.</p>
              </div>
            </Col>
            <Col md={4}>
              <div className="how-step">
                <span className="how-step-number">3</span>
                <p className="mb-0">Every day can have breakfast, lunch, dinner and snacks.</p>
              </div>
            </Col>
          </Row>
          <div className="text-center mt-4">
            <Link to="/packages" className="btn btn-primary">
              <i className="bi bi-compass me-2" />Choose a tour package
            </Link>
          </div>
        </Card.Body>
      </Card>

      <p className="text-center text-muted small mt-4 mb-0">
        {totalItems} dishes available across the catalogue.
      </p>
    </Container>
  )
}

function MealGrid({ items, icon, gradient }: { items: MealItem[]; icon: string; gradient: string }) {
  if (!items.length) {
    return (
      <Card className="text-center py-5 border-0 shadow-sm"><Card.Body>
        <i className={`bi ${icon} text-muted`} style={{ fontSize: '2rem' }} />
        <p className="text-muted mt-2 mb-0">No items in this category yet.</p>
      </Card.Body></Card>
    )
  }
  return (
    <Row xs={1} sm={2} md={3} lg={4} className="g-3">
      {items.map(item => (
        <Col key={`${item.meal_type}-${item.id}`}>
          <Card className="h-100 border-0 shadow-sm meal-item-card" style={{ '--meal-gradient': gradient } as React.CSSProperties}>
            <div className="meal-item-image">
              <img src={getFoodImage(item.name, item.image_url, item.meal_type)} alt={item.name} loading="lazy" />
            </div>
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                <h6 className="fw-bold mb-0">{item.name}</h6>
                <Badge bg="primary-subtle" text="primary" className="text-nowrap">
                  {Number(item.price).toLocaleString()} ৳
                </Badge>
              </div>
              <small className="text-muted text-capitalize">
                <i className="bi bi-cup-hot me-1" />{item.meal_type}
              </small>
            </Card.Body>
          </Card>
        </Col>
      ))}
    </Row>
  )
}
