import { Navbar as BSNavbar, Nav, Container, Button } from 'react-bootstrap'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function Navbar() {
  const { session, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <BSNavbar expand="lg" className="brand-navbar" variant="dark" sticky="top">
      <Container>
        <BSNavbar.Brand as={Link} to="/" className="fw-bold d-flex align-items-center gap-2">
          <i className="bi bi-geo-alt-fill"></i>
          Bangladesh Tours
        </BSNavbar.Brand>
        <BSNavbar.Toggle aria-controls="main-nav" />
        <BSNavbar.Collapse id="main-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/" active={location.pathname === '/'}>Home</Nav.Link>
            <Nav.Link as={Link} to="/packages" active={location.pathname === '/packages'}>Tour Packages</Nav.Link>
            <Nav.Link as={Link} to="/meals" active={location.pathname === '/meals'}>Meal Packages</Nav.Link>

            {session && (
              <Nav.Link as={Link} to="/my-bookings" active={location.pathname === '/my-bookings'}>My Bookings</Nav.Link>
            )}
            {profile?.is_admin && (
              <Nav.Link as={Link} to="/admin" active={location.pathname === '/admin'}>Admin Panel</Nav.Link>
            )}
          </Nav>
          <Nav>
            {session ? (
              <div className="d-flex align-items-center gap-2">
                <span className="navbar-text text-light small">
                  <i className="bi bi-person-circle me-1"></i>
                  {profile?.username}
                </span>
                <Button variant="outline-light" size="sm" onClick={handleSignOut}>Sign Out</Button>
              </div>
            ) : (
              <div className="d-flex gap-2">
                <Link to="/login"><Button variant="outline-light" size="sm">Login</Button></Link>
                <Link to="/register"><Button variant="light" size="sm">Register</Button></Link>
              </div>
            )}
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  )
}
