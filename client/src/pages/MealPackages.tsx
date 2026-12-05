import { useEffect, useState } from 'react'
import { Container, Row, Col, Card, Spinner, Badge, Tab, Nav, TabContainer } from 'react-bootstrap'
import { supabase } from '../lib/supabase'
import type { MealItem } from '../types'

export default function MealPackages() {
  const [meals, setMeals] = useState<MealItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('meal_items')
      .select('*')
      .order('meal_type, price')
      .then(({ data }) => {
        setMeals((data as MealItem[]) || [])
        setLoading(false)
      })
  }, [])

  const breakfastItems = meals.filter((m) => m.meal_type === 'breakfast')
  const lunchItems = meals.filter((m) => m.meal_type === 'lunch')
  const dinnerItems = meals.filter((m) => m.meal_type === 'dinner')

  if (loading) return <Container className="py-5 text-center"><Spinner animation="border" /></Container>

  return (
    <Container className="py-4 fade-in">
      <div className="text-center mb-4">
        <h1 className="section-title">Meal Packages</h1>
        <p className="section-subtitle">
          Customize your meals for each day of your tour. Breakfast, lunch, and dinner options for up to 7 days.
        </p>
      </div>

      <Tab.Container defaultActiveKey="breakfast">
        <Nav variant="pills" className="justify-content-center mb-4 flex-wrap">
          <Nav.Item>
            <Nav.Link eventKey="breakfast">
              <i className="bi bi-cup-hot me-2"></i>Breakfast
              <Badge bg="light text-dark ms-2">{breakfastItems.length}</Badge>
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="lunch">
              <i className="bi bi-egg-fried me-2"></i>Lunch
              <Badge bg="light text-dark ms-2">{lunchItems.length}</Badge>
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="dinner">
              <i className="bi bi-moon-stars me-2"></i>Dinner
              <Badge bg="light text-dark ms-2">{dinnerItems.length}</Badge>
            </Nav.Link>
          </Nav.Item>
        </Nav>

        <Tab.Content>
          <Tab.Pane eventKey="breakfast">
            <MealGrid title="Breakfast Options" items={breakfastItems} icon="bi-cup-hot" />
          </Tab.Pane>
          <Tab.Pane eventKey="lunch">
            <MealGrid title="Lunch Options" items={lunchItems} icon="bi-egg-fried" />
          </Tab.Pane>
          <Tab.Pane eventKey="dinner">
            <MealGrid title="Dinner Options" items={dinnerItems} icon="bi-moon-stars" />
          </Tab.Pane>
        </Tab.Content>
      </Tab.Container>

      <Card className="mt-4 border-0 shadow-sm bg-light">
        <Card.Body>
          <h5 className="fw-bold mb-3"><i className="bi bi-info-circle me-2 text-primary"></i>How Meal Booking Works</h5>
          <Row>
            <Col md={4} className="mb-2">
              <p className="mb-0"><strong>1.</strong> Select a tour package and start booking</p>
            </Col>
            <Col md={4} className="mb-2">
              <p className="mb-0"><strong>2.</strong> Choose meals for each day (up to 7 days)</p>
            </Col>
            <Col md={4} className="mb-2">
              <p className="mb-0"><strong>3.</strong> Each day can have breakfast, lunch, and dinner</p>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </Container>
  )
}

function MealGrid({ title, items, icon }: { title: string; items: MealItem[]; icon: string }) {
  if (items.length === 0) {
    return <p className="text-center text-muted py-4">No items available.</p>
  }
  return (
    <div>
      <h4 className="fw-bold mb-3"><i className={`bi ${icon} me-2`}></i>{title}</h4>
      <Row xs={1} sm={2} md={3} lg={4} className="g-3">
        {items.map((item) => (
          <Col key={item.id}>
            <Card className="h-100 border-0 shadow-sm">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h6 className="fw-bold mb-0">{item.name}</h6>
                  <Badge bg="primary-subtle text-primary">{item.price} TK</Badge>
                </div>
                {item.description && (
                  <p className="text-muted small mb-0">{item.description}</p>
                )}
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  )
}
