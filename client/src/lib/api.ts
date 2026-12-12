import { useCallback, useEffect, useRef, useState } from 'react'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type CacheEntry = { data: unknown; expires: number }
const cache = new Map<string, CacheEntry>()
const subscribers = new Set<() => void>()
const CACHE_TIME = 60_000

export async function api<T>(url: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase()
  const response = await fetch(url.startsWith('/api/') ? url : `/api${url}`, {
    ...options,
    credentials: 'same-origin',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })
  const body: unknown = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) {
    const message = typeof body === 'object' && body !== null && 'error' in body
      ? String(body.error)
      : `Request failed (${response.status})`
    throw new ApiError(message, response.status)
  }
  if (method !== 'GET') invalidateApiCache()
  return body as T
}

/** Drops every cached GET response and asks all mounted queries to refetch. */
export function invalidateApiCache() {
  cache.clear()
  subscribers.forEach(refresh => refresh())
}

export function useApi<T>(url: string | null) {
  const [data, setData] = useState<T | null>(() => {
    const entry = url ? cache.get(url) : undefined
    return entry && entry.expires > Date.now() ? entry.data as T : null
  })
  const [loading, setLoading] = useState(Boolean(url && !cache.has(url)))
  const [error, setError] = useState('')
  // Guards against a slow response for an old URL overwriting a newer one.
  const requestId = useRef(0)

  const refresh = useCallback(async () => {
    if (!url) {
      setLoading(false)
      return
    }
    const id = ++requestId.current
    setLoading(true)
    setError('')
    try {
      const result = await api<T>(url)
      if (id !== requestId.current) return
      cache.set(url, { data: result, expires: Date.now() + CACHE_TIME })
      setData(result)
    } catch (reason) {
      if (id !== requestId.current) return
      setError(reason instanceof Error ? reason.message : 'Could not load data')
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [url])

  useEffect(() => {
    const entry = url ? cache.get(url) : undefined
    if (entry && entry.expires > Date.now()) {
      setData(entry.data as T)
      setLoading(false)
    } else {
      void refresh()
    }
    subscribers.add(refresh)
    const onFocus = () => { void refresh() }
    window.addEventListener('focus', onFocus)
    return () => {
      subscribers.delete(refresh)
      window.removeEventListener('focus', onFocus)
    }
  }, [url, refresh])

  return { data, loading, error, refetch: refresh }
}
