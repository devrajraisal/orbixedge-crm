import type { AppData } from '../types'
import { owedOf, pkr, todayIso } from '../store'
import { buildFollowUps, customerName, ordersByDateDesc } from '../lib'

interface Props {
  data: AppData
  go: (view: string) => void
  openCustomer: (id: string) => void
}

export default function Dashboard({ data, go, openCustomer }: Props) {
  const totalRevenue = data.orders.reduce((s, o) => s + o.paidAmount, 0)
  const totalOwed = data.orders.reduce((s, o) => s + owedOf(o), 0)
  const followUps = buildFollowUps(data)
  const dueToday = followUps.filter((f) => !f.remindedOn)
  const recent = ordersByDateDesc(data.orders).slice(0, 6)
  const today = todayIso()
  const ordersToday = data.orders.filter((o) => o.date === today).length

  const totalBooked = totalRevenue + totalOwed
  const collectedPct = totalBooked > 0 ? Math.round((totalRevenue / totalBooked) * 100) : 0

  const stats = [
    { label: 'Customers', value: String(data.customers.length), sub: 'in your customer book' },
    { label: 'Orders', value: String(data.orders.length), sub: `${ordersToday} placed today` },
    { label: 'Revenue collected', value: pkr(totalRevenue), sub: 'payments received so far' },
    { label: 'Still owed (dues)', value: pkr(totalOwed), sub: 'across unpaid orders', alert: totalOwed > 0 },
    { label: 'Follow-ups due', value: String(dueToday.length), sub: 'need a reminder today', alert: dueToday.length > 0 },
  ]

  return (
    <div>
      <div className="page-head">
        <div className="eyebrow">Orbixedge CRM</div>
        <h1>Dashboard</h1>
        <p>Your whole customer book at a glance — who ordered, who paid, who needs a follow-up.</p>
      </div>

      <div className="stat-grid">
        {stats.map((s) => (
          <div key={s.label} className={`stat-card${s.alert ? ' alert' : ''}`}>
            <div className="label">{s.label}</div>
            <div className="value">{s.value}</div>
            <div className="sub">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="panel collect-panel">
        <div className="collect-head">
          <div>
            <div className="cap">Revenue collected</div>
            <div className="amt">{pkr(totalRevenue)}</div>
          </div>
          <div className="collect-pct">{collectedPct}%</div>
          <div className="collect-right">
            <div className="cap">Still owed (dues)</div>
            <div className="amt warn">{pkr(totalOwed)}</div>
          </div>
        </div>
        <div className="collect-track">
          <div className="collect-fill" style={{ width: `${collectedPct}%` }} />
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 20 }}>
        <h3>Recent orders</h3>
        {recent.length === 0 ? (
          <div className="empty">No orders yet. Create your first order from the Orders tab.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Customer</th><th>Items</th><th>Amount</th><th>Status</th><th>Date</th></tr>
              </thead>
              <tbody>
                {recent.map((o) => (
                  <tr key={o.id} className="clickable" onClick={() => openCustomer(o.customerId)}>
                    <td><span className="strong">{customerName(data, o.customerId)}</span></td>
                    <td>{o.items}</td>
                    <td>{pkr(o.amount)}</td>
                    <td><span className={`pill ${o.status.toLowerCase()}`}>{o.status}</span></td>
                    <td className="dim">{o.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel">
        <h3>Follow-ups due today ({dueToday.length})</h3>
        {dueToday.length === 0 ? (
          <div className="empty">All clear — nobody needs a reminder right now.</div>
        ) : (
          dueToday.slice(0, 5).map((f) => (
            <div key={f.customer.id} className="follow-row">
              <div className="grow">
                <div className="strong">{f.customer.name}</div>
                <div className="dim">
                  {f.totalOwed > 0 ? `${pkr(f.totalOwed)} still owed` : 'No dues'}
                  {f.daysSinceLastOrder !== null && f.daysSinceLastOrder >= 30
                    ? ` · last order ${f.daysSinceLastOrder} days ago`
                    : ''}
                </div>
              </div>
              <button className="btn ghost small" onClick={() => go('followups')}>Follow up</button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
