import { useStore } from '../store'
import { expensesOnly, incomeOnly, lastMonths, money, totalsByCategory, totalsByMonth } from '../utils'

function Donut({ data, colors }) {
  const total = Object.values(data).reduce((a, b) => a + b, 0)
  if (!total) return <p className="muted">No data.</p>
  let offset = 0
  const R = 40, C = 2 * Math.PI * R
  return (
    <svg viewBox="0 0 100 100" className="donut" role="img" aria-label="Spending share by category">
      {Object.entries(data).map(([k, v]) => {
        const len = (v / total) * C
        const el = <circle key={k} cx="50" cy="50" r={R} fill="none" stroke={colors[k] || '#64748b'} strokeWidth="16" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset} transform="rotate(-90 50 50)" />
        offset += len
        return el
      })}
    </svg>
  )
}

export default function Reports() {
  const { state } = useStore()
  const cur = state.settings.currency
  const months = lastMonths(6)
  const exp = totalsByMonth(expensesOnly(state.transactions))
  const inc = totalsByMonth(incomeOnly(state.transactions))
  const max = Math.max(1, ...months.map(m => Math.max(exp[m] || 0, inc[m] || 0)))
  const byCat = totalsByCategory(expensesOnly(state.transactions))
  const colors = Object.fromEntries(state.categories.map(c => [c.name, c.color]))
  const totalSpent = Object.values(byCat).reduce((a, b) => a + b, 0)

  return (
    <section>
      <h1>Reports</h1>
      <div className="card">
        <h2>Last 6 months</h2>
        <div className="chart" role="img" aria-label="Monthly income and spending">
          {months.map(m => (
            <div key={m} className="col">
              <div className="pair">
                <div className="b inc" style={{ height: `${((inc[m] || 0) / max) * 100}%` }} title={`Income ${money(inc[m] || 0, cur)}`} />
                <div className="b exp" style={{ height: `${((exp[m] || 0) / max) * 100}%` }} title={`Spent ${money(exp[m] || 0, cur)}`} />
              </div>
              <small>{m.slice(5)}/{m.slice(2, 4)}</small>
            </div>
          ))}
        </div>
        <p className="muted legend"><i className="dot" style={{ background: 'var(--ok)' }} />Income <i className="dot" style={{ background: 'var(--accent)' }} />Spending</p>
      </div>
      <div className="card split">
        <Donut data={byCat} colors={colors} />
        <ul className="plain">
          {Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([k, v]) => (
            <li key={k}><i className="dot" style={{ background: colors[k] || '#64748b' }} />{k}: {money(v, cur)} <small className="muted">({Math.round((v / totalSpent) * 100)}%)</small></li>
          ))}
        </ul>
      </div>
    </section>
  )
}
