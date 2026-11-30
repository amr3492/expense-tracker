import { useState } from 'react'
import { useStore } from '../store'
import { budgetStatus, expensesOnly, money, monthOf, today, totalsByCategory } from '../utils'

export default function Budgets() {
  const { state, setBudget } = useStore()
  const { transactions, categories, budgets, settings } = state
  const [draft, setDraft] = useState({})
  const spent = totalsByCategory(expensesOnly(transactions.filter(t => monthOf(t.date) === monthOf(today()))))

  return (
    <section>
      <h1>Monthly budgets</h1>
      <p className="muted">Set a limit per category. Bars turn amber at 80% and red when over.</p>
      <div className="card">
        {categories.map(c => {
          const limit = budgets[c.name] || 0
          const s = spent[c.name] || 0
          const status = budgetStatus(s, limit)
          return (
            <div key={c.name} className="budget-row">
              <div className="budget-top">
                <strong><i className="dot" style={{ background: c.color }} />{c.name}</strong>
                <span className="muted">{money(s, settings.currency)}{limit ? ` of ${money(limit, settings.currency)}` : ''}</span>
              </div>
              {limit > 0 && <div className="bar"><div className={`fill-${status}`} style={{ width: `${Math.min(100, (s / limit) * 100)}%` }} /></div>}
              <div className="row">
                <input aria-label={`${c.name} limit`} inputMode="decimal" placeholder={limit ? String(limit) : 'No limit'} value={draft[c.name] ?? ''} onChange={e => setDraft({ ...draft, [c.name]: e.target.value })} />
                <button className="ghost" onClick={() => { setBudget(c.name, Number(draft[c.name] || 0)); setDraft({ ...draft, [c.name]: '' }) }}>Set</button>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
