const DEFAULT_ITEMS = [
  'Complimentary delivery over $75',
  'Small-batch independent makers',
  'Verified email & mobile checkout',
  '14-day effortless returns',
]

function Row({ items }) {
  return (
    <div className="flex shrink-0 items-center">
      {items.map((item, index) => (
        <span key={`${item}-${index}`} className="flex items-center">
          <span className="whitespace-nowrap px-7 text-[11px] font-medium uppercase tracking-[0.2em]">
            {item}
          </span>
          <span aria-hidden="true" className="text-[10px] text-[var(--marigold)]">◆</span>
        </span>
      ))}
    </div>
  )
}

export default function Marquee({ items = DEFAULT_ITEMS }) {
  return (
    <div className="marquee relative overflow-hidden border-b border-white/10 bg-[#141413] py-2 text-[#f3f1eb]">
      <div className="marquee-track">
        <Row items={items} />
        <Row items={items} />
      </div>
    </div>
  )
}
