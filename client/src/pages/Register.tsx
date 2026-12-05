import { useState, type FormEvent } from 'react'
import { Card, Form, Button, Alert, Container, InputGroup, ProgressBar } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { checkPasswordStrength, getPasswordFeedback, getPasswordColor } from '../lib/passwordStrength'

export default function Register() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [fullName, setFullName] = useState('')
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
    const { data } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', value)
      .maybeSingle()
    setUsernameStatus(data ? 'taken' : 'available')
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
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

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          full_name: fullName,
          mobile,
        },
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    if (data.user) {
      navigate('/')
    }
  }

  return (
    <Container>
      <Card className="auth-card fade-in" style={{ maxWidth: 560 }}>
        <Card.Body>
          <h2 className="text-center fw-bold mb-1">Create Account</h2>
          <p className="text-center text-muted mb-4">Join Bangladesh Travel & Tours</p>

          {error && <Alert variant="danger">{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Username</Form.Label>
              <InputGroup>
                <InputGroup.Text><i className="bi bi-person"></i></InputGroup.Text>
                <Form.Control
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value)
                    checkUsername(e.target.value)
                  }}
                  required
                  placeholder="Choose a unique username"
                  minLength={3}
                  maxLength={30}
                />
                {usernameStatus === 'checking' && (
                  <InputGroup.Text><i className="bi bi-arrow-clockwise spin"></i></InputGroup.Text>
                )}
                {usernameStatus === 'available' && (
                  <InputGroup.Text className="text-success"><i className="bi bi-check-circle-fill"></i></InputGroup.Text>
                )}
                {usernameStatus === 'taken' && (
                  <InputGroup.Text className="text-danger"><i className="bi bi-x-circle-fill"></i></InputGroup.Text>
                )}
              </InputGroup>
              {usernameStatus === 'available' && (
                <Form.Text className="text-success">Username is available</Form.Text>
              )}
              {usernameStatus === 'taken' && (
                <Form.Text className="text-danger">This username is already taken</Form.Text>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Full Name</Form.Label>
              <Form.Control
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Mobile Number</Form.Label>
              <Form.Control
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="01XXXXXXXXX"
                pattern="01[0-9]{9}"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email Address</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                autoComplete="email"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="At least 8 characters"
                autoComplete="new-password"
              />
              {strength && (
                <div className="mt-2">
                  <ProgressBar
                    variant={getPasswordColor(strength)}
                    now={strengthPercent}
                    style={{ height: '6px' }}
                  />
                  <Form.Text className={`text-${getPasswordColor(strength)}`}>
                    {getPasswordFeedback(strength)}
                  </Form.Text>
                </div>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Confirm Password</Form.Label>
              <Form.Control
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Re-enter your password"
                autoComplete="new-password"
              />
              {confirmPassword && password !== confirmPassword && (
                <Form.Text className="text-danger">Passwords do not match</Form.Text>
              )}
            </Form.Group>

            <Button type="submit" variant="primary" className="w-100 mb-3" disabled={loading || usernameStatus === 'taken'}>
              {loading ? 'Creating account...' : 'Create Account'}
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
