import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Container, Card, Button, Row, Col, Spinner, Badge, Alert } from 'react-bootstrap'
import { supabase } from '../lib/supabase'
import type { TourPackage } from '../types'
import { getTourPackageImage } from '../lib/packageImages'

interface PackageWithBookings extends TourPackage {
  bookedSeats: number
}

export default function PackageDetail() {
  const { id } = useParams<{ id: string }>()
  const [pkg, setPkg] = useState<PackageWithBookings | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    Promise.all([
      supabase.from('tour_packages').select('*').eq('id', id).maybeSingle(),
      supabase.from('bookings').select('num_travelers').eq('package_id', id).neq('status', 'cancelled'),
    ]).then(([pkgRes, bookingsRes]) => {
      const pkgData = pkgRes.data as TourPackage | null
      const bookings = (bookingsRes.data as { num_travelers: number }[]) || []
      const bookedSeats = bookings.reduce((sum, b) => sum + b.num_travelers, 0)
      if (pkgData) {
        setPkg({ ...pkgData, bookedSeats })
      }
      setLoading(false)
    })
  }, [id])

  if (loading) return <Container className="py-5 text-center"><Spinner animation="border" /></Container>
  if (!pkg) return <Container className="py-5"><Alert variant="warning">Package not found.</Alert></Container>

  const remainingCapacity = pkg.capacity - pkg.bookedSeats
  const capacityPercent = Math.round((pkg.bookedSeats / pkg.capacity) * 100)

  return (
    <Container className="py-4 fade-in">
      <Link to="/packages" className="btn btn-outline-primary mb-3">
        <i className="bi bi-arrow-left me-1"></i>All Packages
      </Link>

      <Card className="border-0 shadow-sm overflow-hidden mb-4">
        <div style={{ height: '300px', overflow: 'hidden' }}>
          <img
            src={pkg.image_url || getTourPackageImage(pkg.title)}
            alt={pkg.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
        <Card.Body className="p-4">
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
            <div>
              <span className="region-badge mb-2">{pkg.region}</span>
              <h1 className="fw-bold mb-1">{pkg.title}</h1>
              <p className="text-muted">
                <i className="bi bi-geo-alt me-1"></i>{pkg.locations.join(' → ')}
              </p>
            </div>
            <div className="text-end">
              <h3 className="text-primary fw-bold mb-0">{pkg.price_per_person.toLocaleString()} BDT</h3>
              <small className="text-muted">per person</small>
            </div>
          </div>

          {pkg.description && (
            <p className="mb-3">{pkg.description}</p>
          )}

          <Row className="g-3 mb-4">
            <Col md={4}>
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-calendar3 text-primary fs-4"></i>
                <div>
                  <small className="text-muted d-block">Duration</small>
                  <strong>{pkg.duration_days} days</strong>
                </div>
              </div>
            </Col>
            <Col md={4}>
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-people text-primary fs-4"></i>
                <div>
                  <small className="text-muted d-block">Target Audience</small>
                  <strong>{pkg.target_audience}</strong>
                </div>
              </div>
            </Col>
            <Col md={4}>
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-person-badge text-primary fs-4"></i>
                <div>
                  <small className="text-muted d-block">Capacity</small>
                  <strong>{pkg.capacity} seats</strong>
                </div>
              </div>
            </Col>
          </Row>

          <div className="mb-4">
            <h5 className="fw-bold mb-2">Tour Locations</h5>
            <div className="d-flex flex-wrap gap-2">
              {pkg.locations.map((loc, idx) => (
                <Badge key={idx} bg="primary-subtle text-primary" className="p-2">
                  <i className="bi bi-pin-map me-1"></i>{loc}
                </Badge>
              ))}
            </div>
          </div>

          <div className="p-3 bg-light rounded mb-4">
            <h5 className="fw-bold mb-3">Seat Availability</h5>
            <div className="d-flex justify-content-between mb-2">
              <span>Booked: <strong>{pkg.bookedSeats}</strong> / {pkg.capacity}</span>
              <span>
                Remaining:{' '}
                <strong className={remainingCapacity > 0 ? 'text-success' : 'text-danger'}>
                  {remainingCapacity} seats
                </strong>
              </span>
            </div>
            <div className="capacity-bar">
              <div
                className="capacity-bar-fill"
                style={{
                  width: `${capacityPercent}%`,
                  background: capacityPercent >= 80 ? '#dc3545' : capacityPercent >= 60 ? '#ffc107' : '#198754',
                }}
              />
            </div>
          </div>

          <div className="d-flex gap-2">
            <Link to={`/booking/${pkg.id}`}><Button variant="success" size="lg" disabled={remainingCapacity <= 0}>
              {remainingCapacity <= 0 ? 'Fully Booked' : (
                <><i className="bi bi-bookmark-plus me-2"></i>Book This Tour</>
              )}
            </Button></Link>
            <Link to="/meals"><Button variant="outline-primary" size="lg">
              View Meal Packages
            </Button></Link>
          </div>
        </Card.Body>
      </Card>
    </Container>
  )
}
