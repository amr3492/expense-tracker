import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { money, toCsv } from '../utils'

export default function Transactions() {
  const { state, deleteTransaction } = useStore()
  const { transactions, categories, settings } = state
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('All')
  const [type, setType] = useState('all')
  const [sort, setSort] = useState('date-desc')

  const shown = useMemo(() => {
    const list = transactions.filter(t =>
      (category === 'All' || t.category === category) &&
      (type === 'all' || (t.type || 'expense') === type) &&
      t.title.toLowerCase().includes(q.trim().toLowerCase()))
    const by = {
      'date-desc': (a, b) => b.date.localeCompare(a.date),
      'date-asc': (a, b) => a.date.localeCompare(b.date),
      'amount-desc': (a, b) => b.amount - a.amount,
      'amount-asc': (a, b) => a.amount - b.amount,
    }[sort]
    return [...list].sort(by)
  }, [transactions, q, category, type, sort])

  function download() {
    const blob = new Blob([toCsv(shown)], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'transactions.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <section>
      <div className="list-head"><h1>Transactions</h1><Link className="btn" to="/add">Add</Link></div>
      <div className="card filters">
        <input aria-label="Search" placeholder="Search title" value={q} onChange={e => setQ(e.target.value)} />
        <select aria-label="Category filter" value={category} onChange={e => setCategory(e.target.value)}>
          {['All', ...categories.map(c => c.name)].map(c => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Type filter" value={type} onChange={e => setType(e.target.value)}>
          <option value="all">All types</option>
          <option value="expense">Expenses</option>
          <option value="income">Income</option>
        </select>
        <select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="date-desc">Newest first</option>
          <option value="date-asc">Oldest first</option>
          <option value="amount-desc">Largest first</option>
          <option value="amount-asc">Smallest first</option>
        </select>
        <button className="ghost" onClick={download} disabled={shown.length === 0}>Export CSV</button>
      </div>
      <div className="card">
        {shown.length === 0 && <p className="muted">No transactions match.</p>}
        <ul className="list">
          {shown.map(t => (
            <li key={t.id}>
              <span>{t.title} <small className="muted">{t.category} · {t.date}</small></span>
              <span className={t.type === 'income' ? 'pos' : ''}>{t.type === 'income' ? '+' : '-'}{money(t.amount, settings.currency)}</span>
              <span className="row">
                <Link className="ghost" to={`/edit/${t.id}`} aria-label={`Edit ${t.title}`}>Edit</Link>
                <button className="ghost" aria-label={`Delete ${t.title}`} onClick={() => deleteTransaction(t.id)}>Delete</button>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
