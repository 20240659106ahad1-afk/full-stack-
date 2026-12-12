import { Container, Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <Container className="py-5 fade-in">
      <div className="not-found text-center">
        <div className="not-found-code">404</div>
        <h1 className="section-title">This route is off the map</h1>
        <p className="text-muted mb-4">
          The page you were looking for does not exist, or it may have moved.
        </p>
        <div className="d-flex gap-2 justify-content-center flex-wrap">
          <Link to="/">
            <Button size="lg"><i className="bi bi-house me-2" />Back to home</Button>
          </Link>
          <Link to="/packages">
            <Button size="lg" variant="outline-primary"><i className="bi bi-compass me-2" />Browse packages</Button>
          </Link>
        </div>
      </div>
    </Container>
  )
}
