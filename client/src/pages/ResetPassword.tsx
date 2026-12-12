import { useState, type FormEvent } from 'react'
import { Alert, Button, Card, Container, Form } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { ErrorState } from '../components/Feedback'
import { checkPasswordStrength, getPasswordColor, getPasswordFeedback } from '../lib/passwordStrength'

/** Step 2 of the password reset: verify the emailed code and set a new password. */
export default function ResetPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const strength = password ? checkPasswordStrength(password) : null

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('The new passwords do not match.')
      return
    }
    if (checkPasswordStrength(password) === 'weak') {
      setError('Choose a stronger password before saving.')
      return
    }
    setBusy(true)
    try {
      await api('/auth/reset', {
        method: 'POST',
        body: JSON.stringify({ email, code, new_password: password }),
      })
      navigate('/login', { replace: true })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not reset your password')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Container>
      <Card className="auth-card fade-in">
        <Card.Body>
          <div className="text-center mb-4">
            <i className="bi bi-shield-check auth-card-icon" />
            <h2 className="fw-bold mb-1">Choose a new password</h2>
            <p className="text-muted mb-0">Enter the code we emailed you along with your new password.</p>
          </div>

          <ErrorState message={error} onDismiss={() => setError('')} />

          <Form onSubmit={submit}>
            <Form.Group className="mb-3">
              <Form.Label>Email address</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={event => setEmail(event.target.value)}
                required
                autoComplete="email"
                placeholder="you@example.com"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Six-digit reset code</Form.Label>
              <Form.Control
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                required
                className="text-center otp-input"
                aria-label="Six-digit reset code"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>New password</Form.Label>
              <Form.Control
                type="password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                required
                autoComplete="new-password"
              />
              {strength && (
                <Form.Text className={`text-${getPasswordColor(strength)}`}>
                  {getPasswordFeedback(strength)}
                </Form.Text>
              )}
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Confirm new password</Form.Label>
              <Form.Control
                type="password"
                value={confirmPassword}
                onChange={event => setConfirmPassword(event.target.value)}
                required
                autoComplete="new-password"
              />
            </Form.Group>
            <Button type="submit" className="w-100 mb-3" disabled={busy || code.length !== 6}>
              {busy ? 'Saving…' : 'Reset password'}
            </Button>
          </Form>

          <Alert variant="warning" className="small mb-3">
            <i className="bi bi-exclamation-circle me-1" />
            Reset codes expire quickly. Request a new one from the{' '}
            <Link to="/forgot-password">forgot password</Link> page if yours has expired.
          </Alert>

          <div className="text-center text-muted">
            <small>
              Back to <Link to="/login">sign in</Link>
            </small>
          </div>
        </Card.Body>
      </Card>
    </Container>
  )
}
