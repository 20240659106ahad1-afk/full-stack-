import { useState, type FormEvent } from 'react'
import { Card, Form, Button, Alert, Container, InputGroup } from 'react-bootstrap'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn } = useAuth()
  const notice = (location.state as { notice?: string } | null)?.notice
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Send the traveller back to whatever page asked them to sign in.
  const from = (location.state as { from?: string } | null)?.from || '/'

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await signIn(username, password)
      navigate(from, { replace: true })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not sign in')
      setLoading(false)
    }
  }

  return (
    <Container>
      <Card className="auth-card fade-in">
        <Card.Body>
          <div className="text-center mb-4">
            <i className="bi bi-person-circle auth-card-icon" />
            <h2 className="fw-bold mb-1">Welcome back</h2>
            <p className="text-muted mb-0">Sign in to manage your bookings</p>
          </div>

          {notice && <Alert variant="success">{notice}</Alert>}
          {error && <Alert variant="danger"><i className="bi bi-exclamation-circle me-2" />{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Username, email, or mobile</Form.Label>
              <InputGroup>
                <InputGroup.Text><i className="bi bi-person" /></InputGroup.Text>
                <Form.Control
                  type="text"
                  value={username}
                  onChange={event => setUsername(event.target.value)}
                  required
                  placeholder="Username, email, or 01XXXXXXXXX"
                  autoComplete="username"
                  autoFocus
                />
              </InputGroup>
            </Form.Group>

            <Form.Group className="mb-3">
              <div className="d-flex justify-content-between align-items-center">
                <Form.Label className="mb-0">Password</Form.Label>
                <Link to="/forgot-password" className="small">Forgot password?</Link>
              </div>
              <InputGroup className="mt-1">
                <InputGroup.Text><i className="bi bi-lock" /></InputGroup.Text>
                <Form.Control
                  type="password"
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  required
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </InputGroup>
            </Form.Group>

            <Button type="submit" variant="primary" className="w-100 mb-3" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </Button>
          </Form>

          <div className="text-center text-muted">
            <small>Don't have an account? <Link to="/register">Register here</Link></small>
          </div>
        </Card.Body>
      </Card>
    </Container>
  )
}
