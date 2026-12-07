import type { AppData, Customer, Order } from './types'
import { daysSince, owedOf } from './store'

export interface CustomerStats {
  orderCount: number
  totalSpent: number
  totalOwed: number
  lastOrderDate: string | null
  daysSinceLastOrder: number | null
}

export function customerStats(data: AppData, customerId: string): CustomerStats {
  const orders = data.orders.filter((o) => o.customerId === customerId)
  const sorted = [...orders].sort((a, b) => b.date.localeCompare(a.date))
  const last = sorted[0] ?? null
  return {
    orderCount: orders.length,
    totalSpent: orders.reduce((s, o) => s + o.paidAmount, 0),
    totalOwed: orders.reduce((s, o) => s + owedOf(o), 0),
    lastOrderDate: last ? last.date : null,
    daysSinceLastOrder: last ? daysSince(last.date) : null,
  }
}

export interface FollowUp {
  customer: Customer
  reason: 'dues' | 'inactive' | 'both'
  totalOwed: number
  daysSinceLastOrder: number | null
  remindedOn: string | null
}

/** Follow-up list: customers who still owe money, or who have not
 *  ordered in 30+ days (or never ordered). Dues first, biggest first. */
export function buildFollowUps(data: AppData): FollowUp[] {
  const list: FollowUp[] = []
  for (const customer of data.customers) {
    const stats = customerStats(data, customer.id)
    const hasDues = stats.totalOwed > 0
    const inactive =
      stats.daysSinceLastOrder === null || stats.daysSinceLastOrder >= 30
    if (!hasDues && !inactive) continue
    list.push({
      customer,
      reason: hasDues && inactive ? 'both' : hasDues ? 'dues' : 'inactive',
      totalOwed: stats.totalOwed,
      daysSinceLastOrder: stats.daysSinceLastOrder,
      remindedOn: data.reminders[customer.id] ?? null,
    })
  }
  return list.sort((a, b) => {
    if (a.remindedOn && !b.remindedOn) return 1
    if (!a.remindedOn && b.remindedOn) return -1
    return b.totalOwed - a.totalOwed
  })
}

export function ordersByDateDesc(orders: Order[]): Order[] {
  return [...orders].sort((a, b) => b.date.localeCompare(a.date))
}

export function customerName(data: AppData, id: string): string {
  return data.customers.find((c) => c.id === id)?.name ?? 'Unknown customer'
}
