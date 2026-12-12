import { useParams, Link } from 'react-router-dom'
import { Container, Card, Button, Row, Col, Alert } from 'react-bootstrap'
import { useApi } from '../lib/api'
import type { TourPackage } from '../types'
import { getTourPackageImage } from '../lib/packageImages'
import { ErrorState, LoadingState } from '../components/Feedback'
import { getRegionColors } from '../lib/regionColors'

const money = (value: number) => `${Number(value || 0).toLocaleString()} ৳`

export default function PackageDetail() {
  const { id } = useParams<{ id: string }>()
  const { data: pkg, loading, error } = useApi<TourPackage>(id ? `/catalog/packages/${id}` : null)

  if (loading) return <Container className="py-5"><LoadingState label="Loading package…" /></Container>
  if (error) {
    return (
      <Container className="py-5">
        <ErrorState message={error} />
        <Link to="/packages" className="btn btn-primary mt-2">
          <i className="bi bi-arrow-left me-1" />Back to packages
        </Link>
      </Container>
    )
  }
  if (!pkg) {
    return (
      <Container className="py-5 text-center">
        <Alert variant="warning">
          Package not found. <Link to="/packages">Browse all packages</Link>
        </Alert>
      </Container>
    )
  }

  const regionColors = getRegionColors(pkg.region)

  return (
    <Container className="py-4 fade-in">
      <Link to="/packages" className="btn btn-outline-primary mb-3">
        <i className="bi bi-arrow-left me-1" />All Packages
      </Link>

      <Card className="border-0 shadow-sm overflow-hidden mb-4 detail-hero">
        <div className="detail-hero-media">
          <img src={pkg.image_url || getTourPackageImage(pkg.title)} alt={pkg.title} />
          <div className="detail-hero-overlay">
            <span className="region-badge">{pkg.region}</span>
            <h1 className="hero-title mb-2">{pkg.title}</h1>
            <p className="mb-0 hero-subtitle"><i className="bi bi-geo-alt me-1" />{pkg.locations.join(' → ')}</p>
          </div>
        </div>

        <Card.Body className="p-4">
          <Row className="g-4">
            <Col lg={8}>
              <Row className="g-3 mb-4">
                <Col xs={6} md={3}>
                  <div className="detail-stat" style={{ '--stat-gradient': regionColors.gradient, '--stat-soft': regionColors.soft } as React.CSSProperties}>
                    <i className="bi bi-calendar3" />
                    <div>
                      <small>Duration</small>
                      <strong>{pkg.duration_days} days</strong>
                    </div>
                  </div>
                </Col>
                <Col xs={6} md={3}>
                  <div className="detail-stat" style={{ '--stat-gradient': regionColors.gradient, '--stat-soft': regionColors.soft } as React.CSSProperties}>
                    <i className="bi bi-people" />
                    <div>
                      <small>Best for</small>
                      <strong>{pkg.target_audience || 'All travellers'}</strong>
                    </div>
                  </div>
                </Col>
                <Col xs={6} md={3}>
                  <div className="detail-stat" style={{ '--stat-gradient': regionColors.gradient, '--stat-soft': regionColors.soft } as React.CSSProperties}>
                    <i className="bi bi-geo" />
                    <div>
                      <small>Stops</small>
                      <strong>{pkg.locations.length} locations</strong>
                    </div>
                  </div>
                </Col>
                <Col xs={6} md={3}>
                  <div className="detail-stat" style={{ '--stat-gradient': regionColors.gradient, '--stat-soft': regionColors.soft } as React.CSSProperties}>
                    <i className="bi bi-tag" />
                    <div>
                      <small>From</small>
                      <strong>{pkg.price_per_person > 0 ? money(pkg.price_per_person) : 'Custom'}</strong>
                    </div>
                  </div>
                </Col>
              </Row>

              <h5 className="fw-bold mb-3">
                <i className="bi bi-signpost-split me-2 text-primary" />Tour stops
              </h5>
              <div className="stop-timeline mb-4">
                {pkg.locations.map((stop, index) => (
                  <div key={`${stop}-${index}`} className="stop-item">
                    <div className="stop-marker">
                      <span>{index + 1}</span>
                    </div>
                    <div className="stop-body">
                      <strong>{stop}</strong>
                      {index < pkg.locations.length - 1 && <small className="text-muted">Next stop on the route</small>}
                    </div>
                  </div>
                ))}
              </div>

              <Alert variant="info" className="mb-0">
                <i className="bi bi-info-circle me-2" />
                Transport, hotel, and meal prices are worked out on the server for your exact dates, group size,
                and seat choice — so the quote you see is the price you pay.
              </Alert>
            </Col>

            <Col lg={4}>
              <div
                className="booking-summary-card"
                style={{
                  '--summary-gradient': regionColors.gradient,
                  '--summary-soft': regionColors.soft,
                } as React.CSSProperties}
              >
                <h5 className="fw-bold mb-1">Book this tour</h5>
                <p className="text-muted small mb-3">{pkg.title}</p>
                <div className="summary-total mb-3">
                  <span>Starting from</span>
                  <strong>{pkg.price_per_person > 0 ? money(pkg.price_per_person) : 'Custom quote'}</strong>
                </div>
                {pkg.price_per_person > 0 && (
                  <p className="small text-muted mb-3">per person, before transport, hotel and meals</p>
                )}
                <Link to={`/booking/${pkg.id}`}>
                  <Button className="w-100 mb-2" size="lg">
                    <i className="bi bi-bookmark-plus me-2" />Book This Tour
                  </Button>
                </Link>
                <Link to="/meals">
                  <Button variant="outline-primary" className="w-100" size="lg">
                    <i className="bi bi-egg-fried me-2" />View Meal Packages
                  </Button>
                </Link>
                <hr />
                <p className="small text-muted mb-0">
                  <i className="bi bi-shield-check me-1" />
                  Secure payment · Free cancellation up to 7 days before travel
                </p>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </Container>
  )
}
