function timeAgo(value) {
  const then = new Date(value).getTime()
  if (Number.isNaN(then)) return ''

  const seconds = Math.max(0, Math.floor((Date.now() - then) / 1000))
  if (seconds < 45) return 'Just now'

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`

  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`

  const months = Math.floor(days / 30)
  if (months < 12) return `${months} month${months === 1 ? '' : 's'} ago`

  const years = Math.floor(months / 12)
  return `${years} year${years === 1 ? '' : 's'} ago`
}

function joinedLabel(value = new Date()) {
  return new Date(value).toLocaleString('en-US', { month: 'short', year: 'numeric' })
}

// Local calendar day, not UTC: a game's date is a wall-clock day, so deriving the key
// through toISOString() would roll over early or late depending on the server's offset.
function todayDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 'YYYY-MM-DD HH:MM:SS' from the local clock. Games store a wall-clock date and time as
// the host typed them, so anything compared against those columns has to be built the
// same way rather than going through UTC or the database server's own clock.
function localDateTimeKey(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0')
  return (
    `${todayDateKey(date)} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  )
}

function toDateOnly(value) {
  if (!value) return ''
  if (typeof value === 'string') return value.slice(0, 10)
  return new Date(value).toISOString().slice(0, 10)
}

function toTimeOnly(value) {
  if (!value) return ''
  return String(value).slice(0, 5)
}

module.exports = { timeAgo, joinedLabel, todayDateKey, localDateTimeKey, toDateOnly, toTimeOnly }
