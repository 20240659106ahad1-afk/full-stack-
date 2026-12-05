import { useEffect, useState, useMemo } from 'react'
import { Container, Row, Col, Card, Button, Form, Spinner, Badge } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { TourPackage } from '../types'
import { getTourPackageImage } from '../lib/packageImages'

export default function Packages() {
  const [packages, setPackages] = useState<TourPackage[]>([])
  const [loading, setLoading] = useState(true)
  const [regionFilter, setRegionFilter] = useState('all')

  useEffect(() => {
    supabase
      .from('tour_packages')
      .select('*')
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        setPackages((data as TourPackage[]) || [])
        setLoading(false)
      })
  }, [])

  const regions = useMemo(() => {
    const set = new Set(packages.map((p) => p.region))
    return ['all', ...Array.from(set)]
  }, [packages])

  const filtered = regionFilter === 'all' ? packages : packages.filter((p) => p.region === regionFilter)

  return (
    <Container className="py-4 fade-in">
      <div className="text-center mb-4">
        <h1 className="section-title">Tour Packages</h1>
        <p className="section-subtitle">Choose from our curated tours across Bangladesh</p>
      </div>

      <div className="d-flex gap-2 mb-4 justify-content-center flex-wrap">
        {regions.map((r) => (
          <Button
            key={r}
            variant={regionFilter === r ? 'primary' : 'outline-primary'}
            size="sm"
            onClick={() => setRegionFilter(r)}
          >
            {r === 'all' ? 'All Regions' : r}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-5"><Spinner animation="border" /></div>
      ) : filtered.length === 0 ? (
        <p className="text-center text-muted py-5">No packages found.</p>
      ) : (
        <Row xs={1} md={2} lg={3} className="g-4">
          {filtered.map((pkg) => (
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
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="fw-bold text-primary">
                      {pkg.price_per_person.toLocaleString()} BDT
                      <small className="text-muted fw-normal"> /person</small>
                    </span>
                    <Badge bg="success-subtle text-success">{pkg.duration_days} days</Badge>
                  </div>
                </Card.Body>
                <Card.Footer className="bg-white border-0 pb-3 d-flex gap-2">
                  <Link to={`/packages/${pkg.id}`}><Button variant="primary" className="flex-grow-1">
                    View Details
                  </Button></Link>
                  <Link to={`/booking/${pkg.id}`}><Button variant="success">
                    <i className="bi bi-bookmark-plus"></i>
                  </Button></Link>
                </Card.Footer>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  )
}
