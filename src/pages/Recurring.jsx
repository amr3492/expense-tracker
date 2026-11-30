import { useState } from 'react'
import { useStore } from '../store'
import { money, today, validate } from '../utils'

export default function Recurring() {
  const { state, addRecurring, toggleRecurring, deleteRecurring, runRecurring } = useStore()
  const [form, setForm] = useState({ title: '', amount: '', category: state.categories[0]?.name || 'Other', every: 'monthly', type: 'expense', next: today() })
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const set = f => e => setForm({ ...form, [f]: e.target.value })

  function submit(e) {
    e.preventDefault()
    const err = validate({ ...form, date: form.next })
    setError(err)
    if (err) return
    addRecurring({ ...form, title: form.title.trim(), amount: Number(form.amount) })
    setForm({ ...form, title: '', amount: '' })
  }

  return (
    <section>
      <div className="list-head">
        <h1>Recurring</h1>
        <button onClick={() => setMsg(`${runRecurring()} transaction(s) created`)}>Apply due items</button>
      </div>
      {msg && <p role="status" className="muted">{msg}</p>}
      <form className="card form" onSubmit={submit}>
        <h2>New rule</h2>
        <label>Title<input value={form.title} onChange={set('title')} placeholder="Rent" /></label>
        <label>Amount<input value={form.amount} onChange={set('amount')} inputMode="decimal" /></label>
        <label>Category<select value={form.category} onChange={set('category')}>{state.categories.map(c => <option key={c.name}>{c.name}</option>)}</select></label>
        <label>Type<select value={form.type} onChange={set('type')}><option value="expense">Expense</option><option value="income">Income</option></select></label>
        <label>Repeats<select value={form.every} onChange={set('every')}><option value="monthly">Monthly</option><option value="weekly">Weekly</option></select></label>
        <label>Next date<input type="date" value={form.next} onChange={set('next')} /></label>
        {error && <p role="alert" className="error">{error}</p>}
        <button>Add rule</button>
      </form>
      <div className="card">
        {state.recurring.length === 0 && <p className="muted">No recurring rules yet.</p>}
        <ul className="list">
          {state.recurring.map(r => (
            <li key={r.id}>
              <span>{r.title} <small className="muted">{r.every} · next {r.next}{r.active ? '' : ' · paused'}</small></span>
              <span>{money(r.amount, state.settings.currency)}</span>
              <span className="row">
                <button className="ghost" onClick={() => toggleRecurring(r.id)}>{r.active ? 'Pause' : 'Resume'}</button>
                <button className="ghost" aria-label={`Delete rule ${r.title}`} onClick={() => deleteRecurring(r.id)}>Delete</button>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
