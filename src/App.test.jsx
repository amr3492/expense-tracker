import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { applyRecurring, budgetStatus, lastMonths, nextDue, toCsv, totalOf, totalsByCategory, validate } from './utils'

describe('utils', () => {
  it('sums and groups', () => {
    const items = [{ amount: 5, category: 'Food' }, { amount: 7, category: 'Food' }, { amount: 3, category: 'Bills' }]
    expect(totalOf(items)).toBe(15)
    expect(totalsByCategory(items)).toEqual({ Food: 12, Bills: 3 })
  })
  it('validates', () => {
    expect(validate({ title: '', amount: '5' })).toMatch(/Title/)
    expect(validate({ title: 'a', amount: '-1' })).toMatch(/Amount/)
    expect(validate({ title: 'a', amount: '5', date: 'nope' })).toMatch(/Date/)
    expect(validate({ title: 'a', amount: '5' })).toBe('')
  })
  it('classifies budgets', () => {
    expect(budgetStatus(10, 0)).toBe('none')
    expect(budgetStatus(50, 100)).toBe('ok')
    expect(budgetStatus(85, 100)).toBe('warn')
    expect(budgetStatus(100, 100)).toBe('over')
  })
  it('computes recurring dates and creates due items', () => {
    expect(nextDue('2026-01-31', 'weekly')).toBe('2026-02-07')
    const rule = { title: 'Rent', amount: 5, category: 'Bills', type: 'expense', every: 'weekly', next: '2026-01-01', active: true }
    const { created, updated } = applyRecurring([rule], '2026-01-15')
    expect(created).toHaveLength(3)
    expect(updated[0].next).toBe('2026-01-22')
  })
  it('lists months and exports csv', () => {
    expect(lastMonths(3, new Date(2026, 0, 15))).toEqual(['2025-11', '2025-12', '2026-01'])
    expect(toCsv([{ date: '2026-01-01', title: 'A "b"', amount: 2, category: 'Food' }])).toContain('"A ""b"""')
  })
})

function renderAt(path) {
  return render(<App Router={({ children }) => <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>} />)
}

describe('pages', () => {
  beforeEach(() => localStorage.clear())

  it('shows the empty dashboard and loads sample data', async () => {
    const user = userEvent.setup()
    renderAt('/')
    await user.click(screen.getByRole('button', { name: 'Load sample data' }))
    expect(screen.getByTestId('spent')).toBeInTheDocument()
  })

  it('adds, edits, filters and deletes a transaction', async () => {
    const user = userEvent.setup()
    renderAt('/add')
    await user.type(screen.getByLabelText('Title'), 'Lunch')
    await user.type(screen.getByLabelText('Amount'), '12.5')
    await user.click(screen.getByRole('button', { name: 'Add transaction' }))
    expect(screen.getByText('Lunch')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Search'), 'zzz')
    expect(screen.getByText('No transactions match.')).toBeInTheDocument()
    await user.clear(screen.getByLabelText('Search'))
    await user.click(screen.getByLabelText('Edit Lunch'))
    await user.clear(screen.getByLabelText('Title'))
    await user.type(screen.getByLabelText('Title'), 'Dinner')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(screen.getByText('Dinner')).toBeInTheDocument()
    await user.click(screen.getByLabelText('Delete Dinner'))
    expect(screen.getByText('No transactions match.')).toBeInTheDocument()
  })

  it('validates the form', async () => {
    const user = userEvent.setup()
    renderAt('/add')
    await user.click(screen.getByRole('button', { name: 'Add transaction' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Title is required')
  })

  it('manages categories and blocks duplicates', async () => {
    const user = userEvent.setup()
    renderAt('/categories')
    await user.type(screen.getByLabelText('Category name'), 'Pets')
    await user.click(screen.getByRole('button', { name: 'Add category' }))
    expect(screen.getByText(/Pets/)).toBeInTheDocument()
    await user.type(screen.getByLabelText('Category name'), 'pets')
    await user.click(screen.getByRole('button', { name: 'Add category' }))
    expect(screen.getByRole('alert')).toHaveTextContent('already exists')
  })

  it('sets a budget', async () => {
    const user = userEvent.setup()
    renderAt('/budgets')
    await user.type(screen.getByLabelText('Food limit'), '200')
    await user.click(screen.getAllByRole('button', { name: 'Set' })[0])
    expect(screen.getByText(/of \$200\.00/)).toBeInTheDocument()
  })

  it('adds a recurring rule', async () => {
    const user = userEvent.setup()
    renderAt('/recurring')
    await user.type(screen.getByLabelText('Title'), 'Gym')
    await user.type(screen.getByLabelText('Amount'), '30')
    await user.click(screen.getByRole('button', { name: 'Add rule' }))
    expect(screen.getByText(/Gym/)).toBeInTheDocument()
  })

  it('renders reports and settings', async () => {
    renderAt('/reports')
    expect(screen.getByRole('heading', { name: 'Reports' })).toBeInTheDocument()
  })

  it('switches theme in settings', async () => {
    const user = userEvent.setup()
    renderAt('/settings')
    await user.selectOptions(screen.getByLabelText('Theme'), 'dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
