import type { AppData } from '../types'
import { pkr, todayIso } from '../store'
import { buildFollowUps } from '../lib'

interface Props {
  data: AppData
  setData: (fn: (d: AppData) => AppData) => void
  openCustomer: (id: string) => void
}

export default function FollowUps({ data, setData, openCustomer }: Props) {
  const followUps = buildFollowUps(data)
  const pending = followUps.filter((f) => !f.remindedOn)
  const done = followUps.filter((f) => f.remindedOn)

  const toggleRemind = (customerId: string, reminded: boolean) => {
    setData((d) => {
      const reminders = { ...d.reminders }
      if (reminded) reminders[customerId] = todayIso()
      else delete reminders[customerId]
      return { ...d, reminders }
    })
  }

  const reasonText = (f: (typeof followUps)[number]) => {
    const parts: string[] = []
    if (f.totalOwed > 0) parts.push(`${pkr(f.totalOwed)} still owed`)
    if (f.daysSinceLastOrder === null) parts.push('no orders yet')
    else if (f.daysSinceLastOrder >= 30)
      parts.push(`last order ${f.daysSinceLastOrder} days ago`)
    return parts.join(' · ')
  }

  const row = (f: (typeof followUps)[number]) => (
    <div key={f.customer.id} className="follow-row">
      <div className="grow">
        <div className="strong linkish" onClick={() => openCustomer(f.customer.id)}>
          {f.customer.name}
        </div>
        <div className="dim">
          {f.customer.phone || 'No phone'} · {reasonText(f)}
          {f.remindedOn && ` · reminded on ${f.remindedOn}`}
        </div>
      </div>
      {f.totalOwed > 0 && <span className="pill due">Dues</span>}
      {f.remindedOn ? (
        <>
          <span className="pill done">Reminded</span>
          <button className="btn ghost small" onClick={() => toggleRemind(f.customer.id, false)}>
            Undo
          </button>
        </>
      ) : (
        <button className="btn small" onClick={() => toggleRemind(f.customer.id, true)}>
          Mark reminded
        </button>
      )}
    </div>
  )

  return (
    <div>
      <div className="page-head">
        <div className="eyebrow">Orbixedge CRM</div>
        <h1>Follow-ups</h1>
        <p>
          The system remembers so you don’t have to: customers with unpaid dues, and
          customers who have gone quiet for 30+ days.
        </p>
      </div>

      <div className="panel" style={{ marginBottom: 20 }}>
        <h3>Needs a reminder ({pending.length})</h3>
        {pending.length === 0 ? (
          <div className="empty">Nobody waiting. Every customer is paid up and active.</div>
        ) : (
          pending.map(row)
        )}
      </div>

      {done.length > 0 && (
        <div className="panel">
          <h3>Reminded ({done.length})</h3>
          {done.map(row)}
        </div>
      )}
    </div>
  )
}
