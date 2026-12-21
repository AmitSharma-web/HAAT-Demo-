import Icon from './Icon.jsx'

function QuantityControl({ quantity, productName, onDecrease, onIncrease, className = '' }) {
  return (
    <div
      role="group"
      className={`flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1 ${className}`}
      aria-label={`${productName} quantity`}
    >
      <button
        type="button"
        aria-label={quantity === 1 ? `Remove ${productName} from bag` : `Decrease ${productName} quantity`}
        onClick={onDecrease}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text)] transition hover:bg-[var(--surface-2)] active:scale-90"
      >
        <Icon name={quantity === 1 ? 'trash' : 'minus'} className="h-4 w-4" />
      </button>
      <span className="min-w-7 text-center text-sm font-bold tabular-nums text-[var(--text)]" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        aria-label={`Increase ${productName} quantity`}
        onClick={onIncrease}
        className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--btn)] text-[var(--btn-text)] transition hover:bg-[var(--btn-hover)] active:scale-90"
      >
        <Icon name="plus" className="h-4 w-4" />
      </button>
    </div>
  )
}

export default QuantityControl
