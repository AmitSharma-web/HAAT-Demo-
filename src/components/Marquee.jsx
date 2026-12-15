const DEFAULT_ITEMS = [
  'FREE SHIPPING ABOVE ₹999',
  'NEW COLLECTION ARRIVED',
  'EXCLUSIVE DEALS',
  'SECURE CHECKOUT',
]

function Row({ items }) {
  return (
    <div className="flex shrink-0 items-center">
      {items.map((item, index) => (
        <span key={`${item}-${index}`} className="flex items-center">
          <span className="whitespace-nowrap px-6 text-[11px] font-semibold uppercase tracking-[0.22em] sm:text-xs">
            {item}
          </span>
          <span aria-hidden="true" className="text-[var(--sale)]">✦</span>
        </span>
      ))}
    </div>
  )
}

export default function Marquee({ items = DEFAULT_ITEMS }) {
  return (
    <div className="marquee relative overflow-hidden bg-[var(--btn)] py-2.5 text-[var(--btn-text)]">
      <div className="marquee-track">
        <Row items={items} />
        <Row items={items} />
      </div>
    </div>
  )
}