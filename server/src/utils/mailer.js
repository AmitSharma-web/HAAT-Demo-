import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

export async function sendPasswordResetEmail({ to, name, resetUrl }) {
  if (!env.smtp.host) {
    console.log(`\n[auth] Password reset link for ${to}:\n${resetUrl}\n`)
    return { sent: false }
  }

  const transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
  })

  await transporter.sendMail({
    from: env.smtp.from,
    to,
    subject: 'Reset your Haat password',
    text: `Hi ${name},\n\nReset your password with this link (valid for 15 minutes):\n${resetUrl}\n\nIf you didn't ask for this, ignore this email.`,
    html: `<p>Hi ${name},</p><p>Reset your password with this link (valid for 15 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>If you didn't ask for this, ignore this email.</p>`,
  })

  return { sent: true }
}
