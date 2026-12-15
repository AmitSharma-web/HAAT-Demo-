function QuantityControl({ quantity, productName, onDecrease, onIncrease, className = '' }) {
  return (
    <div
      className={`flex items-center justify-between rounded-full border border-[var(--border)] bg-[var(--surface)]/95 p-1 shadow-soft backdrop-blur ${className}`}
      aria-label={`${productName} quantity`}
    >
      <button
        type="button"
        aria-label={quantity === 1 ? `Remove ${productName} from bag` : `Decrease ${productName} quantity`}
        onClick={onDecrease}
        className="flex h-9 w-9 items-center justify-center rounded-full text-lg text-[var(--text)] transition hover:bg-[var(--surface-2)] active:scale-90"
      >
        {quantity === 1 ? '×' : '−'}
      </button>
      <span className="min-w-8 text-center text-sm font-semibold tabular-nums text-[var(--text)]" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        aria-label={`Increase ${productName} quantity`}
        onClick={onIncrease}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--btn)] text-lg text-[var(--btn-text)] transition hover:bg-[var(--btn-hover)] active:scale-90"
      >
        +
      </button>
    </div>
  )
}

export default QuantityControl
