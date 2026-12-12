const DAY_MS = 24 * 60 * 60 * 1000

type TripStatus = 'upcoming' | 'active' | 'completed' | 'invalid'

function getElapsedDays(travelDate: string, currentDate: Date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(travelDate)) return null
  const [year, month, day] = travelDate.split('-').map(Number)
  const start = Date.UTC(year, month - 1, day)
  if (new Date(start).toISOString().slice(0, 10) !== travelDate) return null

  const today = Date.UTC(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate())
  return Math.floor((today - start) / DAY_MS)
}

export function getTripStatus(travelDate: string, nights: number, currentDate = new Date()): TripStatus {
  const elapsedDays = getElapsedDays(travelDate, currentDate)
  const tripLength = Math.min(nights, 7)
  if (elapsedDays === null || !Number.isInteger(tripLength) || tripLength < 1) return 'invalid'
  if (elapsedDays < 0) return 'upcoming'
  return elapsedDays < tripLength ? 'active' : 'completed'
}

export function getCurrentTripDay(travelDate: string, nights: number, currentDate = new Date()) {
  if (getTripStatus(travelDate, nights, currentDate) !== 'active') return null
  const elapsedDays = getElapsedDays(travelDate, currentDate)
  return elapsedDays === null ? null : elapsedDays + 1
}
