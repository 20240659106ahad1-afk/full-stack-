import { useMemo, useState, type FormEvent } from 'react'
import { Container, Card, Row, Col, Table, Spinner, Badge, Alert, Button, Tab, Nav, Form, Modal } from 'react-bootstrap'
import { api, useApi } from '../lib/api'
import type { AdminBooking, AdminUser, Catalog, Feedback, MealItem } from '../types'
import { ConfirmModal, ErrorState, LoadingState, Toast } from '../components/Feedback'

const money = (value: number | undefined) => Number(value || 0).toLocaleString()

type CatalogTable = 'transports' | 'hotel_rooms' | 'meal_items' | 'snack_items'

const CATALOG_LABELS: Record<CatalogTable, string> = {
  transports: 'Transports',
  hotel_rooms: 'Hotel rooms',
  meal_items: 'Meal items',
  snack_items: 'Snacks',
}

export default function AdminPanel() {
  const [tab, setTab] = useState('bookings')

  return (
    <Container className="py-4 fade-in">
      <h1 className="section-title">Admin Panel</h1>
      <p className="section-subtitle">Bookings, customers, feedback, and the travel catalog.</p>

      <Tab.Container activeKey={tab} onSelect={key => setTab(key || 'bookings')}>
        <Nav variant="pills" className="mb-4 flex-wrap gap-1">
          <Nav.Item><Nav.Link eventKey="bookings"><i className="bi bi-receipt me-2" />Bookings</Nav.Link></Nav.Item>
          <Nav.Item><Nav.Link eventKey="users"><i className="bi bi-people me-2" />Users</Nav.Link></Nav.Item>
          <Nav.Item><Nav.Link eventKey="catalog"><i className="bi bi-truck me-2" />Catalog</Nav.Link></Nav.Item>
          <Nav.Item><Nav.Link eventKey="feedback"><i className="bi bi-chat-quote me-2" />Feedback</Nav.Link></Nav.Item>
        </Nav>
        <Tab.Content>
          <Tab.Pane eventKey="bookings"><BookingsTab /></Tab.Pane>
          <Tab.Pane eventKey="users"><UsersTab /></Tab.Pane>
          <Tab.Pane eventKey="catalog"><CatalogTabPanel /></Tab.Pane>
          <Tab.Pane eventKey="feedback"><FeedbackTab /></Tab.Pane>
        </Tab.Content>
      </Tab.Container>
    </Container>
  )
}

