import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { budgetStatus, expensesOnly, incomeOnly, money, monthOf, today, totalOf, totalsByCategory } from '../utils'

export default function Dashboard() {
  const { state, loadSample } = useStore()
  const { transactions, categories, budgets, settings } = state
  const cur = settings.currency
  const month = monthOf(today())
  const thisMonth = transactions.filter(t => monthOf(t.date) === month)
  const spent = totalOf(expensesOnly(thisMonth))
  const earned = totalOf(incomeOnly(thisMonth))
  const byCat = totalsByCategory(expensesOnly(thisMonth))
  const color = name => categories.find(c => c.name === name)?.color || '#64748b'
  const recent = transactions.slice(0, 5)
  const alerts = Object.entries(budgets).filter(([c, l]) => budgetStatus(byCat[c] || 0, l) !== 'ok')

  if (transactions.length === 0) {
    return (
      <section>
        <h1>Dashboard</h1>
        <div className="card empty">
          <h2>Welcome to Pennywise</h2>
          <p className="muted">No transactions yet. Add your first one, or load sample data to explore every page.</p>
          <div className="row">
            <Link className="btn" to="/add">Add transaction</Link>
            <button className="ghost" onClick={loadSample}>Load sample data</button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section>
      <h1>Dashboard</h1>
      <div className="stats">
        <div className="card stat"><span className="muted">Spent this month</span><strong data-testid="spent">{money(spent, cur)}</strong></div>
        <div className="card stat"><span className="muted">Income this month</span><strong>{money(earned, cur)}</strong></div>
        <div className="card stat"><span className="muted">Net</span><strong className={earned - spent < 0 ? 'neg' : 'pos'}>{money(earned - spent, cur)}</strong></div>
      </div>
      {alerts.length > 0 && (
        <div className="card alert-card">
          <h2>Budget alerts</h2>
          <ul className="plain">
            {alerts.map(([c, l]) => <li key={c}>{c}: {money(byCat[c] || 0, cur)} of {money(l, cur)}</li>)}
          </ul>
        </div>
      )}
      <div className="grid">
        <div className="card">
          <h2>Spending by category</h2>
          {Object.keys(byCat).length === 0 && <p className="muted">No spending this month.</p>}
          {Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([c, a]) => (
            <div key={c} className="bar-row">
              <span>{c}</span>
              <div className="bar"><div style={{ width: `${(a / Math.max(spent, 1)) * 100}%`, background: color(c) }} /></div>
              <span>{money(a, cur)}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="list-head"><h2>Recent</h2><Link to="/transactions">View all</Link></div>
          <ul className="list">
            {recent.map(t => (
              <li key={t.id}>
                <span><i className="dot" style={{ background: color(t.category) }} />{t.title}<small className="muted"> {t.date}</small></span>
                <span className={t.type === 'income' ? 'pos' : ''}>{t.type === 'income' ? '+' : '-'}{money(t.amount, cur)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
