const MS_PER_DAY = 24 * 60 * 60 * 1000
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function parts(isoDate) {
  return isoDate.split('-').map(Number)
}

export function toISODate(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function todayISO() {
  return toISODate(new Date())
}

export function isValidISODate(value) {
  if (!ISO_DATE.test(value ?? '')) return false
  const [year, month, day] = parts(value)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

export function addDays(isoDate, days) {
  const [year, month, day] = parts(isoDate)
  return toISODate(new Date(year, month - 1, day + days))
}

export function daysBetween(fromISO, toISO) {
  const [y1, m1, d1] = parts(fromISO)
  const [y2, m2, d2] = parts(toISO)
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / MS_PER_DAY)
}

export function formatDate(isoDate, { withWeekday = true } = {}) {
  const [year, month, day] = parts(isoDate)
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
    weekday: withWeekday ? 'short' : undefined,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
