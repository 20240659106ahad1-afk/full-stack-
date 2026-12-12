import { useState, type FormEvent } from 'react'
import { Card, Form, Button, Alert, Container, InputGroup, ProgressBar, Row, Col } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import type { Profile } from '../types'
import { checkPasswordStrength, getPasswordFeedback, getPasswordColor } from '../lib/passwordStrength'

export default function Register() {
  const navigate = useNavigate()
  const { setAuthenticatedUser } = useAuth()
  const [username, setUsername] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('')
  const [mobile, setMobile] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle')
  const [loading, setLoading] = useState(false)

  const strength = password ? checkPasswordStrength(password) : null
  const strengthPercent = strength === 'weak' ? 33 : strength === 'medium' ? 66 : strength === 'strong' ? 100 : 0

  const checkUsername = async (value: string) => {
    if (value.length < 3) {
      setUsernameStatus('idle')
      return
    }
    setUsernameStatus('checking')
    try {
      const status = await api<{ valid: boolean; available: boolean }>(`/auth/username-available?u=${encodeURIComponent(value)}`)
      setUsernameStatus(status.valid && status.available ? 'available' : 'taken')
    } catch {
      setUsernameStatus('idle')
      setError('Could not check username availability. Try again.')
    }
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (checkPasswordStrength(password) === 'weak') {
      setError('Your password is too weak. Please use a stronger password.')
      return
    }

    if (usernameStatus === 'taken') {
      setError('This username is already taken. Please choose another.')
      return
    }

    setLoading(true)

    try {
      const user = await api<Profile>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ username, age: Number(age), gender, email, mobile, password }),
      })
      setAuthenticatedUser(user)
      navigate('/')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not create your account')
      setLoading(false)
    }
  }

  return (
    <Container>
      <Card className="auth-card fade-in" style={{ maxWidth: 560 }}>
        <Card.Body>
          <div className="text-center mb-4">
            <i className="bi bi-person-plus auth-card-icon" />
            <h2 className="fw-bold mb-1">Create your account</h2>
            <p className="text-muted mb-0">Join Travel Bangladesh to start booking tours</p>
          </div>

          {error && <Alert variant="danger"><i className="bi bi-exclamation-circle me-2" />{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Username</Form.Label>
              <InputGroup>
                <InputGroup.Text><i className="bi bi-person" /></InputGroup.Text>
                <Form.Control
                  type="text"
                  value={username}
                  onChange={event => {
                    setUsername(event.target.value)
                    checkUsername(event.target.value)
                  }}
                  required
                  placeholder="Choose a unique username"
                  minLength={3}
                  maxLength={20}
                  autoComplete="username"
                />
                {usernameStatus === 'checking' && (
                  <InputGroup.Text><i className="bi bi-arrow-clockwise spin" /></InputGroup.Text>
                )}
                {usernameStatus === 'available' && (
                  <InputGroup.Text className="text-success"><i className="bi bi-check-circle-fill" /></InputGroup.Text>
                )}
                {usernameStatus === 'taken' && (
                  <InputGroup.Text className="text-danger"><i className="bi bi-x-circle-fill" /></InputGroup.Text>
                )}
              </InputGroup>
              {usernameStatus === 'available' && (
                <Form.Text className="text-success"><i className="bi bi-check-circle me-1" />Username is available</Form.Text>
              )}
              {usernameStatus === 'taken' && (
                <Form.Text className="text-danger"><i className="bi bi-x-circle me-1" />This username is already taken</Form.Text>
              )}
            </Form.Group>

            <Row className="g-3">
              <Col sm={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Age</Form.Label>
                  <Form.Control
                    type="number"
                    min={1}
                    max={120}
                    value={age}
                    onChange={event => setAge(event.target.value)}
                    required
                  />
                </Form.Group>
              </Col>
              <Col sm={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Gender</Form.Label>
                  <Form.Select value={gender} onChange={event => setGender(event.target.value)} required>
                    <option value="">Choose gender</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Mobile number</Form.Label>
              <InputGroup>
                <InputGroup.Text><i className="bi bi-phone" /></InputGroup.Text>
                <Form.Control
                  type="tel"
                  value={mobile}
                  onChange={event => setMobile(event.target.value)}
                  placeholder="01XXXXXXXXX"
                  pattern="01[0-9]{9}"
                  required
                  autoComplete="tel"
                />
              </InputGroup>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email address</Form.Label>
              <InputGroup>
                <InputGroup.Text><i className="bi bi-envelope" /></InputGroup.Text>
                <Form.Control
                  type="email"
                  value={email}
                  onChange={event => setEmail(event.target.value)}
                  required
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </InputGroup>
              <Form.Text className="text-muted">Payment verification codes are sent here.</Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <InputGroup>
                <InputGroup.Text><i className="bi bi-lock" /></InputGroup.Text>
                <Form.Control
                  type="password"
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  required
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                />
              </InputGroup>
              {strength && (
                <div className="mt-2">
                  <ProgressBar variant={getPasswordColor(strength)} now={strengthPercent} style={{ height: '6px' }} />
                  <Form.Text className={`text-${getPasswordColor(strength)}`}>{getPasswordFeedback(strength)}</Form.Text>
                </div>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Confirm password</Form.Label>
              <InputGroup>
                <InputGroup.Text><i className="bi bi-lock-fill" /></InputGroup.Text>
                <Form.Control
                  type="password"
                  value={confirmPassword}
                  onChange={event => setConfirmPassword(event.target.value)}
                  required
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                />
              </InputGroup>
              {confirmPassword && password !== confirmPassword && (
                <Form.Text className="text-danger">Passwords do not match</Form.Text>
              )}
            </Form.Group>

            <Button type="submit" variant="primary" className="w-100 mb-3" disabled={loading || usernameStatus === 'taken'}>
              {loading ? 'Creating account…' : 'Create Account'}
            </Button>
          </Form>

          <div className="text-center text-muted">
            <small>Already have an account? <Link to="/login">Sign in here</Link></small>
          </div>
        </Card.Body>
      </Card>
    </Container>
  )
}
