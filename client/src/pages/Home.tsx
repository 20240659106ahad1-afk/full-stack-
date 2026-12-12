import { useMemo, useState } from 'react'
import { Container, Row, Col, Button, InputGroup, Form } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { useApi } from '../lib/api'
import type { TourPackage } from '../types'
import { PackageCard } from '../components/PackageCard'
import { ErrorState, SkeletonGrid } from '../components/Feedback'
import { getRegionColors } from '../lib/regionColors'
import { HeroRoadTrip } from '../components/HeroRoadTrip'

const HIGHLIGHTS = [
  { icon: 'bi-map', title: 'Seven Divisions', text: 'Tours across every corner of Bangladesh, from the Sundarbans to the tea gardens of Sylhet.', gradient: 'linear-gradient(135deg, #6d28d9 0%, #a21caf 100%)' },
  { icon: 'bi-calendar-check', title: 'Live Seat Tracking', text: 'See exactly how many seats are left before you book. No guesswork, no overbooking.', gradient: 'linear-gradient(135deg, #0e7490 0%, #1d4ed8 100%)' },
  { icon: 'bi-cup-hot', title: 'Restaurant Meals', text: 'Pick dishes from the local kitchens along your route, day by day and person by person.', gradient: 'linear-gradient(135deg, #c2410c 0%, #b45309 100%)' },
  { icon: 'bi-shield-check', title: 'Secure Booking', text: 'Every payment is confirmed with a one-time code sent to your email address.', gradient: 'linear-gradient(135deg, #047857 0%, #15803d 100%)' },
]

