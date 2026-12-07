interface Props {
  resetData: () => void
  counts: { customers: number; orders: number }
}

export default function Settings({ resetData, counts }: Props) {
  const reset = () => {
    if (
      window.confirm(
        'Reset all data back to the original demo data? Any customers or orders you added will be lost.',
      )
    ) {
      resetData()
    }
  }

  return (
    <div>
      <div className="page-head">
        <div className="eyebrow">Orbixedge CRM</div>
        <h1>Settings</h1>
        <p>Light settings for the demo build.</p>
      </div>

      <div className="panel" style={{ marginBottom: 20 }}>
        <h3>Your data</h3>
        <p style={{ marginTop: 0 }}>
          Currently holding <span className="strong">{counts.customers} customers</span> and{' '}
          <span className="strong">{counts.orders} orders</span>. Everything is stored in this
          browser (localStorage) — nothing leaves your device in this demo build.
        </p>
        <button className="btn danger-ghost" onClick={reset}>
          Reset demo data
        </button>
      </div>

      <div className="panel">
        <h3>About this product</h3>
        <p style={{ marginTop: 0, lineHeight: 1.65 }}>
          Orbixedge CRM is a customer and order manager for small retail businesses:
          keep your customer book, track orders and partial payments, and never forget
          a follow-up. Built by <span className="strong">Orbixedge</span> — we learn your
          business, then build it to grow.
        </p>
        <p style={{ lineHeight: 1.65 }}>
          <strong>Demo product — sample data.</strong> The customers, orders and amounts
          in this build are fictional demo data so you can explore every feature safely.
        </p>
      </div>
    </div>
  )
}
