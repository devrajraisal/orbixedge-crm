import { useState } from 'react'
import type { AppData, Order, OrderStatus } from '../types'
import { owedOf, pkr, todayIso, uid } from '../store'
import { customerName, ordersByDateDesc } from '../lib'

interface Props {
  data: AppData
  setData: (fn: (d: AppData) => AppData) => void
  openCustomer: (id: string) => void
}

const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  Pending: 'Delivered',
  Delivered: 'Paid',
  Paid: null,
}

export default function Orders({ data, setData, openCustomer }: Props) {
  const [showForm, setShowForm] = useState(false)
  const [payFor, setPayFor] = useState<Order | null>(null)
  const [payAmount, setPayAmount] = useState('')
  const [form, setForm] = useState({
    customerId: '',
    items: '',
    amount: '',
    paidAmount: '',
    status: 'Pending' as OrderStatus,
  })

  const orders = ordersByDateDesc(data.orders)

  const create = () => {
    const amount = parseFloat(form.amount)
    if (!form.customerId || !form.items.trim() || isNaN(amount) || amount <= 0) return
    const paid = Math.min(parseFloat(form.paidAmount) || 0, amount)
    const order: Order = {
      id: uid(),
      customerId: form.customerId,
      items: form.items.trim(),
      amount,
      paidAmount: form.status === 'Paid' ? amount : paid,
      status: form.status,
      date: todayIso(),
    }
    setData((d) => ({ ...d, orders: [order, ...d.orders] }))
    setShowForm(false)
    setForm({ customerId: '', items: '', amount: '', paidAmount: '', status: 'Pending' })
  }

  const advance = (o: Order) => {
    const next = NEXT_STATUS[o.status]
    if (!next) return
    setData((d) => ({
      ...d,
      orders: d.orders.map((x) =>
        x.id === o.id
          ? { ...x, status: next, paidAmount: next === 'Paid' ? x.amount : x.paidAmount }
          : x,
      ),
    }))
  }

  const recordPayment = () => {
    if (!payFor) return
    const add = parseFloat(payAmount)
    if (isNaN(add) || add <= 0) return
    setData((d) => ({
      ...d,
      orders: d.orders.map((x) => {
        if (x.id !== payFor.id) return x
        const paidAmount = Math.min(x.amount, x.paidAmount + add)
        return {
          ...x,
          paidAmount,
          status: paidAmount >= x.amount && x.status !== 'Pending' ? 'Paid' : x.status,
        }
      }),
    }))
    setPayFor(null)
    setPayAmount('')
  }

  const remove = (o: Order) => {
    if (!window.confirm('Delete this order?')) return
    setData((d) => ({ ...d, orders: d.orders.filter((x) => x.id !== o.id) }))
  }

  return (
    <div>
      <div className="page-head">
        <div className="eyebrow">Orbixedge CRM</div>
        <h1>Orders</h1>
        <p>Every order, its payment state, and what is still owed — no notebook required.</p>
      </div>

      <div className="toolbar">
        <span className="grow" />
        <button className="btn" onClick={() => setShowForm(true)}>+ New order</button>
      </div>

      <div className="panel">
        {orders.length === 0 ? (
          <div className="empty">No orders yet. Create your first order.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Customer</th><th>Items</th><th>Amount</th><th>Paid</th><th>Owed</th><th>Status</th><th>Date</th><th></th></tr>
              </thead>
              <tbody>
                {orders.map((o) => {
                  const next = NEXT_STATUS[o.status]
                  return (
                    <tr key={o.id}>
                      <td>
                        <span className="strong linkish" onClick={() => openCustomer(o.customerId)}>
                          {customerName(data, o.customerId)}
                        </span>
                      </td>
                      <td>{o.items}</td>
                      <td>{pkr(o.amount)}</td>
                      <td>{pkr(o.paidAmount)}</td>
                      <td>{owedOf(o) > 0 ? pkr(owedOf(o)) : '—'}</td>
                      <td><span className={`pill ${o.status.toLowerCase()}`}>{o.status}</span></td>
                      <td className="dim">{o.date}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {owedOf(o) > 0 && (
                          <button className="btn ghost small" onClick={() => { setPayFor(o); setPayAmount(String(owedOf(o))) }}>
                            + Payment
                          </button>
                        )}{' '}
                        {next && (
                          <button className="btn ghost small" onClick={() => advance(o)}>
                            Mark {next}
                          </button>
                        )}{' '}
                        <button className="btn danger-ghost small" onClick={() => remove(o)}>Delete</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>New order</h2>
            <div className="form-grid">
              <div className="field">
                <label>Customer *</label>
                <select value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
                  <option value="">Select a customer…</option>
                  {data.customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} — {c.city}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Items *</label>
                <input value={form.items} onChange={(e) => setForm({ ...form, items: e.target.value })} placeholder="e.g. 10x Lawn suits (summer)" />
              </div>
              <div className="field">
                <label>Total amount (PKR) *</label>
                <input type="number" min="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="e.g. 45000" />
              </div>
              <div className="field">
                <label>Paid so far (PKR)</label>
                <input type="number" min="0" value={form.paidAmount} onChange={(e) => setForm({ ...form, paidAmount: e.target.value })} placeholder="0" />
              </div>
              <div className="field">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as OrderStatus })}>
                  <option>Pending</option>
                  <option>Delivered</option>
                  <option>Paid</option>
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button className="btn ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button
                className="btn"
                onClick={create}
                disabled={!form.customerId || !form.items.trim() || !form.amount}
              >
                Create order
              </button>
            </div>
          </div>
        </div>
      )}

      {payFor && (
        <div className="modal-backdrop" onClick={() => setPayFor(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Record payment</h2>
            <p style={{ marginTop: 0 }}>
              {customerName(data, payFor.customerId)} — {payFor.items}
              <br />
              Still owed: <span className="strong">{pkr(owedOf(payFor))}</span>
            </p>
            <div className="field">
              <label>Payment received (PKR)</label>
              <input type="number" min="0" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
            </div>
            <div className="form-actions">
              <button className="btn ghost" onClick={() => setPayFor(null)}>Cancel</button>
              <button className="btn" onClick={recordPayment} disabled={!payAmount}>Save payment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
