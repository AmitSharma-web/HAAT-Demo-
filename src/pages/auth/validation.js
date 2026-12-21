export function passwordStrength(password) {
  let score = 0
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  const levels = [
    { label: 'Too short', color: 'bg-[var(--sale)]' },
    { label: 'Weak', color: 'bg-[var(--sale)]' },
    { label: 'Okay', color: 'bg-[var(--type-accent)]' },
    { label: 'Good', color: 'bg-[var(--type-accent)]' },
    { label: 'Strong', color: 'bg-[var(--success)]' },
    { label: 'Excellent', color: 'bg-[var(--success)]' },
  ]

  return { score, ...levels[Math.min(score, levels.length - 1)] }
}

export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim())

export const isPhone = (value) => {
  const cleaned = String(value).trim().replace(/[\s()-]/g, '')
  return /^\+?\d{7,15}$/.test(cleaned)
}

export function validatePassword(value) {
  if (value.length < 8) return 'Use at least 8 characters.'
  if (!/[a-z]/.test(value)) return 'Add a lowercase letter.'
  if (!/[A-Z]/.test(value)) return 'Add an uppercase letter.'
  if (!/\d/.test(value)) return 'Add a number.'
  return ''
}
