import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { DEFAULT_CATEGORIES, applyRecurring, sampleData } from './utils'

const KEY = 'expense-tracker-state-v2'
const empty = () => ({
  transactions: [],
  categories: DEFAULT_CATEGORIES,
  budgets: {},
  recurring: [],
  settings: { currency: 'USD', theme: 'light' },
})

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...empty(), ...JSON.parse(raw) } : empty()
  } catch {
    return empty()
  }
}

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

export function StoreProvider({ children }) {
  const [state, setState] = useState(load)
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(state)), [state])
  useEffect(() => { document.documentElement.dataset.theme = state.settings.theme }, [state.settings.theme])

  const api = useMemo(() => {
    const patch = fn => setState(s => ({ ...s, ...fn(s) }))
    return {
      state,
      addTransaction: t => patch(s => ({ transactions: [{ id: crypto.randomUUID(), note: '', type: 'expense', ...t }, ...s.transactions] })),
      updateTransaction: (id, t) => patch(s => ({ transactions: s.transactions.map(x => (x.id === id ? { ...x, ...t } : x)) })),
      deleteTransaction: id => patch(s => ({ transactions: s.transactions.filter(x => x.id !== id) })),
      setBudget: (category, limit) => patch(s => {
        const budgets = { ...s.budgets }
        if (limit > 0) budgets[category] = limit; else delete budgets[category]
        return { budgets }
      }),
      addCategory: (name, color) => patch(s => ({ categories: [...s.categories, { name, color }] })),
      deleteCategory: name => patch(s => ({ categories: s.categories.filter(c => c.name !== name) })),
      addRecurring: r => patch(s => ({ recurring: [...s.recurring, { id: crypto.randomUUID(), active: true, ...r }] })),
      toggleRecurring: id => patch(s => ({ recurring: s.recurring.map(r => (r.id === id ? { ...r, active: !r.active } : r)) })),
      deleteRecurring: id => patch(s => ({ recurring: s.recurring.filter(r => r.id !== id) })),
      runRecurring: () => {
        let count = 0
        patch(s => {
          const { created, updated } = applyRecurring(s.recurring)
          count = created.length
          return { transactions: [...created, ...s.transactions], recurring: updated }
        })
        return count
      },
      updateSettings: p => patch(s => ({ settings: { ...s.settings, ...p } })),
      loadSample: () => patch(() => ({ transactions: sampleData(), budgets: { Food: 250, Fun: 40 } })),
      replaceAll: data => setState({ ...empty(), ...data }),
      resetAll: () => setState(empty()),
    }
  }, [state])

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}
