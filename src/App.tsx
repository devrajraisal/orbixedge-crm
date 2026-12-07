import { useCallback, useState } from 'react'
import { useCrmStore } from './store'
import { buildFollowUps } from './lib'
import type { AppData } from './types'
import Dashboard from './components/Dashboard'
import Customers from './components/Customers'
import Orders from './components/Orders'
import FollowUps from './components/FollowUps'
import Agent from './components/Agent'
import Settings from './components/Settings'

type View = 'dashboard' | 'customers' | 'orders' | 'followups' | 'agent' | 'settings'

const NAV: { id: View; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '▦' },
  { id: 'customers', label: 'Customers', icon: '☰' },
  { id: 'orders', label: 'Orders', icon: '🧾' },
  { id: 'followups', label: 'Follow-ups', icon: '🔔' },
  { id: 'agent', label: 'Agent', icon: '🤖' },
  { id: 'settings', label: 'Settings', icon: '⚙' },
]

export default function App() {
  const { data, setData: rawSetData, resetData } = useCrmStore()
  const [view, setView] = useState<View>('dashboard')
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null)

  const setData = useCallback(
    (fn: (d: AppData) => AppData) => rawSetData(fn),
    [rawSetData],
  )

  const openCustomer = useCallback((id: string) => {
    setSelectedCustomer(id)
    setView('customers')
  }, [])

  const go = useCallback((v: string) => setView(v as View), [])

  const dueCount = buildFollowUps(data).filter((f) => !f.remindedOn).length

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo-text">
            Orbix<span>edge</span>
          </div>
          <div className="tagline">CRM — customers, orders, follow-ups</div>
        </div>

        {NAV.map((item) => (
          <button
            key={item.id}
            className={`nav-item${view === item.id ? ' active' : ''}`}
            onClick={() => setView(item.id)}
          >
            <span aria-hidden>{item.icon}</span>
            {item.label}
            {item.id === 'followups' && dueCount > 0 && (
              <span className="badge">{dueCount}</span>
            )}
          </button>
        ))}

        <div className="spacer" />
        <div className="demo-note">
          Demo product — sample data. Fictional customers and orders so every
          feature can be explored safely.
        </div>
      </aside>

      <main className="main">
        {view === 'dashboard' && (
          <Dashboard data={data} go={go} openCustomer={openCustomer} />
        )}
        {view === 'customers' && (
          <Customers
            data={data}
            setData={setData}
            selectedId={selectedCustomer}
            setSelectedId={setSelectedCustomer}
          />
        )}
        {view === 'orders' && (
          <Orders data={data} setData={setData} openCustomer={openCustomer} />
        )}
        {view === 'followups' && (
          <FollowUps data={data} setData={setData} openCustomer={openCustomer} />
        )}
        {view === 'agent' && (
          <Agent data={data} openCustomer={openCustomer} />
        )}
        {view === 'settings' && (
          <Settings
            resetData={resetData}
            counts={{ customers: data.customers.length, orders: data.orders.length }}
          />
        )}

        <div className="footer-note">
          Orbixedge CRM · Built by Orbixedge, Karachi — working worldwide ·
          Demo product with sample data
        </div>
      </main>
    </div>
  )
}
