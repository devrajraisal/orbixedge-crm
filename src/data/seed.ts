import type { AppData, Customer, Order } from '../types'

/** Days offset from today -> ISO date string (yyyy-mm-dd). Keeps the demo
 *  data feeling "live" whenever the app is opened. */
function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

let seq = 0
const cid = () => `c${++seq}`
const oid = () => `o${++seq}`

/**
 * Seed data: a realistic Pakistani retail demo — a Karachi clothing /
 * general-store customer book. Amounts in PKR. Dates are relative to
 * "today" so dues and follow-up logic always has something to show.
 */
export function buildSeedData(): AppData {
  seq = 0
  const customers: Customer[] = [
    { id: cid(), name: 'Bilal Ahmed', phone: '0300 2345671', city: 'Karachi', notes: 'Regular — menswear bulk buyer, prefers WhatsApp updates.', createdAt: daysAgo(120) },
    { id: cid(), name: 'Ayesha Khan', phone: '0321 8765432', city: 'Karachi', notes: 'Boutique owner in Clifton. Pays in two instalments.', createdAt: daysAgo(110) },
    { id: cid(), name: 'Muhammad Usman', phone: '0333 1122987', city: 'Hyderabad', notes: 'General store. Orders monthly stock.', createdAt: daysAgo(100) },
    { id: cid(), name: 'Fatima Noor', phone: '0301 9988776', city: 'Karachi', notes: 'Home-based reseller, Instagram orders.', createdAt: daysAgo(95) },
    { id: cid(), name: 'Ali Raza', phone: '0345 6655443', city: 'Sukkur', notes: 'Wholesale kurtas. Asks for seasonal discount.', createdAt: daysAgo(88) },
    { id: cid(), name: 'Hira Shahid', phone: '0322 4455667', city: 'Karachi', notes: 'New customer — first order last week.', createdAt: daysAgo(9) },
    { id: cid(), name: 'Ahmed Raza Sheikh', phone: '0308 7788990', city: 'Lahore', notes: 'Electronics accessories. Slow payer — follow up politely.', createdAt: daysAgo(140) },
    { id: cid(), name: 'Zainab Tariq', phone: '0312 3344556', city: 'Karachi', notes: 'School uniforms, term-time orders.', createdAt: daysAgo(76) },
    { id: cid(), name: 'Imran Sheikh', phone: '0334 2211009', city: 'Khairpur', notes: 'Kirana store owner. Cash on delivery only.', createdAt: daysAgo(64) },
    { id: cid(), name: 'Sana Malik', phone: '0309 8877665', city: 'Karachi', notes: 'Beauty products reseller. Very responsive.', createdAt: daysAgo(52) },
    { id: cid(), name: 'Hassan Javed', phone: '0323 9900112', city: 'Mirpurkhas', notes: 'No order in a while — check in.', createdAt: daysAgo(150) },
    { id: cid(), name: 'Mahnoor Aslam', phone: '0315 6677889', city: 'Umerkot', notes: 'Seasonal abaya orders before Eid.', createdAt: daysAgo(45) },
  ]

  const c = (i: number) => customers[i - 1].id

  const orders: Order[] = [
    { id: oid(), customerId: c(1), items: '12x Men’s shalwar kameez (mixed sizes)', amount: 48600, paidAmount: 48600, status: 'Paid', date: daysAgo(40) },
    { id: oid(), customerId: c(1), items: '20x Polo shirts, 6x waistcoats', amount: 62900, paidAmount: 44000, status: 'Delivered', date: daysAgo(6) },
    { id: oid(), customerId: c(1), items: '8x Embroidered kurtas', amount: 27200, paidAmount: 0, status: 'Pending', date: daysAgo(1) },
    { id: oid(), customerId: c(2), items: '15x Lawn 3-piece suits (summer collection)', amount: 97500, paidAmount: 50000, status: 'Delivered', date: daysAgo(12) },
    { id: oid(), customerId: c(2), items: '10x Chiffon dupattas', amount: 18500, paidAmount: 18500, status: 'Paid', date: daysAgo(30) },
    { id: oid(), customerId: c(3), items: 'Monthly stock — detergents, tea, biscuits (assorted)', amount: 34250, paidAmount: 34250, status: 'Paid', date: daysAgo(18) },
    { id: oid(), customerId: c(3), items: 'Monthly stock — cooking oil & ghee cartons', amount: 51800, paidAmount: 0, status: 'Pending', date: daysAgo(0) },
    { id: oid(), customerId: c(4), items: '25x Stitched suits for resale', amount: 56250, paidAmount: 56250, status: 'Paid', date: daysAgo(22) },
    { id: oid(), customerId: c(4), items: '12x Winter shawls', amount: 21600, paidAmount: 10000, status: 'Delivered', date: daysAgo(4) },
    { id: oid(), customerId: c(5), items: '40x Wholesale kurtas (white, S–XL)', amount: 88000, paidAmount: 88000, status: 'Paid', date: daysAgo(55) },
    { id: oid(), customerId: c(6), items: '6x Party-wear suits', amount: 31800, paidAmount: 15000, status: 'Delivered', date: daysAgo(7) },
    { id: oid(), customerId: c(7), items: 'Mobile accessories — chargers, covers, earbuds', amount: 27400, paidAmount: 9000, status: 'Delivered', date: daysAgo(26) },
    { id: oid(), customerId: c(7), items: 'Bluetooth speakers x10', amount: 39500, paidAmount: 39500, status: 'Paid', date: daysAgo(70) },
    { id: oid(), customerId: c(8), items: 'School uniforms — 30 sets', amount: 45000, paidAmount: 45000, status: 'Paid', date: daysAgo(33) },
    { id: oid(), customerId: c(8), items: 'School uniforms — 18 sets (repeat)', amount: 27000, paidAmount: 0, status: 'Pending', date: daysAgo(2) },
    { id: oid(), customerId: c(9), items: 'Kirana stock — rice, sugar, flour (bags)', amount: 61300, paidAmount: 61300, status: 'Paid', date: daysAgo(15) },
    { id: oid(), customerId: c(10), items: 'Beauty bundle — skincare sets x20', amount: 44000, paidAmount: 44000, status: 'Paid', date: daysAgo(10) },
    { id: oid(), customerId: c(10), items: 'Makeup kits x15', amount: 33750, paidAmount: 0, status: 'Pending', date: daysAgo(0) },
    { id: oid(), customerId: c(11), items: '15x Men’s kurtas', amount: 24750, paidAmount: 24750, status: 'Paid', date: daysAgo(64) },
    { id: oid(), customerId: c(12), items: '10x Embroidered abayas', amount: 52000, paidAmount: 26000, status: 'Delivered', date: daysAgo(9) },
  ]

  return { customers, orders, reminders: {} }
}
