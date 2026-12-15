import { ZodError } from 'zod'

export function notFound(req, res) {
  res.status(404).json({ message: `Not found: ${req.method} ${req.originalUrl}` })
}

export function errorHandler(error, _req, res, _next) {
  if (error instanceof ZodError) {
    const first = error.issues?.[0]
    return res.status(400).json({
      message: first?.message || 'Please check the form and try again.',
      issues: error.issues,
    })
  }

  if (error?.code === 11000) {
    return res.status(409).json({ message: 'That email is already registered.' })
  }

  const status = error.status || 500
  if (status >= 500) console.error('[error]', error)
  res.status(status).json({ message: error.message || 'Something went wrong.' })
}
