import { Card, Button, Badge } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import type { TourPackage } from '../types'
import { getTourPackageImage } from '../lib/packageImages'
import { getRegionColors } from '../lib/regionColors'

const money = (value: number) => `${Number(value || 0).toLocaleString()} BDT`

export function PackageCard({ pkg }: { pkg: TourPackage }) {
  const image = pkg.image_url || getTourPackageImage(pkg.title)
  const colors = getRegionColors(pkg.region)
  return (
    <Card className="package-card h-100" style={{ '--region-gradient': colors.gradient } as React.CSSProperties}>
      <div className="package-card-media">
        <img
          src={image}
          alt={pkg.title}
          loading="lazy"
          onError={event => {
            const img = event.currentTarget
            const fallback = getTourPackageImage(pkg.title)
            if (img.src !== new URL(fallback, window.location.origin).href) img.src = fallback
          }}
        />
        <span className="region-badge" style={{ background: colors.gradient, color: '#fff' }}>{pkg.region}</span>
        <span className="package-duration">
          <i className="bi bi-calendar3 me-1" />{pkg.duration_days} days
        </span>
      </div>
      <Card.Body className="d-flex flex-column">
        <Card.Title className="fw-bold package-card-title">{pkg.title}</Card.Title>
        <Card.Text className="text-muted small package-card-route">
          <i className="bi bi-geo-alt me-1" />{pkg.locations.join(' → ')}
        </Card.Text>
        <p className="audience-badge mb-3">
          <i className="bi bi-people me-1" />{pkg.target_audience || 'All travellers'}
        </p>
        <div className="d-flex justify-content-between align-items-center mt-auto">
          <span className="package-card-price">
            {pkg.price_per_person > 0 ? (
              <>
                {money(pkg.price_per_person)}
                <small className="text-muted fw-normal"> /person</small>
              </>
            ) : (
              <Badge bg="secondary">Custom quote</Badge>
            )}
          </span>
          <span className="package-card-stops">{pkg.locations.length} stops</span>
        </div>
      </Card.Body>
      <Card.Footer className="bg-white border-0 pt-0 d-flex gap-2">
        <Link to={`/packages/${pkg.id}`} className="flex-grow-1">
          <Button variant="primary" className="w-100 package-cta">
            View Details
          </Button>
        </Link>
        <Link to={`/booking/${pkg.id}`}>
          <Button variant="success" aria-label={`Book ${pkg.title}`} className="package-cta-alt">
            <i className="bi bi-calendar-check" />
          </Button>
        </Link>
      </Card.Footer>
    </Card>
  )
}
