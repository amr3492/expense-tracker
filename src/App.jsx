import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'
import { StoreProvider } from './store'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import TransactionForm from './pages/TransactionForm'
import Budgets from './pages/Budgets'
import Categories from './pages/Categories'
import Reports from './pages/Reports'
import Recurring from './pages/Recurring'
import Settings from './pages/Settings'
import './index.css'

const NAV = [
  ['/', 'Dashboard'],
  ['/transactions', 'Transactions'],
  ['/add', 'Add'],
  ['/budgets', 'Budgets'],
  ['/categories', 'Categories'],
  ['/reports', 'Reports'],
  ['/recurring', 'Recurring'],
  ['/settings', 'Settings'],
]

export function Shell() {
  return (
    <div className="shell">
      <aside>
        <div className="brand"><span className="logo">◎</span> Pennywise</div>
        <nav aria-label="Main">
          {NAV.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>
          ))}
        </nav>
      </aside>
      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/add" element={<TransactionForm />} />
          <Route path="/edit/:id" element={<TransactionForm />} />
          <Route path="/budgets" element={<Budgets />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/recurring" element={<Recurring />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<p className="muted">Page not found.</p>} />
        </Routes>
      </main>
    </div>
  )
}

export default function App({ Router = HashRouter }) {
  return (
    <StoreProvider>
      <Router>
        <Shell />
      </Router>
    </StoreProvider>
  )
}
