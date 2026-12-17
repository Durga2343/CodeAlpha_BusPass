export const POPULAR_CITIES = [
  'Hyderabad',
  'Bengaluru',
  'Chennai',
  'Mumbai',
  'Pune',
  'Delhi',
  'Jaipur',
  'Goa',
  'Kochi',
  'Ahmedabad',
]

export const BUS_TYPES = [
  'Volvo AC Sleeper',
  'Volvo AC Seater',
  'AC Sleeper',
  'AC Seater',
  'Non-AC Seater',
]

export function todayISO() {
  const now = new Date()
  const offset = now.getTimezoneOffset() * 60000
  return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}

export function formatINR(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0))
}

export function formatDate(value) {
  if (!value) return ''
  const iso = String(value).slice(0, 10)
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(value) {
  if (!value) return ''
  return new Date(value).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function generateSeatRows(totalSeats = 40) {
  const cols = ['A', 'B', 'C', 'D']
  const rowCount = Math.ceil(totalSeats / 4)
  const rows = []
  let count = 0
  for (let r = 1; r <= rowCount; r += 1) {
    const left = []
    const right = []
    cols.forEach((col, idx) => {
      if (count < totalSeats) {
        const seatId = `${r}${col}`
        if (idx < 2) left.push(seatId)
        else right.push(seatId)
        count += 1
      }
    })
    rows.push({ rowNumber: r, left, right })
  }
  return rows
}

