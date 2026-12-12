import { useState } from 'react'
import { Alert } from 'react-bootstrap'

export function MovingVehicle({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`moving-vehicle${compact ? ' moving-vehicle-compact' : ''}`} aria-hidden="true">
      <span className="moving-vehicle-tree moving-vehicle-tree-one" />
      <span className="moving-vehicle-tree moving-vehicle-tree-two" />
      <span className="moving-vehicle-road" />
      <span className="moving-vehicle-icon">
        <span className="moving-car-trail"><i /><i /><i /></span>
        <span className="moving-car-body">
          <span className="moving-car-cabin" />
          <span className="moving-car-light" />
        </span>
        <span className="moving-car-wheel moving-car-wheel-left" />
        <span className="moving-car-wheel moving-car-wheel-right" />
      </span>
    </span>
  )
}

/** Shared moving-vehicle loader with a label, used wherever a page waits on data. */
export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <MovingVehicle />
      <span className="loading-state-label">{label}</span>
    </div>
  )
}

/** Shared error banner. Dismissible so users can clear it without reloading. */
export function ErrorState({ message, onDismiss }: { message: string; onDismiss?: () => void }) {
  if (!message) return null
  return (
    <Alert variant="danger" className="d-flex align-items-start gap-2" dismissible={Boolean(onDismiss)} onClose={onDismiss}>
      <i className="bi bi-exclamation-triangle-fill mt-1" />
      <div className="flex-grow-1">{message}</div>
    </Alert>
  )
}

/** Placeholder card used while a grid of results loads. */
export function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton-block skeleton-image" />
      <div className="skeleton-card-body">
        <div className="skeleton-block skeleton-line skeleton-line-short" />
        <div className="skeleton-block skeleton-line" />
        <div className="skeleton-block skeleton-line skeleton-line-medium" />
      </div>
    </div>
  )
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="skeleton-grid">
      {Array.from({ length: count }, (_, index) => <SkeletonCard key={index} />)}
    </div>
  )
}

/**
 * Modal that asks the user to confirm an action.
 * Replaces window.confirm so the wording matches the rest of the app.
 */
export function ConfirmModal({
  show,
  title,
  body,
  confirmLabel = 'Confirm',
  confirmVariant = 'danger',
  busy = false,
  onConfirm,
  onCancel,
}: {
  show: boolean
  title: string
  body: string
  confirmLabel?: string
  confirmVariant?: string
  busy?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  if (!show) return null
  return (
    <>
      <div className="modal-backdrop show" />
      <div className="modal d-block" role="dialog" aria-modal="true" onClick={onCancel}>
        <div className="modal-dialog modal-dialog-centered" onClick={event => event.stopPropagation()}>
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{title}</h5>
              <button type="button" className="btn-close" aria-label="Close" onClick={onCancel} />
            </div>
            <div className="modal-body">{body}</div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={busy}>
                Keep it
              </button>
              <button type="button" className={`btn btn-${confirmVariant}`} onClick={onConfirm} disabled={busy}>
                {busy ? 'Working…' : confirmLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

/** Inline toast used to report the outcome of an action without a page reload. */
export function Toast({ message, variant = 'success', onClose }: { message: string; variant?: string; onClose: () => void }) {
  const [visible, setVisible] = useState(Boolean(message))
  if (!visible || !message) return null
  return (
    <div className="app-toast" role="status" aria-live="polite">
      <div className={`alert alert-${variant} d-flex align-items-center gap-2 shadow mb-0`}>
        <i className={variant === 'success' ? 'bi bi-check-circle-fill' : 'bi bi-info-circle-fill'} />
        <div className="flex-grow-1">{message}</div>
        <button type="button" className="btn-close" aria-label="Close" onClick={() => { setVisible(false); onClose() }} />
      </div>
    </div>
  )
}
