import { useMemo, useState, useEffect } from 'react'
import { Container, Row, Col, Button, Badge, Alert, Form, InputGroup, Card } from 'react-bootstrap'
import { Link, useSearchParams } from 'react-router-dom'
import { useApi } from '../lib/api'
import type { TourPackage } from '../types'
import { PackageCard } from '../components/PackageCard'
import { ErrorState, SkeletonGrid } from '../components/Feedback'
import { getRegionColors } from '../lib/regionColors'

type SortKey = 'name' | 'price-asc' | 'price-desc' | 'duration'

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'name', label: 'Name (A–Z)' },
  { key: 'price-asc', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
  { key: 'duration', label: 'Shortest first' },
]

export default function Packages() {
  const { data: catalog, loading, error } = useApi<{ packages: TourPackage[] }>('/catalog')
  const [params, setParams] = useSearchParams()
  const packages = catalog?.packages || []

  const regionFilter = params.get('region') || 'all'
  const search = params.get('search') || ''
  const [sort, setSort] = useState<SortKey>('name')
  const [searchDraft, setSearchDraft] = useState(search)

  useEffect(() => { setSearchDraft(search) }, [search])

  const regions = useMemo(() => {
    const set = new Set(packages.map(item => item.region))
    return ['all', ...Array.from(set).sort()]
  }, [packages])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    const result = packages.filter(item => {
      if (regionFilter !== 'all' && item.region !== regionFilter) return false
      if (!term) return true
      return [item.title, item.region, item.target_audience, ...item.locations]
        .filter(Boolean)
        .some(value => String(value).toLowerCase().includes(term))
    })
    return [...result].sort((a, b) => {
      if (sort === 'price-asc') return a.price_per_person - b.price_per_person
      if (sort === 'price-desc') return b.price_per_person - a.price_per_person
      if (sort === 'duration') return a.duration_days - b.duration_days
      return a.title.localeCompare(b.title)
    })
  }, [packages, regionFilter, search, sort])

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'all') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const hasFilters = regionFilter !== 'all' || Boolean(search.trim())

  return (
    <Container className="py-4 fade-in">
      <div className="text-center mb-4">
        <h1 className="section-title">Tour Packages</h1>
        <p className="section-subtitle">Choose from our curated tours across Bangladesh</p>
      </div>

      <ErrorState message={error} />

      <Card className="border-0 shadow-sm mb-4">
        <Card.Body className="py-3">
          <Row className="g-3 align-items-end">
            <Col lg={6}>
              <Form.Label className="small fw-semibold">Search</Form.Label>
              <InputGroup>
                <InputGroup.Text><i className="bi bi-search" /></InputGroup.Text>
                <Form.Control
                  placeholder="Tour name, region, or stop"
                  value={searchDraft}
                  onChange={event => setSearchDraft(event.target.value)}
                  onKeyDown={event => { if (event.key === 'Enter') setParam('search', searchDraft) }}
                  aria-label="Search tour packages"
                />
                <Button variant="primary" onClick={() => setParam('search', searchDraft)}>Search</Button>
              </InputGroup>
            </Col>
            <Col sm={6} lg={3}>
              <Form.Label className="small fw-semibold">Region</Form.Label>
              <Form.Select value={regionFilter} onChange={event => setParam('region', event.target.value)}>
                {regions.map(region => (
                  <option key={region} value={region}>{region === 'all' ? 'All regions' : region}</option>
                ))}
              </Form.Select>
            </Col>
            <Col sm={6} lg={3}>
              <Form.Label className="small fw-semibold">Sort by</Form.Label>
              <Form.Select value={sort} onChange={event => setSort(event.target.value as SortKey)}>
                {SORTS.map(option => <option key={option.key} value={option.key}>{option.label}</option>)}
              </Form.Select>
            </Col>
          </Row>

          {hasFilters && (
            <div className="d-flex align-items-center gap-2 mt-3 flex-wrap">
              <span className="small text-muted">Active filters:</span>
              {regionFilter !== 'all' && (
                <Badge className="filter-badge" style={{ background: getRegionColors(regionFilter).gradient }}>
                  {regionFilter}
                  <button type="button" className="btn-close btn-close-white ms-1" aria-label="Clear region filter" onClick={() => setParam('region', '')} />
                </Badge>
              )}
              {search.trim() && (
                <Badge className="filter-badge" style={{ background: 'var(--grad-ocean)' }}>
                  “{search.trim()}”
                  <button type="button" className="btn-close btn-close-white ms-1" aria-label="Clear search" onClick={() => { setSearchDraft(''); setParam('search', '') }} />
                </Badge>
              )}
              <Button size="sm" variant="link" onClick={() => { setSearchDraft(''); setParams(new URLSearchParams(), { replace: true }) }}>
                Clear all
              </Button>
            </div>
          )}
        </Card.Body>
      </Card>

      <p className="text-muted small mb-3">
        Showing <strong>{filtered.length}</strong> of {packages.length} package{packages.length === 1 ? '' : 's'}
      </p>

      {loading ? (
        <SkeletonGrid count={6} />
      ) : filtered.length === 0 ? (
        <Alert variant="warning" className="text-center py-4">
          <i className="bi bi-search me-2" />
          No packages match your filters.
          {hasFilters && (
            <div className="mt-3">
              <Button size="sm" variant="outline-primary" onClick={() => { setSearchDraft(''); setParams(new URLSearchParams(), { replace: true }) }}>
                Clear filters
              </Button>
            </div>
          )}
        </Alert>
      ) : (
        <Row xs={1} md={2} lg={3} className="g-4">
          {filtered.map(pkg => (
            <Col key={pkg.id}><PackageCard pkg={pkg} /></Col>
          ))}
        </Row>
      )}
    </Container>
  )
}
