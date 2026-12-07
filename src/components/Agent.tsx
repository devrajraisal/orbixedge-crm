import { useMemo, useState } from 'react'
import type { AppData } from '../types'
import { pkr } from '../store'
import {
  buildAgentFollowUps,
  draftReminder,
  suggestedTone,
  type ReminderTone,
} from '../agent/followupAgent'

interface Props {
  data: AppData
  openCustomer: (id: string) => void
}

const TONES: { id: ReminderTone; label: string }[] = [
  { id: 'soft', label: 'Soft' },
  { id: 'firm', label: 'Firm' },
  { id: 'final', label: 'Final' },
]

/**
 * Khata Agent view: today's ranked follow-up list. For each customer the
 * agent shows WHY they rank here and a ready WhatsApp draft in three
 * tones. Drafts only — the shopkeeper copies and sends from their own
 * WhatsApp. Nothing is ever sent automatically.
 */
export default function Agent({ data, openCustomer }: Props) {
  const list = useMemo(() => buildAgentFollowUps(data), [data])
  const [toneByCustomer, setToneByCustomer] = useState<Record<string, ReminderTone>>({})
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const totalOwed = list.reduce((s, f) => s + f.totalOwed, 0)
  const oldest = list.reduce((m, f) => Math.max(m, f.daysOverdue), 0)

  const copyDraft = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      window.setTimeout(
        () => setCopiedId((c) => (c === id ? null : c)),
        1600,
      )
    } catch {
      /* clipboard unavailable in this browser — draft stays readable */
    }
  }

  const stats = [
    { label: 'To follow up today', value: String(list.length), sub: 'customers with dues', alert: list.length > 0 },
    { label: 'Total owed', value: pkr(totalOwed), sub: 'the agent is watching this', alert: totalOwed > 0 },
    { label: 'Oldest due', value: oldest === 0 ? '—' : `${oldest} days`, sub: 'age of the oldest unpaid order', alert: oldest >= 14 },
  ]

  return (
    <div>
      <div className="page-head">
        <div className="eyebrow">Orbixedge CRM</div>
        <h1>Khata Agent</h1>
        <p>
          The agent reads your khata every morning, decides who to follow up first,
          and writes the reminder for you. You review, copy, and send from your own
          WhatsApp — nothing is ever sent automatically.
        </p>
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

      <div className="panel">
        <h3>Today’s follow-up list ({list.length})</h3>
        {list.length === 0 ? (
          <div className="empty">
            All clear. Nobody owes anything right now, so the agent has nothing to draft.
          </div>
        ) : (
          list.map((f, i) => {
            const tone = toneByCustomer[f.customer.id] ?? suggestedTone(f)
            const draft = draftReminder(f, tone)
            return (
              <div key={f.customer.id} className="agent-row">
                <div className="agent-row-head">
                  <div className="grow">
                    <div
                      className="strong linkish"
                      onClick={() => openCustomer(f.customer.id)}
                    >
                      {i + 1}. {f.customer.name}
                    </div>
                    <div className="dim">{f.reason}</div>
                  </div>
                  <span className="pill pending">Priority {f.score}</span>
                  <span className="pill due">{pkr(f.totalOwed)}</span>
                </div>

                <div className="agent-actions">
                  <span className="dim">Tone:</span>
                  {TONES.map((t) => (
                    <button
                      key={t.id}
                      className={`btn small${tone === t.id ? '' : ' ghost'}`}
                      onClick={() =>
                        setToneByCustomer((m) => ({ ...m, [f.customer.id]: t.id }))
                      }
                    >
                      {t.label}
                    </button>
                  ))}
                  <span className="grow" />
                  <button
                    className="btn small"
                    onClick={() => copyDraft(f.customer.id, draft)}
                  >
                    {copiedId === f.customer.id ? 'Copied ✓' : 'Copy draft'}
                  </button>
                </div>

                <div className="draft-box">{draft}</div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