function BookingsTab() {
  const { data: bookings, loading, error } = useApi<AdminBooking[]>('/admin/bookings')
  if (loading) return <LoadingState label="Loading bookings…" />
  const rows = bookings || []
  const confirmed = rows.filter(item => item.status === 'confirmed')
  const revenue = confirmed.reduce((sum, item) => sum + Number(item.advance || 0), 0)
  const travellers = rows.reduce((sum, item) => sum + Number(item.transport_persons || 0), 0)

  return (
    <>
      <ErrorState message={error} />
      <Row className="g-3 mb-4">
        <Col sm={6} md={3}>
          <Card className="stat-card p-3" style={{ '--stat-gradient': 'linear-gradient(135deg, #6d28d9 0%, #a21caf 100%)' } as React.CSSProperties}>
            <div className="stat-value">{rows.length}</div><div className="stat-label">Total bookings</div>
          </Card>
        </Col>
        <Col sm={6} md={3}>
          <Card className="stat-card p-3" style={{ '--stat-gradient': 'linear-gradient(135deg, #047857 0%, #15803d 100%)' } as React.CSSProperties}>
            <div className="stat-value">{confirmed.length}</div><div className="stat-label">Confirmed</div>
          </Card>
        </Col>
        <Col sm={6} md={3}>
          <Card className="stat-card p-3" style={{ '--stat-gradient': 'linear-gradient(135deg, #0e7490 0%, #1d4ed8 100%)' } as React.CSSProperties}>
            <div className="stat-value">{travellers}</div><div className="stat-label">Travellers</div>
          </Card>
        </Col>
        <Col sm={6} md={3}>
          <Card className="stat-card p-3" style={{ '--stat-gradient': 'linear-gradient(135deg, #c2410c 0%, #b45309 100%)' } as React.CSSProperties}>
            <div className="stat-value">{money(revenue)}</div><div className="stat-label">Advance revenue (৳)</div>
          </Card>
        </Col>
      </Row>
      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-white"><strong>Booking records</strong></Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0 align-middle admin-table">
              <thead><tr><th>Customer</th><th>Package</th><th>Date</th><th>Travellers / seats</th><th>Total</th><th>Paid / due</th><th>Status</th></tr></thead>
              <tbody>
                {rows.map(booking => (
                  <tr key={booking.id}>
                    <td>{booking.username}<small className="d-block text-muted">{booking.email} · {booking.mobile}</small></td>
                    <td>{booking.package || booking.division}<small className="d-block text-muted">{booking.customer_code}</small></td>
                    <td>{booking.travel_date}<small className="d-block text-muted">{booking.departure_time}</small></td>
                    <td>{booking.transport_persons}<small className="d-block text-muted">{booking.seat_numbers?.join(', ')}</small></td>
                    <td>{money(booking.final_total)} ৳<small className="d-block text-muted">discount {money(booking.discount)}</small></td>
                    <td>{money(booking.advance)} / {money(booking.remaining)} ৳</td>
                    <td>
                      <Badge bg={booking.status === 'confirmed' ? 'success' : booking.status === 'cancelled' ? 'secondary' : 'warning'}>{booking.status}</Badge>
                      {booking.transaction_id && <small className="d-block">{booking.transaction_id}</small>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          {!rows.length && <p className="text-center text-muted py-5">No bookings found.</p>}
        </Card.Body>
      </Card>
    </>
  )
}

function UsersTab() {
  const { data: users, loading, error, refetch } = useApi<AdminUser[]>('/admin/users')
  const [busy, setBusy] = useState<number | null>(null)
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')

  const changeRole = async (user: AdminUser, role: string) => {
    setBusy(user.id)
    setActionError('')
    try {
      await api(`/admin/users/${user.id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) })
      setNotice(`${user.username} is now a ${role}.`)
      await refetch()
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : 'Could not change that role')
    } finally {
      setBusy(null)
    }
  }

  if (loading) return <LoadingState label="Loading users…" />

  return (
    <>
      <Toast message={notice} onClose={() => setNotice('')} />
      <ErrorState message={error || actionError} onDismiss={() => setActionError('')} />
      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-white"><strong>Registered users</strong></Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0 align-middle">
              <thead><tr><th>User</th><th>Contact</th><th>Role</th><th style={{ width: 180 }}>Change role</th></tr></thead>
              <tbody>
                {(users || []).map(user => (
                  <tr key={user.id}>
                    <td className="fw-semibold">{user.username}</td>
                    <td>{user.email || '—'}<small className="d-block text-muted">{user.mobile}</small></td>
                    <td><Badge bg={user.role === 'admin' ? 'primary' : user.role === 'moderator' ? 'info' : 'secondary'}>{user.role}</Badge></td>
                    <td>
                      <Form.Select
                        size="sm"
                        value={user.role}
                        disabled={busy === user.id}
                        aria-label={`Role for ${user.username}`}
                        onChange={event => changeRole(user, event.target.value)}
                      >
                        <option value="customer">customer</option>
                        <option value="moderator">moderator</option>
                        <option value="admin">admin</option>
                      </Form.Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          {!users?.length && <p className="text-center text-muted py-5">No users found.</p>}
        </Card.Body>
      </Card>
    </>
  )
}

function FeedbackTab() {
  const { data: feedback, loading, error } = useApi<Feedback[]>('/admin/feedback')
  if (loading) return <LoadingState label="Loading feedback…" />
  const rows = feedback || []
  const average = rows.length
    ? (rows.reduce((sum, item) => sum + Number(item.rating || 0), 0) / rows.length).toFixed(1)
    : '—'

  return (
    <>
      <ErrorState message={error} />
      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-white d-flex justify-content-between align-items-center">
          <strong>Customer feedback</strong>
          <Badge bg="primary">Average rating: {average}</Badge>
        </Card.Header>
        <Card.Body className="p-0">
          {!rows.length ? (
            <p className="text-center text-muted py-5">No feedback yet.</p>
          ) : rows.map(item => (
            <div key={item.id} className="feedback-item">
              <div className="d-flex justify-content-between align-items-center gap-2">
                <strong>{item.username}</strong>
                <span className="star-rating" aria-label={`${item.rating} out of 5`}>
                  {Array.from({ length: 5 }, (_, index) => (
                    <i key={index} className={index < item.rating ? 'bi bi-star-fill' : 'bi bi-star'} />
                  ))}
                </span>
              </div>
              {item.comment && <p className="mb-1 mt-2">{item.comment}</p>}
              <small className="text-muted">
                {item.customer_code ? `Booking ${item.customer_code} · ` : ''}{new Date(item.created_at).toLocaleString()}
              </small>
            </div>
          ))}
        </Card.Body>
      </Card>
    </>
  )
}

interface CatalogRow {
  id: number
  name?: string
  type?: string
  route?: string
  capacity?: number
  cost_per_person?: number
  room_type?: string
  price_per_night?: number
  bed_count?: number
  meal_type?: string
  price?: number
  image_url?: string
}

function CatalogTabPanel() {
  const { data: catalog, loading, error, refetch } = useApi<Catalog>('/catalog')
  const [table, setTable] = useState<CatalogTable>('transports')
  const [editing, setEditing] = useState<CatalogRow | null>(null)
  const [creating, setCreating] = useState(false)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [deleting, setDeleting] = useState<CatalogRow | null>(null)

  const rows = useMemo(() => {
    if (!catalog) return [] as CatalogRow[]
    const source = table === 'transports' ? catalog.transports
      : table === 'hotel_rooms' ? catalog.rooms
        : table === 'meal_items' ? catalog.meals
          : catalog.snacks
    return source as CatalogRow[]
  }, [catalog, table])

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editing) return
    setBusy(true)
    setActionError('')
    const form = new FormData(event.currentTarget)
    const body: Record<string, unknown> = {}
    form.forEach((value, key) => {
      const numeric = ['capacity', 'bed_count', 'cost_per_person', 'price_per_night', 'price'].includes(key)
      body[key] = numeric ? Number(value) : value
    })
    try {
      await api(`/admin/catalog/${table}${editing.id ? `/${editing.id}` : ''}`, {
        method: editing.id ? 'PUT' : 'POST',
        body: JSON.stringify(body),
      })
      setNotice(editing.id ? 'Catalog entry updated.' : 'Catalog entry added.')
      setEditing(null)
      setCreating(false)
      await refetch()
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : 'Could not save this entry')
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    if (!deleting) return
    setBusy(true)
    setActionError('')
    try {
      await api(`/admin/catalog/${table}/${deleting.id}`, { method: 'DELETE' })
      setNotice('Catalog entry deleted.')
      setDeleting(null)
      await refetch()
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : 'Could not delete this entry')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <LoadingState label="Loading catalog…" />

  const blankRow: CatalogRow = table === 'transports'
    ? { id: 0, name: '', type: 'non-ac', route: '', capacity: 30, cost_per_person: 100 }
    : table === 'hotel_rooms'
      ? { id: 0, room_type: '', price_per_night: 1000, capacity: 2, bed_count: 2 }
      : table === 'meal_items'
        ? { id: 0, meal_type: 'breakfast', name: '', price: 100, image_url: '' }
        : { id: 0, name: '', price: 50, image_url: '' }

  const fields = table === 'transports'
    ? [
      { key: 'name', label: 'Name' }, { key: 'type', label: 'Type (ac / non-ac)' },
      { key: 'route', label: 'Route' }, { key: 'capacity', label: 'Capacity', numeric: true },
      { key: 'cost_per_person', label: 'Cost per person', numeric: true },
    ]
    : table === 'hotel_rooms'
      ? [
        { key: 'room_type', label: 'Room type' }, { key: 'price_per_night', label: 'Price per night', numeric: true },
        { key: 'capacity', label: 'Capacity', numeric: true }, { key: 'bed_count', label: 'Beds', numeric: true },
      ]
      : table === 'meal_items'
        ? [
          { key: 'meal_type', label: 'Meal type' }, { key: 'name', label: 'Name' },
          { key: 'price', label: 'Price', numeric: true }, { key: 'image_url', label: 'Image URL' },
        ]
        : [
          { key: 'name', label: 'Name' }, { key: 'price', label: 'Price', numeric: true },
          { key: 'image_url', label: 'Image URL' },
        ]

  return (
    <>
      <Toast message={notice} onClose={() => setNotice('')} />
      <ErrorState message={error || actionError} onDismiss={() => setActionError('')} />

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <Nav variant="pills" activeKey={table} onSelect={key => key && setTable(key as CatalogTable)} className="flex-wrap">
          {(Object.keys(CATALOG_LABELS) as CatalogTable[]).map(key => (
            <Nav.Item key={key}><Nav.Link eventKey={key}>{CATALOG_LABELS[key]}</Nav.Link></Nav.Item>
          ))}
        </Nav>
        <Button size="sm" onClick={() => { setEditing({ ...blankRow }); setCreating(true) }}>
          <i className="bi bi-plus-lg me-1" />Add {CATALOG_LABELS[table].toLowerCase().replace(/s$/, '')}
        </Button>
      </div>

      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-white"><strong>{CATALOG_LABELS[table]}</strong></Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0 align-middle">
              <thead>
                <tr>
                  <th>Name</th>
                  {table === 'transports' && <><th>Type</th><th>Route</th><th>Capacity</th><th>Cost/person</th></>}
                  {table === 'hotel_rooms' && <><th>Price/night</th><th>Capacity</th><th>Beds</th></>}
                  {table === 'meal_items' && <><th>Type</th><th>Price</th><th>Image</th></>}
                  {table === 'snack_items' && <><th>Price</th><th>Image</th></>}
                  <th style={{ width: 150 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(row => (
                  <tr key={row.id}>
                    <td className="fw-semibold">{row.name || row.room_type}</td>
                    {table === 'transports' && <><td><Badge bg={row.type === 'ac' ? 'primary' : 'secondary'}>{row.type}</Badge></td><td>{row.route}</td><td>{row.capacity}</td><td>{money(row.cost_per_person)} ৳</td></>}
                    {table === 'hotel_rooms' && <><td>{money(row.price_per_night)} ৳</td><td>{row.capacity}</td><td>{row.bed_count}</td></>}
                    {table === 'meal_items' && <><td>{row.meal_type}</td><td>{money(row.price)} ৳</td><td className="text-truncate small">{row.image_url}</td></>}
                    {table === 'snack_items' && <><td>{money(row.price)} ৳</td><td className="text-truncate small">{row.image_url}</td></>}
                    <td>
                      <Button size="sm" variant="outline-secondary" className="me-1" onClick={() => { setEditing({ ...row }); setCreating(false) }}>
                        <i className="bi bi-pencil" />
                      </Button>
                      <Button size="sm" variant="outline-danger" onClick={() => setDeleting(row)}>
                        <i className="bi bi-trash" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          {!rows.length && <p className="text-center text-muted py-5">No entries yet.</p>}
        </Card.Body>
      </Card>

      <Modal show={Boolean(editing)} onHide={() => { setEditing(null); setCreating(false) }} centered>
        <Form onSubmit={save}>
          <Modal.Header closeButton>
            <Modal.Title>{creating ? 'Add' : 'Edit'} {CATALOG_LABELS[table].toLowerCase().replace(/s$/, '')}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {fields.map(field => (
              <Form.Group className="mb-3" key={field.key}>
                <Form.Label>{field.label}</Form.Label>
                <Form.Control
                  name={field.key}
                  type={field.numeric ? 'number' : 'text'}
                  step={field.numeric ? 'any' : undefined}
                  min={field.numeric ? 0 : undefined}
                  required
                  defaultValue={editing ? String(editing[field.key as keyof CatalogRow] ?? '') : ''}
                />
              </Form.Group>
            ))}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => { setEditing(null); setCreating(false) }}>Cancel</Button>
            <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <ConfirmModal
        show={Boolean(deleting)}
        title="Delete this entry?"
        body={deleting ? `The entry "${deleting.name || deleting.room_type}" will be removed. Entries already used by a booking cannot be deleted.` : ''}
        confirmLabel="Delete"
        busy={busy}
        onConfirm={remove}
        onCancel={() => setDeleting(null)}
      />
    </>
  )
}
