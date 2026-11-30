import { useState } from 'react'
import { useStore } from '../store'
import { CURRENCIES } from '../utils'

export default function Settings() {
  const { state, updateSettings, replaceAll, resetAll, loadSample } = useStore()
  const [msg, setMsg] = useState('')

  function exportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'pennywise-backup.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  async function importJson(e) {
    const file = e.target.files[0]
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (!Array.isArray(data.transactions)) throw new Error('bad')
      replaceAll(data)
      setMsg('Backup imported')
    } catch {
      setMsg('That file is not a valid backup')
    }
  }

  return (
    <section>
      <h1>Settings</h1>
      <div className="card form">
        <label>Currency
          <select value={state.settings.currency} onChange={e => updateSettings({ currency: e.target.value })}>
            {Object.keys(CURRENCIES).map(c => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>Theme
          <select value={state.settings.theme} onChange={e => updateSettings({ theme: e.target.value })}>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
      </div>
      <div className="card">
        <h2>Your data</h2>
        <p className="muted">Everything is stored in this browser only (localStorage). Nothing is sent anywhere.</p>
        <div className="row wrap">
          <button className="ghost" onClick={exportJson}>Export backup</button>
          <label className="btn ghost">Import backup<input type="file" accept="application/json" hidden onChange={importJson} /></label>
          <button className="ghost" onClick={loadSample}>Load sample data</button>
          <button className="danger" onClick={() => { if (confirm('Delete all data?')) { resetAll(); setMsg('All data deleted') } }}>Delete all data</button>
        </div>
        {msg && <p role="status">{msg}</p>}
      </div>
    </section>
  )
}
