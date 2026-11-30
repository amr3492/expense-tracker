import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store'
import { today, validate } from '../utils'

export default function TransactionForm() {
  const { id } = useParams()
  const nav = useNavigate()
  const { state, addTransaction, updateTransaction } = useStore()
  const existing = id ? state.transactions.find(t => t.id === id) : null
  const [form, setForm] = useState(() => existing
    ? { ...existing, amount: String(existing.amount) }
    : { title: '', amount: '', category: state.categories[0]?.name || 'Other', date: today(), type: 'expense', note: '' })
  const [error, setError] = useState('')

  if (id && !existing) return <p className="muted">Transaction not found.</p>

  const set = field => e => setForm({ ...form, [field]: e.target.value })

  function submit(e) {
    e.preventDefault()
    const err = validate(form)
    setError(err)
    if (err) return
    const data = { title: form.title.trim(), amount: Number(form.amount), category: form.category, date: form.date, type: form.type, note: form.note }
    if (existing) updateTransaction(existing.id, data); else addTransaction(data)
    nav('/transactions')
  }

  return (
    <section>
      <h1>{existing ? 'Edit transaction' : 'Add transaction'}</h1>
      <form className="card form" onSubmit={submit}>
        <label>Type
          <select value={form.type} onChange={set('type')}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </label>
        <label>Title<input value={form.title} onChange={set('title')} placeholder="Lunch" /></label>
        <label>Amount<input value={form.amount} onChange={set('amount')} inputMode="decimal" placeholder="12.50" /></label>
        <label>Category
          <select value={form.category} onChange={set('category')}>
            {state.categories.map(c => <option key={c.name}>{c.name}</option>)}
          </select>
        </label>
        <label>Date<input type="date" value={form.date} onChange={set('date')} /></label>
        <label>Note<textarea value={form.note} onChange={set('note')} rows={2} /></label>
        {error && <p role="alert" className="error">{error}</p>}
        <div className="row">
          <button>{existing ? 'Save changes' : 'Add transaction'}</button>
          <button type="button" className="ghost" onClick={() => nav(-1)}>Cancel</button>
        </div>
      </form>
    </section>
  )
}
