import Icon from './Icon.jsx'

const categories = [
  { name: 'All', icon: 'grid', hint: 'Full collection' },
  { name: 'Home', icon: 'home', hint: 'Warm spaces' },
  { name: 'Fashion', icon: 'shirt', hint: 'Daily silhouettes' },
  { name: 'Tech', icon: 'headphones', hint: 'Tactile gear' },
  { name: 'Beauty', icon: 'drop', hint: 'Small rituals' },
]

function CategoryList({ activeCategory, onCategoryChange }) {
  return (
    <section id="categories" className="mx-auto max-w-7xl px-5 pb-10 pt-14 sm:px-8 sm:pb-14 sm:pt-18">
      <div className="reveal-on-scroll mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            Departments
          </p>
          <h2 className="mt-1 font-display text-3xl font-normal tracking-[-0.015em] text-[var(--text)] sm:text-4xl">
            Explore by category
          </h2>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
        {categories.map((category, index) => {
          const isActive = activeCategory === category.name
          return (
            <button
              type="button"
              key={category.name}
              onClick={() => onCategoryChange(category.name)}
              aria-pressed={isActive}
              style={{ '--reveal-delay': `${index * 50}ms` }}
              className={`reveal-on-scroll card card-lift flex items-center gap-3 p-3.5 text-left first:col-span-2 sm:first:col-span-1 sm:p-4 ${
                isActive
                  ? 'border-[var(--btn)] bg-[var(--btn)] text-[var(--btn-text)]'
                  : 'text-[var(--text)]'
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-300 ${
                  isActive
                    ? 'bg-white/15 text-[var(--btn-text)]'
                    : 'bg-[var(--surface-2)] text-[var(--accent)]'
                }`}
              >
                <Icon name={category.icon} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{category.name}</span>
                <span className={`block truncate text-xs ${isActive ? 'opacity-75' : 'text-[var(--muted)]'}`}>
                  {category.hint}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default CategoryList
