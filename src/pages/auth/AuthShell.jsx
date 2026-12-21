function AuthShell({ title, subtitle, children, footer }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-14">
      <div className="card grid overflow-hidden rounded-3xl lg:grid-cols-[0.9fr_1fr]">
        <aside className="relative hidden min-h-[620px] bg-[var(--feature)] lg:block">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=85"
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#161b5c] via-[#232a7c]/70 to-[#232a7c]/20" />
          <div className="relative flex h-full flex-col justify-between text-white">
            <div className="awning" aria-hidden="true" />
            <div className="p-12">
              <p className="max-w-sm font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.025em]">
                Good finds, made by good people.
              </p>
              <p className="mt-4 max-w-xs leading-7 text-white/85">
                Your account keeps you signed in and your details safe.
              </p>
            </div>
          </div>
        </aside>

        <div>
          <div className="awning lg:hidden" aria-hidden="true" />
          <div className="mx-auto flex h-full max-w-xl flex-col justify-center px-6 py-9 sm:px-12 sm:py-12">
            <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] text-[var(--heading-ink)] sm:text-5xl">
              {title}
            </h1>
            {subtitle && <p className="mt-3 leading-7 text-[var(--muted)]">{subtitle}</p>}
            <div className="mt-7">{children}</div>
            {footer && <div className="mt-7 border-t border-[var(--border)] pt-5 text-sm">{footer}</div>}
          </div>
        </div>
      </div>
    </section>
  )
}

export default AuthShell
