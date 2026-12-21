import Icon from '../../components/Icon.jsx'

const CHANNELS = [
  { id: 'email', label: 'Email', icon: 'mail' },
  { id: 'phone', label: 'Mobile', icon: 'phone' },
]

export default function ChannelPicker({ value, onChange, label = 'Where should we send the code?' }) {
  return (
    <div role="group" aria-label={label} className="relative grid grid-cols-2 rounded-xl bg-[var(--surface-2)] p-1">
      <span
        aria-hidden="true"
        className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-[var(--feature)] transition-transform duration-300 ease-out ${
          value === 'phone' ? 'translate-x-full' : ''
        }`}
      />
      {CHANNELS.map((channel) => (
        <button
          key={channel.id}
          type="button"
          aria-pressed={value === channel.id}
          onClick={() => value !== channel.id && onChange(channel.id)}
          className={`relative flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-colors ${
            value === channel.id ? 'text-white' : 'text-[var(--muted)] hover:text-[var(--text)]'
          }`}
        >
          <Icon name={channel.icon} className="h-4 w-4" />
          {channel.label}
        </button>
      ))}
    </div>
  )
}
