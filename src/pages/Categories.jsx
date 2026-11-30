import { useState } from 'react'
import { useStore } from '../store'
import { expensesOnly, money, totalsByCategory } from '../utils'

export default function Categories() {
  const { state, addCategory, deleteCategory } = useStore()
  const [name, setName] = useState('')
  const [color, setColor] = useState('#0ea5e9')
  const [error, setError] = useState('')
  const totals = totalsByCategory(expensesOnly(state.transactions))
  const counts = {}
  for (const t of state.transactions) counts[t.category] = (counts[t.category] || 0) + 1

  function submit(e) {
    e.preventDefault()
    const n = name.trim()
    if (!n) return setError('Name is required')
    if (state.categories.some(c => c.name.toLowerCase() === n.toLowerCase())) return setError('That category already exists')
    setError('')
    addCategory(n, color)
    setName('')
  }

  return (
    <section>
      <h1>Categories</h1>
      <form className="card filters" onSubmit={submit}>
        <input aria-label="Category name" placeholder="New category" value={name} onChange={e => setName(e.target.value)} />
        <input aria-label="Color" type="color" value={color} onChange={e => setColor(e.target.value)} />
        <button>Add category</button>
        {error && <p role="alert" className="error">{error}</p>}
      </form>
      <div className="card">
        <ul className="list">
          {state.categories.map(c => (
            <li key={c.name}>
              <span><i className="dot" style={{ background: c.color }} />{c.name} <small className="muted">{counts[c.name] || 0} transactions</small></span>
              <span>{money(totals[c.name] || 0, state.settings.currency)}</span>
              <button className="ghost" disabled={(counts[c.name] || 0) > 0 || state.categories.length <= 1} title={counts[c.name] ? 'In use' : ''} aria-label={`Delete ${c.name}`} onClick={() => deleteCategory(c.name)}>Delete</button>
            </li>
          ))}
        </ul>
        <p className="muted">Categories in use by transactions cannot be deleted.</p>
      </div>
    </section>
  )
}
