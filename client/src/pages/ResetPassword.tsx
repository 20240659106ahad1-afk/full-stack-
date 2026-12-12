import { useState, type FormEvent } from 'react'
import { Alert, Button, Card, Container, Form } from 'react-bootstrap'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { ErrorState } from '../components/Feedback'
import { checkPasswordStrength, getPasswordColor, getPasswordFeedback } from '../lib/passwordStrength'

/** Final password-reset step, opened only after the emailed code is verified. */
export default function ResetPassword() {
  const navigate = useNavigate()
  const location = useLocation()
  const resetDetails = location.state as { email?: string; code?: string } | null
  const email = resetDetails?.email || ''
  const code = resetDetails?.code || ''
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
      navigate('/login', {
        replace: true,
        state: { notice: 'Your password has been reset. Sign in with your new password.' },
      })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not reset your password')
    } finally {
      setBusy(false)
    }
  }

  if (!email || !code) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          Verify your reset code first. <Link to="/verify-reset-code">Go to code verification</Link>.
        </Alert>
      </Container>
    )
  }

  return (
    <Container>
      <Card className="auth-card fade-in">
        <Card.Body>
          <div className="text-center mb-4">
            <i className="bi bi-shield-check auth-card-icon" />
            <h2 className="fw-bold mb-1">Choose a new password</h2>
            <p className="text-muted mb-0">Set a new password for {email}.</p>
          </div>

          <ErrorState message={error} onDismiss={() => setError('')} />

          <Form onSubmit={submit}>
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
            <Button type="submit" className="w-100 mb-3" disabled={busy}>
              {busy ? 'Saving…' : 'Reset password'}
            </Button>
          </Form>

          <div className="d-flex flex-column align-items-center gap-2 text-muted">
            <small>
              Code expired? <Link to="/verify-reset-code" state={{ email }}>Verify or resend it</Link>
            </small>
            <small>
              Back to <Link to="/login">sign in</Link>
            </small>
          </div>
        </Card.Body>
      </Card>
    </Container>
  )
}
