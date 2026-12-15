function AuthShell({ eyebrow, title, subtitle, children, footer }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-16">
      <div className="reveal-on-scroll grid overflow-hidden rounded-[2.5rem] border border-[var(--border)] bg-[var(--surface)] shadow-lift lg:grid-cols-[1.02fr_1fr]">
        <aside className="relative hidden min-h-[680px] overflow-hidden lg:block">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=85"
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(160deg, rgba(23, 26, 33, 0.82), rgba(23, 26, 33, 0.35) 55%, rgba(198, 93, 66, 0.35))',
            }}
          />
          <div className="relative flex h-full flex-col justify-between p-12 text-white">
            <p className="font-serif text-3xl font-semibold tracking-[-0.04em]">
              haat<span className="text-[var(--sale)]">.</span>
            </p>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/70">
                The good things edit
              </p>
              <p className="mt-4 max-w-sm font-serif text-4xl font-medium leading-[1.05]">
                Thoughtful finds, made by good people.
              </p>
              <p className="mt-4 max-w-xs text-sm leading-6 text-white/70">
                Keep your bag, favorites, and little rituals in one place.
              </p>
            </div>
            <p className="text-xs text-white/60">© {new Date().getFullYear()} Haat</p>
          </div>
        </aside>

        <div className="flex flex-col justify-center px-6 py-10 sm:px-12 sm:py-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">{eyebrow}</p>
          <h1 className="mt-3 font-serif text-4xl font-medium leading-[1.05] tracking-[-0.02em] text-[var(--heading-ink)] sm:text-5xl">
            {title}
          </h1>
          {subtitle && <p className="mt-3 max-w-md text-sm leading-6 text-[var(--muted)]">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-7 border-t border-[var(--border)] pt-6 text-sm">{footer}</div>}
        </div>
      </div>
    </section>
  )
}

export default AuthShell
