import { useState, type FormEvent } from 'react'
import { Alert, Button, Card, Container, Form } from 'react-bootstrap'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { ErrorState } from '../components/Feedback'

export default function VerifyResetCode() {
  const location = useLocation()
  const navigate = useNavigate()
  const routeEmail = (location.state as { email?: string } | null)?.email || ''
  const [email, setEmail] = useState(routeEmail)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [resending, setResending] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const verifyCode = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await api('/auth/reset/verify', {
        method: 'POST',
        body: JSON.stringify({ email, code }),
      })
      navigate('/reset-password', { replace: true, state: { email, code } })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not verify the reset code')
    } finally {
      setBusy(false)
    }
  }

  const resendCode = async () => {
    setResending(true)
    setError('')
    setNotice('')
    try {
      await api('/auth/forgot', {
        method: 'POST',
        body: JSON.stringify({ email }),
      })
      setCode('')
      setNotice(`If an account exists for ${email}, a new reset code is on its way.`)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not resend the reset code')
    } finally {
      setResending(false)
    }
  }

  return (
    <Container>
      <Card className="auth-card fade-in">
        <Card.Body>
          <div className="text-center mb-4">
            <i className="bi bi-envelope-check auth-card-icon" />
            <h2 className="fw-bold mb-1">Verify your reset code</h2>
            <p className="text-muted mb-0">Enter the six-digit code sent to your email.</p>
          </div>

          <ErrorState message={error} onDismiss={() => setError('')} />
          {notice && <Alert variant="success">{notice}</Alert>}

          <Form onSubmit={verifyCode}>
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
            <Button type="submit" className="w-100" disabled={busy || resending || code.length !== 6}>
              {busy ? 'Verifying…' : 'Verify code'}
            </Button>
          </Form>

          <div className="text-center my-3">
            <Button
              type="button"
              variant="link"
              className="p-0"
              onClick={resendCode}
              disabled={resending || busy || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())}
            >
              {resending ? 'Sending reset code…' : 'Didn’t receive the code? Resend'}
            </Button>
            <div className="small text-muted">Codes expire after five minutes. Resend is limited to once per minute.</div>
          </div>

          <div className="text-center text-muted">
            <small>Back to <Link to="/login">sign in</Link></small>
          </div>
        </Card.Body>
      </Card>
    </Container>
  )
}