export default function Home() {
  const navigate = useNavigate()
  const { data: catalog, loading, error } = useApi<{ packages: TourPackage[] }>('/catalog')
  const [search, setSearch] = useState('')
  const packages = catalog?.packages || []

  const featured = useMemo(() => packages.slice(0, 6), [packages])
  const regions = useMemo(() => {
    const counts = new Map<string, number>()
    packages.forEach(item => counts.set(item.region, (counts.get(item.region) || 0) + 1))
    return Array.from(counts.entries())
  }, [packages])

  const searchPackages = (event: React.FormEvent) => {
    event.preventDefault()
    navigate(`/packages${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''}`)
  }

  return (
    <div className="fade-in">
      <section className="hero-section">
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />
        <div className="hero-orb hero-orb-three" />
        <Container className="position-relative">
          <Row className="align-items-center g-5">
            <Col lg={7}>
              <span className="hero-eyebrow">
                <i className="bi bi-stars me-2" />24 curated tours · 8 divisions
              </span>
              <h1 className="hero-title">Discover Bangladesh, one trip at a time</h1>
              <p className="hero-subtitle">
                From the mangrove creeks of the Sundarbans to the floating markets of Barishal and the
                tea slopes of Sylhet — plan it, price it, and book it in minutes.
              </p>
              <div className="d-flex gap-3 flex-wrap mt-4">
                <Link to="/packages">
                  <Button size="lg" variant="light" className="fw-semibold hero-cta">
                    <i className="bi bi-compass me-2" />Browse tours
                  </Button>
                </Link>
                <Link to="/meals">
                  <Button size="lg" variant="outline-light" className="hero-cta">
                    <i className="bi bi-egg-fried me-2" />Meal packages
                  </Button>
                </Link>
              </div>

              <Form onSubmit={searchPackages} className="hero-search mt-4">
                <InputGroup size="lg">
                  <InputGroup.Text><i className="bi bi-search" /></InputGroup.Text>
                  <Form.Control
                    placeholder="Search by tour name, region, or stop"
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                    aria-label="Search tour packages"
                  />
                  <Button variant="success" type="submit">Search</Button>
                </InputGroup>
              </Form>
            </Col>
            <Col lg={5} className="d-none d-lg-block">
              <HeroRoadTrip />
            </Col>
          </Row>
        </Container>
      </section>

      <Container className="py-5">
        <div className="text-center mb-4">
          <h2 className="section-title">Featured tour packages</h2>
          <p className="section-subtitle">Hand-picked trips across Bangladesh's most beautiful regions</p>
        </div>

        <ErrorState message={error} />

        {loading ? (
          <SkeletonGrid count={6} />
        ) : featured.length ? (
          <Row xs={1} md={2} lg={3} className="g-4">
            {featured.map(pkg => (
              <Col key={pkg.id}><PackageCard pkg={pkg} /></Col>
            ))}
          </Row>
        ) : (
          <p className="text-center text-muted py-5">No packages are published yet.</p>
        )}

        <div className="text-center mt-5">
          <Link to="/packages">
            <Button variant="outline-primary" size="lg">
              View all {packages.length || 24} packages <i className="bi bi-arrow-right ms-1" />
            </Button>
          </Link>
        </div>
      </Container>

      {regions.length > 0 && (
        <section className="py-5 region-section">
          <Container>
            <div className="text-center mb-4">
              <h2 className="section-title">Explore by region</h2>
              <p className="section-subtitle">Pick a division and we will show you every tour that starts there</p>
            </div>
            <Row xs={2} md={4} className="g-3">
              {regions.map(([region, count]) => {
                const colors = getRegionColors(region)
                return (
                  <Col key={region}>
                    <Link
                      to={`/packages?region=${encodeURIComponent(region)}`}
                      className="region-tile"
                      style={{
                        '--tile-gradient': colors.gradient,
                        '--tile-solid': colors.solid,
                        '--tile-text': colors.text,
                      } as React.CSSProperties}
                    >
                      <i className="bi bi-geo-alt-fill" />
                      <strong>{region}</strong>
                      <span>{count} tour{count === 1 ? '' : 's'}</span>
                    </Link>
                  </Col>
                )
              })}
            </Row>
          </Container>
        </section>
      )}

      <section className="py-5 bg-white">
        <Container>
          <div className="text-center mb-5">
            <h2 className="section-title">Why travellers choose us</h2>
            <p className="section-subtitle">Everything you need to plan a trip, in one place</p>
          </div>
          <Row className="g-4">
            {HIGHLIGHTS.map(item => (
              <Col md={6} lg={3} key={item.title}>
                <div className="highlight-card h-100" style={{ '--feature-gradient': item.gradient } as React.CSSProperties}>
                  <i className={`bi ${item.icon} feature-icon`} />
                  <h5 className="fw-bold">{item.title}</h5>
                  <p className="text-muted small mb-0">{item.text}</p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <section className="py-5">
        <Container>
          <Row className="align-items-center g-4 cta-panel">
            <Col lg={8}>
              <h3 className="fw-bold mb-2">Ready to start planning?</h3>
              <p className="mb-0">
                Create a free account to book tours, choose your seats, and keep every trip in one place.
              </p>
            </Col>
            <Col lg={4} className="text-lg-end">
              <Link to="/register">
                <Button size="lg" variant="light" className="fw-semibold">
                  <i className="bi bi-person-plus me-2" />Create an account
                </Button>
              </Link>
            </Col>
          </Row>
        </Container>
      </section>

      <footer className="footer-section">
        <Container>
          <Row className="gy-3 align-items-center">
            <Col md={6}>
              <div className="d-flex align-items-center gap-2 text-white fw-bold mb-1">
                <span className="brand-mark"><i className="bi bi-geo-alt-fill" /></span>
                Travel Bangladesh
              </div>
              <small>Curated tours across all eight divisions of Bangladesh.</small>
            </Col>
            <Col md={6}>
              <div className="d-flex flex-wrap gap-3 justify-content-md-end">
                <Link to="/packages" className="footer-link">Tour packages</Link>
                <Link to="/meals" className="footer-link">Meal packages</Link>
                <Link to="/my-bookings" className="footer-link">My bookings</Link>
                <Link to="/profile" className="footer-link">My profile</Link>
              </div>
            </Col>
          </Row>
          <hr className="my-3" style={{ borderColor: 'rgba(255,255,255,0.15)' }} />
          <p className="mb-0 small">&copy; {new Date().getFullYear()} Travel Bangladesh. All rights reserved.</p>
        </Container>
      </footer>
    </div>
  )
}
