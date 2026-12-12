import { useState, type FormEvent } from 'react'
import { Alert, Button, Card, Container, Form } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { ErrorState } from '../components/Feedback'

/**
 * Step 1 of the password reset: ask the server to email a reset code.
 * The server always replies "ok" so the form cannot be used to discover
 * which email addresses have accounts.
 */
export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api('/auth/forgot', { method: 'POST', body: JSON.stringify({ email }) })
      setSent(true)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not send the reset code')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Container>
      <Card className="auth-card fade-in">
        <Card.Body>
          <div className="text-center mb-4">
            <i className="bi bi-key auth-card-icon" />
            <h2 className="fw-bold mb-1">Reset your password</h2>
            <p className="text-muted mb-0">We will email you a six-digit reset code.</p>
          </div>

          {sent ? (
            <Alert variant="success">
              <i className="bi bi-envelope-check me-2" />
              If an account exists for <strong>{email}</strong>, a reset code is on its way.
              The code expires in five minutes. If you do not receive it, you can resend it on the next page.
              <div className="mt-3">
                <Link to="/verify-reset-code" state={{ email }} className="btn btn-primary w-100">
                  Continue to code verification
                </Link>
              </div>
            </Alert>
          ) : (
            <>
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
                <Button type="submit" className="w-100 mb-3" disabled={busy}>
                  {busy ? 'Sending code…' : 'Send reset code'}
                </Button>
              </Form>
            </>
          )}

          <div className="text-center text-muted">
            <small>
              Remembered it? <Link to="/login">Back to sign in</Link>
            </small>
          </div>
        </Card.Body>
      </Card>
    </Container>
  )
}
