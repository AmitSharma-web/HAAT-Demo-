const categories = [
  { name: 'All', emoji: '✳', color: 'bg-[var(--surface-2)]' },
  { name: 'Home', emoji: '⌂', color: 'bg-[color-mix(in_srgb,var(--accent)_16%,var(--surface))]' },
  { name: 'Fashion', emoji: '◌', color: 'bg-[color-mix(in_srgb,var(--sale)_16%,var(--surface))]' },
  { name: 'Tech', emoji: '⌁', color: 'bg-[color-mix(in_srgb,var(--accent)_10%,var(--surface))]' },
  { name: 'Beauty', emoji: '✿', color: 'bg-[color-mix(in_srgb,var(--sale)_12%,var(--surface))]' },
]

function CategoryList({ activeCategory, onCategoryChange }) {
  return (
    <section id="categories" className="mx-auto max-w-7xl px-5 pb-10 pt-14 sm:px-8 sm:pb-14 sm:pt-20">
      <div className="reveal-on-scroll mb-7 flex items-end justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">Browse your mood</p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.02em] text-[var(--text)] sm:text-4xl">A little bit of everything</h2>
        </div>
        <span className="hidden text-sm text-[var(--muted)] sm:block">Good finds, all in one place</span>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {categories.map((category, index) => {
          const isActive = activeCategory === category.name
          return (
            <button
              type="button"
              key={category.name}
              onClick={() => onCategoryChange(category.name)}
              aria-pressed={isActive}
              style={{ '--reveal-delay': `${index * 60}ms` }}
              className={`reveal-on-scroll group inline-flex items-center gap-2.5 rounded-full border px-4 py-2.5 text-sm transition duration-300 ease-out hover:-translate-y-0.5 ${
                isActive
                  ? 'border-[var(--btn)] bg-[var(--btn)] text-[var(--btn-text)] shadow-soft'
                  : 'border-[var(--border)] bg-[var(--surface)]/60 text-[var(--muted)] hover:border-[var(--accent)]/40 hover:bg-[var(--surface)]'
              }`}
            >
              <span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm transition duration-300 group-hover:scale-105 ${category.color} text-[var(--text)]`}>
                {category.emoji}
              </span>
              <span className="font-medium">{category.name}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default CategoryList