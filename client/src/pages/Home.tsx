import { useEffect, useState } from 'react'
import { Container, Row, Col, Card, Button, Spinner } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { TourPackage } from '../types'
import { getTourPackageImage } from '../lib/packageImages'

export default function Home() {
  const [packages, setPackages] = useState<TourPackage[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('tour_packages')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(6)
      .then(({ data }) => {
        setPackages((data as TourPackage[]) || [])
        setLoading(false)
      })
  }, [])

  return (
    <div className="fade-in">
      <section className="hero-section text-center">
        <Container>
          <h1 className="hero-title">Discover Bangladesh</h1>
          <p className="hero-subtitle mx-auto">
            From the mangrove forests of Sundarbans to the floating markets of Barishal —
            book your next adventure across Bangladesh's most beautiful regions.
          </p>
          <div className="d-flex gap-3 justify-content-center mt-4 flex-wrap">
            <Link to="/packages"><Button size="lg" variant="light" className="fw-semibold">
              <i className="bi bi-compass me-2"></i>Browse Tours
            </Button></Link>
            <Link to="/meals"><Button size="lg" variant="outline-light">
              <i className="bi bi-egg-fried me-2"></i>Meal Packages
            </Button></Link>
          </div>
        </Container>
      </section>

      <Container className="py-5">
        <div className="text-center mb-4">
          <h2 className="section-title">Featured Tour Packages</h2>
          <p className="section-subtitle">Explore our curated trips across Bangladesh's stunning regions</p>
        </div>

        {loading ? (
          <div className="text-center py-5"><Spinner animation="border" /></div>
        ) : (
          <Row xs={1} md={2} lg={3} className="g-4">
            {packages.map((pkg) => (
              <Col key={pkg.id}>
                <Card className="package-card h-100">
                  <div style={{ height: '200px', overflow: 'hidden' }}>
                    <img
                      src={pkg.image_url || getTourPackageImage(pkg.title)}
                      alt={pkg.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <Card.Body className="d-flex flex-column">
                    <span className="region-badge mb-2">{pkg.region}</span>
                    <Card.Title className="fw-bold">{pkg.title}</Card.Title>
                    <Card.Text className="text-muted small">
                      {pkg.locations.join(' → ')}
                    </Card.Text>
                    <p className="audience-badge mb-2">
                      <i className="bi bi-people me-1"></i>{pkg.target_audience}
                    </p>
                    <div className="d-flex justify-content-between align-items-center mt-auto">
                      <span className="fw-bold text-primary">
                        {pkg.price_per_person.toLocaleString()} BDT
                        <small className="text-muted fw-normal"> /person</small>
                      </span>
                      <span className="badge bg-success-subtle text-success">
                        {pkg.duration_days} days
                      </span>
                    </div>
                  </Card.Body>
                  <Card.Footer className="bg-white border-0 pb-3">
                    <Link to={`/packages/${pkg.id}`}><Button variant="primary" className="w-100">
                      View Details
                    </Button></Link>
                  </Card.Footer>
                </Card>
              </Col>
            ))}
          </Row>
        )}

        <div className="text-center mt-5">
          <Link to="/packages"><Button variant="outline-primary" size="lg">
            View All Packages <i className="bi bi-arrow-right ms-1"></i>
          </Button></Link>
        </div>
      </Container>

      <section className="py-5 bg-white">
        <Container>
          <Row className="text-center g-4">
            <Col md={3}>
              <i className="bi bi-map feature-icon"></i>
              <h5 className="fw-bold">Multiple Regions</h5>
              <p className="text-muted small">Tours across Barishal, Khulna, and more</p>
            </Col>
            <Col md={3}>
              <i className="bi bi-calendar-check feature-icon"></i>
              <h5 className="fw-bold">Easy Booking</h5>
              <p className="text-muted small">Book your trip with seat availability tracking</p>
            </Col>
            <Col md={3}>
              <i className="bi bi-egg-fried feature-icon"></i>
              <h5 className="fw-bold">Meal Packages</h5>
              <p className="text-muted small">Customize meals for each day, up to 7 days</p>
            </Col>
            <Col md={3}>
              <i className="bi bi-shield-check feature-icon"></i>
              <h5 className="fw-bold">OTP Verified</h5>
              <p className="text-muted small">Email OTP verification for secure bookings</p>
            </Col>
          </Row>
        </Container>
      </section>

      <footer className="footer-section text-center">
        <Container>
          <p className="mb-0">&copy; 2026 Bangladesh Travel & Tours. All rights reserved.</p>
        </Container>
      </footer>
    </div>
  )
}
