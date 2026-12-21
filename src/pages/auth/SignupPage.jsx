import { useEffect, useState } from 'react'
import { useAuth } from '../../context/useAuth.js'
import AuthShell from './AuthShell.jsx'
import {
  Alert,
  Field,
  PasswordField,
  StrengthMeter,
  SubmitButton,
} from './fields.jsx'
import { isEmail, isPhone, validatePassword } from './validation.js'

function SignupPage({ onNavigate }) {
  const { signupSendOtp, signup } = useAuth()
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
    agree: false,
  })
  const [otp, setOtp] = useState('')
  const [otpStage, setOtpStage] = useState(null)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = window.setTimeout(() => setCooldown((prev) => prev - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }))
    setErrors((current) => ({ ...current, [key]: '' }))
    setServerError('')
  }

  const validateDetails = () => {
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Please enter your name.'
    if (!isEmail(form.email)) next.email = 'Enter a valid Gmail or email address.'
    if (form.phone.trim() && !isPhone(form.phone)) next.phone = 'Enter a valid mobile number.'
    const passwordError = validatePassword(form.password)
    if (passwordError) next.password = passwordError
    if (form.password !== form.confirm) next.confirm = 'Passwords do not match.'
    if (!form.agree) next.agree = 'Please accept the terms to continue.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const sendVerificationOtp = async (event) => {
    event?.preventDefault()
    if (!validateDetails()) return

    setSubmitting(true)
    setServerError('')
    try {
      const data = await signupSendOtp({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        password: form.password,
        verifyChannel: 'email',
      })
      setOtpStage(data)
      setCooldown(30)
    } catch (error) {
      setServerError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  const submitCreateAccount = async (event) => {
    event.preventDefault()
    const cleanOtp = otp.trim()
    if (!/^\d{6}$/.test(cleanOtp)) {
      setErrors((current) => ({ ...current, otp: 'Enter the 6-digit OTP code.' }))
      return
    }

    setSubmitting(true)
    setServerError('')
    try {
      await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        password: form.password,
        verifyChannel: 'email',
        otp: cleanOtp,
      })
      onNavigate('home')
    } catch (error) {
      setServerError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Join the good things"
      title={
        <>
          Make yourself at home<span className="text-[var(--type-accent)]">.</span>
        </>
      }
      subtitle={
        otpStage
          ? `Enter the 6-digit OTP sent to ${form.email.trim()} to verify your Gmail and sign in.`
          : 'Enter your details and verify your Gmail with an OTP to create your account.'
      }
      footer={
        <p className="text-[var(--muted)]">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="font-semibold text-[var(--accent)] hover:underline"
          >
            Sign in
          </button>
        </p>
      }
    >
      {otpStage ? (
        <form onSubmit={submitCreateAccount} noValidate className="space-y-4">
          <Alert>{serverError}</Alert>
          <Alert tone="success">{otpStage.message}</Alert>

          <Field
            id="signup-otp"
            label="6-digit Gmail OTP"
            inputMode="numeric"
            maxLength={6}
            value={otp}
            onChange={(event) => {
              setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))
              setErrors((current) => ({ ...current, otp: '' }))
              setServerError('')
            }}
            placeholder="123456"
            autoComplete="one-time-code"
            error={errors.otp}
          />

          <SubmitButton loading={submitting}>
            {submitting ? 'Creating account…' : 'Verify OTP & Create Account'}
          </SubmitButton>

          <div className="flex items-center justify-between pt-1 text-xs text-[var(--muted)]">
            <button
              type="button"
              onClick={() => {
                setOtpStage(null)
                setOtp('')
                setServerError('')
              }}
              className="font-medium hover:text-[var(--text)] hover:underline"
            >
              ← Edit details
            </button>
            <button
              type="button"
              disabled={cooldown > 0 || submitting}
              onClick={sendVerificationOtp}
              className="font-semibold text-[var(--accent)] hover:underline disabled:opacity-50"
            >
              {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={sendVerificationOtp} noValidate className="space-y-4">
          <Alert>{serverError}</Alert>

          <Field
            id="signup-name"
            label="Full name"
            value={form.name}
            onChange={update('name')}
            placeholder="Aarav Sharma"
            autoComplete="name"
            error={errors.name}
          />

          <Field
            id="signup-email"
            label="Gmail / Email"
            type="email"
            value={form.email}
            onChange={update('email')}
            placeholder="you@gmail.com"
            autoComplete="email"
            error={errors.email}
          />

          <Field
            id="signup-phone"
            label="Mobile number (optional)"
            type="tel"
            value={form.phone}
            onChange={update('phone')}
            placeholder="+919876543210"
            autoComplete="tel"
            error={errors.phone}
          />

          <div>
            <PasswordField
              id="signup-password"
              label="Password"
              value={form.password}
              onChange={update('password')}
              error={errors.password}
              autoComplete="new-password"
              placeholder="At least 8 characters"
            />
            <StrengthMeter password={form.password} />
          </div>

          <PasswordField
            id="signup-confirm"
            label="Confirm password"
            value={form.confirm}
            onChange={update('confirm')}
            error={errors.confirm}
            autoComplete="new-password"
          />

          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-[var(--muted)]">
            <input
              type="checkbox"
              checked={form.agree}
              onChange={(event) => {
                setForm((current) => ({ ...current, agree: event.target.checked }))
                setErrors((current) => ({ ...current, agree: '' }))
              }}
              className="mt-0.5 h-4 w-4 rounded border-[var(--border)] accent-[var(--btn)]"
            />
            <span>
              I agree to the <span className="font-medium text-[var(--text)]">Terms of Service</span> and{' '}
              <span className="font-medium text-[var(--text)]">Privacy Policy</span>.
            </span>
          </label>
          {errors.agree && <p className="text-xs text-[var(--sale)]">{errors.agree}</p>}

          <SubmitButton loading={submitting}>
            {submitting ? 'Sending Gmail OTP…' : 'Continue & Send Gmail OTP'}
          </SubmitButton>
        </form>
      )}
    </AuthShell>
  )
}

export default SignupPage
