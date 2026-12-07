import { useMemo, useState } from 'react'
import type { AppData, Customer } from '../types'
import { pkr, todayIso, uid } from '../store'
import { customerStats, ordersByDateDesc } from '../lib'

interface Props {
  data: AppData
  setData: (fn: (d: AppData) => AppData) => void
  selectedId: string | null
  setSelectedId: (id: string | null) => void
}

const emptyForm = { name: '', phone: '', city: '', notes: '' }

export default function Customers({ data, setData, selectedId, setSelectedId }: Props) {
  const [query, setQuery] = useState('')
  const [form, setForm] = useState<typeof emptyForm | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return data.customers
    return data.customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q),
    )
  }, [data.customers, query])

  const selected = selectedId
    ? data.customers.find((c) => c.id === selectedId) ?? null
    : null

  const openAdd = () => { setEditingId(null); setForm({ ...emptyForm }) }
  const openEdit = (c: Customer) => {
    setEditingId(c.id)
    setForm({ name: c.name, phone: c.phone, city: c.city, notes: c.notes })
  }

  const save = () => {
    if (!form || !form.name.trim()) return
    if (editingId) {
      setData((d) => ({
        ...d,
        customers: d.customers.map((c) =>
          c.id === editingId ? { ...c, ...form, name: form.name.trim() } : c,
        ),
      }))
    } else {
      const created: Customer = {
        id: uid(),
        name: form.name.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        notes: form.notes.trim(),
        createdAt: todayIso(),
      }
      setData((d) => ({ ...d, customers: [created, ...d.customers] }))
    }
    setForm(null)
    setEditingId(null)
  }

  const remove = (c: Customer) => {
    if (!window.confirm(`Delete ${c.name}? Their orders will also be removed.`)) return
    setData((d) => ({
      customers: d.customers.filter((x) => x.id !== c.id),
      orders: d.orders.filter((o) => o.customerId !== c.id),
      reminders: Object.fromEntries(
        Object.entries(d.reminders).filter(([k]) => k !== c.id),
      ),
    }))
    if (selectedId === c.id) setSelectedId(null)
  }

  if (selected) {
    const stats = customerStats(data, selected.id)
    const orders = ordersByDateDesc(data.orders.filter((o) => o.customerId === selected.id))
    return (
      <div>
        <div className="page-head">
          <div className="eyebrow">Customer detail</div>
          <h1>{selected.name}</h1>
          <p>
            {selected.phone || 'No phone'} · {selected.city || 'No city'} · customer since {selected.createdAt}
          </p>
          {selected.notes && <p style={{ color: 'var(--body)' }}>{selected.notes}</p>}
        </div>

        <div className="kv">
          <div className="stat-card">
            <div className="label">Orders</div>
            <div className="value">{stats.orderCount}</div>
          </div>
          <div className="stat-card">
            <div className="label">Total spent (paid)</div>
            <div className="value">{pkr(stats.totalSpent)}</div>
          </div>
          <div className={`stat-card${stats.totalOwed > 0 ? ' alert' : ''}`}>
            <div className="label">Amount owed</div>
            <div className="value">{pkr(stats.totalOwed)}</div>
          </div>
        </div>

        <div className="toolbar">
          <button className="btn ghost" onClick={() => setSelectedId(null)}>← All customers</button>
          <span className="grow" />
          <button className="btn ghost" onClick={() => openEdit(selected)}>Edit customer</button>
          <button className="btn danger-ghost" onClick={() => remove(selected)}>Delete</button>
        </div>

        <div className="panel">
          <h3>Order history</h3>
          {orders.length === 0 ? (
            <div className="empty">No orders for this customer yet.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Items</th><th>Amount</th><th>Paid</th><th>Owed</th><th>Status</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>{o.items}</td>
                      <td>{pkr(o.amount)}</td>
                      <td>{pkr(o.paidAmount)}</td>
                      <td>{o.amount - o.paidAmount > 0 ? pkr(o.amount - o.paidAmount) : '—'}</td>
                      <td><span className={`pill ${o.status.toLowerCase()}`}>{o.status}</span></td>
                      <td className="dim">{o.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {form && renderForm()}
      </div>
    )
  }

  function renderForm() {
    if (!form) return null
    return (
      <div className="modal-backdrop" onClick={() => setForm(null)}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <h2>{editingId ? 'Edit customer' : 'Add customer'}</h2>
          <div className="form-grid">
            <div className="field">
              <label>Name *</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Bilal Ahmed" />
            </div>
            <div className="field">
              <label>Phone</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="03xx xxxxxxx" />
            </div>
            <div className="field">
              <label>City</label>
              <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="e.g. Karachi" />
            </div>
            <div className="field">
              <label>Notes</label>
              <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Anything to remember about this customer…" />
            </div>
          </div>
          <div className="form-actions">
            <button className="btn ghost" onClick={() => setForm(null)}>Cancel</button>
            <button className="btn" onClick={save} disabled={!form.name.trim()}>
              {editingId ? 'Save changes' : 'Add customer'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="page-head">
        <div className="eyebrow">Orbixedge CRM</div>
        <h1>Customers</h1>
        <p>Everyone who buys from you — contact details, history and dues in one place.</p>
      </div>

      <div className="toolbar">
        <input
          className="search-input"
          placeholder="Search name, phone or city…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span className="grow" />
        <button className="btn" onClick={openAdd}>+ Add customer</button>
      </div>

      <div className="panel">
        {filtered.length === 0 ? (
          <div className="empty">
            {query ? `No customers match “${query}”.` : 'No customers yet. Add your first one.'}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Name</th><th>Phone</th><th>City</th><th>Orders</th><th>Total spent</th><th>Owed</th><th></th></tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const s = customerStats(data, c.id)
                  return (
                    <tr key={c.id} className="clickable" onClick={() => setSelectedId(c.id)}>
                      <td><span className="strong">{c.name}</span></td>
                      <td>{c.phone || '—'}</td>
                      <td>{c.city || '—'}</td>
                      <td>{s.orderCount}</td>
                      <td>{pkr(s.totalSpent)}</td>
                      <td>{s.totalOwed > 0 ? <span className="pill due">{pkr(s.totalOwed)}</span> : '—'}</td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <button className="btn ghost small" onClick={() => openEdit(c)}>Edit</button>{' '}
                        <button className="btn danger-ghost small" onClick={() => remove(c)}>Delete</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {renderForm()}
    </div>
  )
}
