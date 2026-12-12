import { useState } from 'react'
import { Navbar as BSNavbar, Nav, Container, Button, Dropdown } from 'react-bootstrap'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function Navbar() {
  const { session, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [expanded, setExpanded] = useState(false)
  const divisions = [
    'Bangladesh',
    'Dhaka',
    'Chattogram',
    'Sylhet',
    'Rajshahi',
    'Khulna',
    'Barishal',
    'Rangpur',
    'Mymensingh',
  ]
  const [selectedLocation, setSelectedLocation] = useState(() =>
    localStorage.getItem('travel-location') || 'Bangladesh'
  )

  const selectLocation = (division: string) => {
    setSelectedLocation(division)
    localStorage.setItem('travel-location', division)
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  // Close the collapsed mobile menu after any navigation.
  const closeMenu = () => setExpanded(false)

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)

  return (
    <BSNavbar expand="lg" className="brand-navbar" variant="dark" sticky="top" expanded={expanded} onToggle={setExpanded}>
      <Container>
        <BSNavbar.Brand as={Link} to="/" className="fw-bold d-flex align-items-center gap-2" onClick={closeMenu}>
          <span className="brand-mark">
            <svg className="brand-car" viewBox="0 0 32 24" aria-hidden="true">
              <path d="M5 14.5 7.3 8.8A3 3 0 0 1 10.1 7h10.2a3 3 0 0 1 2.8 1.8l2.3 5.7H27a1 1 0 0 1 1 1v3h-3a3 3 0 0 1-6 0h-6a3 3 0 0 1-6 0H4v-3a1 1 0 0 1 1-1Z" fill="currentColor" />
              <path d="m9 9-1.6 4h7V9Zm7.4 0v4h7.2l-1.6-4a2 2 0 0 0-1.8-1.2h-3.8Z" fill="#6d28d9" />
              <circle className="brand-car-wheel" cx="9" cy="19" r="2.2" />
              <circle className="brand-car-wheel" cx="22" cy="19" r="2.2" />
            </svg>
          </span>
          <span className="brand-text">
            Travel <span className="brand-accent">Bangladesh</span>
          </span>
        </BSNavbar.Brand>
        <BSNavbar.Toggle aria-controls="main-nav" aria-label="Toggle navigation" />
        <BSNavbar.Collapse id="main-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/" active={isActive('/')} onClick={closeMenu}>Home</Nav.Link>
            <Nav.Link as={Link} to="/packages" active={isActive('/packages')} onClick={closeMenu}>Tour Packages</Nav.Link>
            <Nav.Link as={Link} to="/meals" active={isActive('/meals')} onClick={closeMenu}>Meal Packages</Nav.Link>
            {session && (
              <Nav.Link as={Link} to="/my-bookings" active={isActive('/my-bookings')} onClick={closeMenu}>My Bookings</Nav.Link>
            )}
            {profile && ['admin', 'moderator'].includes(profile.role) && (
              <Nav.Link as={Link} to="/admin" active={isActive('/admin')} onClick={closeMenu}>Admin</Nav.Link>
            )}
          </Nav>
          <Nav>
            <Dropdown align="end" className="navbar-location">
              <Dropdown.Toggle size="sm" id="location-menu" className="navbar-location-toggle">
                <i className="bi bi-geo-alt-fill" />
                <span>{selectedLocation}</span>
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Header>Select location</Dropdown.Header>
                {divisions.map(division => (
                  <Dropdown.Item
                    key={division}
                    active={selectedLocation === division}
                    onClick={() => selectLocation(division)}
                  >
                    {division === 'Bangladesh' ? 'All Bangladesh' : division}
                  </Dropdown.Item>
                ))}
              </Dropdown.Menu>
            </Dropdown>
            {session ? (
              <Dropdown align="end" onToggle={nextShow => { if (!nextShow) closeMenu() }}>
                <Dropdown.Toggle variant="outline-light" size="sm" id="user-menu" className="d-flex align-items-center gap-2">
                  <i className="bi bi-person-circle" />
                  <span className="d-none d-sm-inline">{profile?.username}</span>
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Header>
                    Signed in as <strong>{profile?.username}</strong>
                    <span className="d-block text-capitalize small opacity-75">{profile?.role}</span>
                  </Dropdown.Header>
                  <Dropdown.Divider />
                  <Dropdown.Item as={Link} to="/profile" onClick={closeMenu}>
                    <i className="bi bi-person-gear me-2" />My profile
                  </Dropdown.Item>
                  <Dropdown.Item as={Link} to="/my-bookings" onClick={closeMenu}>
                    <i className="bi bi-suitcase-lg me-2" />My bookings
                  </Dropdown.Item>
                  {profile && ['admin', 'moderator'].includes(profile.role) && (
                    <Dropdown.Item as={Link} to="/admin" onClick={closeMenu}>
                      <i className="bi bi-shield-lock me-2" />Admin panel
                    </Dropdown.Item>
                  )}
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={handleSignOut}>
                    <i className="bi bi-box-arrow-right me-2" />Sign out
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <div className="d-flex gap-2">
                <Link to="/login" onClick={closeMenu}>
                  <Button variant="outline-light" size="sm">Login</Button>
                </Link>
                <Link to="/register" onClick={closeMenu}>
                  <Button variant="light" size="sm">Register</Button>
                </Link>
              </div>
            )}
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  )
}
