export const DEFAULT_CATEGORIES = [
  { name: 'Food', color: '#f97316' },
  { name: 'Transport', color: '#0ea5e9' },
  { name: 'Bills', color: '#8b5cf6' },
  { name: 'Fun', color: '#ec4899' },
  { name: 'Health', color: '#10b981' },
  { name: 'Other', color: '#64748b' },
]

export const CURRENCIES = { USD: 'en-US', EUR: 'de-DE', GBP: 'en-GB', EGP: 'en-EG' }

const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const today = () => iso(new Date())
export const monthOf = date => date.slice(0, 7)

export function money(n, currency = 'USD') {
  return n.toLocaleString(CURRENCIES[currency] || 'en-US', { style: 'currency', currency })
}

export const expensesOnly = items => items.filter(i => i.type !== 'income')
export const incomeOnly = items => items.filter(i => i.type === 'income')

export function totalOf(items) {
  return items.reduce((sum, i) => sum + i.amount, 0)
}

export function totalsByCategory(items) {
  const out = {}
  for (const i of items) out[i.category] = (out[i.category] || 0) + i.amount
  return out
}

export function totalsByMonth(items) {
  const out = {}
  for (const i of items) out[monthOf(i.date)] = (out[monthOf(i.date)] || 0) + i.amount
  return out
}

export function lastMonths(count, from = new Date()) {
  const out = []
  for (let k = count - 1; k >= 0; k--) {
    const d = new Date(from.getFullYear(), from.getMonth() - k, 1)
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }
  return out
}

export function validate({ title, amount, date }) {
  if (!title.trim()) return 'Title is required'
  const n = Number(amount)
  if (!Number.isFinite(n) || n <= 0) return 'Amount must be a positive number'
  if (date && Number.isNaN(Date.parse(date))) return 'Date is invalid'
  return ''
}

export function budgetStatus(spent, limit) {
  if (!limit) return 'none'
  const ratio = spent / limit
  if (ratio >= 1) return 'over'
  if (ratio >= 0.8) return 'warn'
  return 'ok'
}

export function nextDue(date, every) {
  const [y, m, day] = date.split('-').map(Number)
  const d = new Date(y, m - 1, day)
  if (every === 'weekly') d.setDate(d.getDate() + 7)
  else d.setMonth(d.getMonth() + 1)
  return iso(d)
}

// Returns transactions created by recurring rules that are due up to `until`, plus updated rules.
export function applyRecurring(rules, until = today()) {
  const created = []
  const updated = rules.map(rule => {
    let next = rule.next
    let guard = 0
    while (rule.active && next <= until && guard++ < 60) {
      created.push({ id: crypto.randomUUID(), title: rule.title, amount: rule.amount, category: rule.category, date: next, type: rule.type, note: 'Recurring' })
      next = nextDue(next, rule.every)
    }
    return { ...rule, next }
  })
  return { created, updated }
}

export function toCsv(items) {
  const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`
  const rows = [['date', 'title', 'type', 'category', 'amount', 'note'], ...items.map(i => [i.date, i.title, i.type || 'expense', i.category, i.amount, i.note])]
  return rows.map(r => r.map(esc).join(',')).join('\n')
}

export function sampleData() {
  const d = (back, day = 10) => {
    const x = new Date(); x.setMonth(x.getMonth() - back); x.setDate(day)
    return iso(x)
  }
  const mk = (title, amount, category, date, type = 'expense') => ({ id: crypto.randomUUID(), title, amount, category, date, type, note: '' })
  const items = []
  for (let m = 0; m < 5; m++) {
    items.push(mk('Salary', 2400, 'Other', d(m, 1), 'income'))
    items.push(mk('Rent', 700, 'Bills', d(m, 3)))
    items.push(mk('Groceries', 180 + m * 12, 'Food', d(m, 8)))
    items.push(mk('Metro card', 35, 'Transport', d(m, 12)))
    items.push(mk('Cinema', 18 + m * 3, 'Fun', d(m, 18)))
  }
  items.push(mk('Pharmacy', 24, 'Health', d(0, 5)))
  return items
}
