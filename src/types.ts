export type OrderStatus = 'Pending' | 'Delivered' | 'Paid'

export interface Customer {
  id: string
  name: string
  phone: string
  city: string
  notes: string
  createdAt: string // ISO date
}

export interface Order {
  id: string
  customerId: string
  items: string
  amount: number // total order value in PKR
  paidAmount: number // amount paid so far in PKR
  status: OrderStatus
  date: string // ISO date
}

export interface AppData {
  customers: Customer[]
  orders: Order[]
  /** customerId -> ISO date the reminder was sent */
  reminders: Record<string, string>
}
