// A game's date is a plain calendar day, so its key has to come from the local clock.
// toISOString() would convert to UTC first, which lands on the wrong day for anyone
// browsing in the evening west of UTC (or early morning east of it).
export function toDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatGameDate(value) {
  if (!value) return ''
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value

  const today = new Date()
  const tomorrow = new Date()
  tomorrow.setDate(today.getDate() + 1)

  if (date.toDateString() === today.toDateString()) return 'Today'
  if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow'

  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

export function formatTime(value) {
  if (!value) return ''
  return String(value).slice(0, 5)
}

export function timeToMinutes(value) {
  const match = /^(\d{1,2}):(\d{2})/.exec(String(value || ''))
  if (!match) return null

  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return null

  return hours * 60 + minutes
}

export function addMinutesToTime(startTime, durationMinutes) {
  const start = timeToMinutes(startTime)
  const minutes = Number(durationMinutes)
  if (start === null || !Number.isFinite(minutes)) return ''

  const end = (start + Math.round(minutes)) % (24 * 60)
  return `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`
}

// A finish time at or before the start means the game runs past midnight.
export function minutesBetweenTimes(startTime, endTime) {
  const start = timeToMinutes(startTime)
  const end = timeToMinutes(endTime)
  if (start === null || end === null) return null

  const span = end - start
  return span > 0 ? span : span + 24 * 60
}

export function formatDuration(durationMinutes) {
  const total = Math.round(Number(durationMinutes))
  if (!Number.isFinite(total) || total <= 0) return ''

  const hours = Math.floor(total / 60)
  const minutes = total % 60

  if (hours === 0) return `${minutes} min`
  if (minutes === 0) return `${hours} h`
  return `${hours} h ${minutes} min`
}

export function formatCost(costPerPlayer) {
  const amount = Number(costPerPlayer)
  return amount === 0 ? 'Free' : `€${amount.toFixed(2)}`
}

export function formatMessageTime(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const today = new Date()
  if (date.toDateString() === today.toDateString()) {
    return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  }
  return date.toLocaleDateString('en-GB', { weekday: 'short' })
}

// Clock time for a chat bubble. Unlike formatMessageTime this never falls back to a
// weekday, because the day is already carried by the divider above the bubble.
export function formatClockTime(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

export function formatDateDivider(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)

  if (date.toDateString() === today.toDateString()) return 'Today'
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'

  return date.getFullYear() === today.getFullYear()
    ? date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' })
    : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function timeAgo(value) {
  const then = new Date(value).getTime()
  if (Number.isNaN(then)) return ''

  const seconds = Math.max(0, Math.floor((Date.now() - then) / 1000))
  if (seconds < 45) return 'Just now'

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`

  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}


const COORDS_RE = /^-?\d{1,3}(\.\d+)?\s*,\s*-?\d{1,3}(\.\d+)?$/

// A game's exact location is stored either as "lat,lng" or as an http(s) map link.
// Coordinates become a Google Maps search; anything that is not http(s) yields '' so
// we never render a link out of unexpected data.
export function mapLinkUrl(value) {
  const trimmed = String(value || '').trim()
  if (!trimmed) return ''

  if (COORDS_RE.test(trimmed)) {
    const [lat, lng] = trimmed.split(',').map((part) => Number(part.trim()))
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return ''
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
  }

  return /^https?:\/\//i.test(trimmed) ? trimmed : ''
}

export function mapLinkLabel(value) {
  const trimmed = String(value || '').trim()
  return COORDS_RE.test(trimmed) ? trimmed : 'Open in maps'
}
