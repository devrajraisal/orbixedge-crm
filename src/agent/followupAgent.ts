import type { AppData, Customer, Order } from '../types'
import { daysSince, owedOf, pkr } from '../store'

/**
 * Khata Agent — follow-up priority engine + WhatsApp draft generator.
 *
 * Pure logic over the CRM store: no UI, no sending. The agent decides
 * WHO to follow up today and drafts WHAT to say; the shopkeeper always
 * reviews and sends from their own WhatsApp. Nothing auto-sends.
 *
 * Data-model note: orders carry an order `date` but no explicit due
 * date and no payment dates. "Days overdue" therefore means the age
 * (in days) of the oldest order that still carries a balance, and the
 * payment-behaviour signal is derived from the customer's settled vs
 * still-open order history.
 */

export type ReminderTone = 'soft' | 'firm' | 'final'

export type PaymentBehaviour = 'reliable' | 'instalments' | 'slow' | 'new'

export interface AgentFollowUp {
  customer: Customer
  /** Total still owed across all of the customer's open orders (PKR). */
  totalOwed: number
  /** Days since the oldest order that still carries a balance. */
  daysOverdue: number
  /** How many orders still carry a balance. */
  openOrderCount: number
  /** Share of all the customer's orders that are fully settled (0..1). */
  settledRatio: number
  behaviour: PaymentBehaviour
  /** Higher = follow up sooner. Transparent formula, see scoreOf(). */
  score: number
  /** Plain-language explanation, e.g. "Rs 15,000 owed, 9 days overdue, usually pays late". */
  reason: string
  /** ISO date a reminder was last marked as sent, if any. */
  remindedOn: string | null
}

/**
 * The data model has no shop-name setting yet, so drafts sign off with
 * this placeholder. Pass a real shop name to draftReminder() to override.
 */
export const DEFAULT_SHOP_NAME = 'Demo General Store'

function behaviourOf(orders: Order[], open: Order[]): {
  behaviour: PaymentBehaviour
  settledRatio: number
} {
  const total = orders.length
  const settledRatio = total === 0 ? 0 : (total - open.length) / total
  if (total <= 1) return { behaviour: 'new', settledRatio }
  if (settledRatio >= 0.75) return { behaviour: 'reliable', settledRatio }
  if (settledRatio <= 0.4) return { behaviour: 'slow', settledRatio }
  // Mixed record: some settled, some open — typically pays in parts.
  return { behaviour: 'instalments', settledRatio }
}

const BEHAVIOUR_PHRASE: Record<PaymentBehaviour, string> = {
  reliable: 'usually pays on time, this one slipped',
  instalments: 'usually pays in instalments',
  slow: 'usually pays late',
  new: 'first dues, no payment history yet',
}

/**
 * Priority score — deliberately simple and explainable:
 *   age of the oldest due      × 2 points per day
 * + amount owed                1 point per Rs 1,000, capped at 40
 * + payment behaviour          up to 20 points for a poor settled record
 * − recently reminded          −15 if a reminder went out in the last 2 days
 */
function scoreOf(f: Omit<AgentFollowUp, 'score' | 'reason'>): number {
  let score =
    f.daysOverdue * 2 +
    Math.min(f.totalOwed / 1000, 40) +
    (1 - f.settledRatio) * 20
  if (f.remindedOn && daysSince(f.remindedOn) <= 2) score -= 15
  return Math.max(0, Math.round(score))
}

function reasonOf(f: Omit<AgentFollowUp, 'score' | 'reason'>): string {
  const parts = [
    `${pkr(f.totalOwed)} owed`,
    f.daysOverdue === 0
      ? 'due today'
      : `${f.daysOverdue} day${f.daysOverdue === 1 ? '' : 's'} overdue`,
  ]
  if (f.openOrderCount > 1) parts.push(`across ${f.openOrderCount} orders`)
  parts.push(BEHAVIOUR_PHRASE[f.behaviour])
  if (f.remindedOn) parts.push(`reminded on ${f.remindedOn}`)
  return parts.join(', ')
}

/** Ranked list of every customer who still owes money, most urgent first. */
export function buildAgentFollowUps(data: AppData): AgentFollowUp[] {
  const list: AgentFollowUp[] = []
  for (const customer of data.customers) {
    const orders = data.orders.filter((o) => o.customerId === customer.id)
    const open = orders.filter((o) => owedOf(o) > 0)
    if (open.length === 0) continue
    const { behaviour, settledRatio } = behaviourOf(orders, open)
    const base: Omit<AgentFollowUp, 'score' | 'reason'> = {
      customer,
      totalOwed: open.reduce((s, o) => s + owedOf(o), 0),
      daysOverdue: Math.max(...open.map((o) => daysSince(o.date))),
      openOrderCount: open.length,
      settledRatio,
      behaviour,
      remindedOn: data.reminders[customer.id] ?? null,
    }
    list.push({ ...base, score: scoreOf(base), reason: reasonOf(base) })
  }
  return list.sort((a, b) => b.score - a.score || b.totalOwed - a.totalOwed)
}

/** The tone the agent would pick on its own, from the age of the dues. */
export function suggestedTone(f: AgentFollowUp): ReminderTone {
  if (f.daysOverdue >= 21) return 'final'
  if (f.daysOverdue >= 7) return 'firm'
  return 'soft'
}

/**
 * Draft a WhatsApp reminder for one customer. Drafts only — this
 * function returns text; sending is always the shopkeeper's own tap.
 * Language: simple Roman Urdu + English mix, the way shops actually write.
 */
export function draftReminder(
  f: AgentFollowUp,
  tone: ReminderTone,
  shopName: string = DEFAULT_SHOP_NAME,
): string {
  const firstName = f.customer.name.split(' ')[0]
  const amount = pkr(f.totalOwed)
  const days = f.daysOverdue
  switch (tone) {
    case 'soft':
      return (
        `Assalam-o-Alaikum ${firstName}, umeed hai aap khairiyat se honge. ` +
        `Ek chhota sa reminder: aap ke order ke ${amount} baqi hain. ` +
        `Jab bhi asaani ho, clear kar dein — koi jaldi nahi. Shukriya! — ${shopName}`
      )
    case 'firm':
      return (
        `Assalam-o-Alaikum ${firstName}, reminder hai ke aap ke ${amount} ` +
        `pichle ${days} din se baqi hain. Meherbani karke is hafte mein payment ` +
        `clear kar dein taake hisaab kitab saaf rahe. Shukriya. — ${shopName}`
      )
    case 'final':
      return (
        `Assalam-o-Alaikum ${firstName}, ye final reminder hai: aap ke ${amount} ` +
        `ab ${days} din se baqi hain. Barah-e-karam aaj ya kal mein payment kar dein, ` +
        `warna majbooran humein agla order hold karna parega. Umeed hai aap samajh ` +
        `jayenge. Shukriya. — ${shopName}`
      )
  }
}
