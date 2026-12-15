export function GitHubIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.71.5.1.68-.22.68-.49l-.01-1.9c-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.4 9.4 0 0 1 12 6.92c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.35 4.8-4.58 5.05.36.32.68.94.68 1.9l-.01 2.81c0 .27.18.6.69.49A10.02 10.02 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
    </svg>
  )
}

export function LinkedInIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M6.94 8.5H3.56V20h3.38V8.5ZM5.25 3A1.97 1.97 0 1 0 5.25 6.94 1.97 1.97 0 0 0 5.25 3ZM20.44 13.3c0-3.02-1.61-4.43-3.76-4.43-1.73 0-2.51.95-2.94 1.62V8.5H10.4V20h3.38v-6.4c0-1.69.32-3.33 2.42-3.33 2.07 0 2.1 1.92 2.1 3.44V20h3.38l.01-6.7Z" />
    </svg>
  )
}

const LINKS = [
  { label: 'GitHub', handle: '@AmitSharma-web', href: 'https://github.com/AmitSharma-web', Icon: GitHubIcon },
  { label: 'LinkedIn', handle: 'Amit Sharma', href: 'https://www.linkedin.com/in/amit-sharma-820a2b2b0/', Icon: LinkedInIcon },
]

export default function SocialLinks({ tone = 'light' }) {
  const base =
    tone === 'dark'
      ? 'border-[var(--border)] bg-[var(--surface)]/5 text-[var(--text)] hover:border-[var(--sale)]/60 hover:bg-[var(--sale)] hover:text-white'
      : 'border-[var(--border)] bg-[var(--surface)]/70 text-[var(--text)] hover:border-[var(--sale)]/60 hover:bg-[var(--sale)] hover:text-white'

  return (
    <div className="flex flex-wrap gap-3">
      {LINKS.map(({ label, handle, href, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${label} — ${handle}`}
          className={`group inline-flex items-center gap-3 rounded-full border px-4 py-2.5 text-sm font-medium shadow-soft backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:shadow-lift ${base}`}
        >
          <Icon className="h-5 w-5 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" />
          <span>{label}</span>
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">↗</span>
        </a>
      ))}
    </div>
  )
}