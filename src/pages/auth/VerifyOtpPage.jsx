import { useEffect, useState } from 'react'
import Icon from '../../components/Icon.jsx'
import { useAuth } from '../../context/useAuth.js'
import AuthShell from './AuthShell.jsx'
import ChannelPicker from './ChannelPicker.jsx'
import OtpInput from './OtpInput.jsx'
import { Alert, Field, SubmitButton } from './fields.jsx'
import useSmsAvailable from './useSmsAvailable.js'
import { isEmail, isPhone } from './validation.js'

const DEFAULT_COOLDOWN = 30

function VerifyOtpPage({ onNavigate }) {
  const { user, pendingVerification: pending, sendOtp, verifyOtp } = useAuth()
  const smsAvailable = useSmsAvailable()
  const alreadySent = Boolean(pending?.delivered)

  const [channel, setChannel] = useState(pending?.channel || 'email')
  const [target, setTarget] = useState(pending?.target || '')
  const [sent, setSent] = useState(alreadySent ? pending : null)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(alreadySent ? '' : pending?.message || '')
  const [result, setResult] = useState(null)
  const [sending, setSending] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [cooldown, setCooldown] = useState(alreadySent ? DEFAULT_COOLDOWN : 0)

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = window.setTimeout(() => setCooldown((seconds) => seconds - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  useEffect(() => {
    if (!result?.loggedIn) return undefined
    const timer = window.setTimeout(() => onNavigate('home'), 1600)
    return () => window.clearTimeout(timer)
  }, [result, onNavigate])

  const switchChannel = (next) => {
    setChannel(next)
    setTarget((next === 'email' ? user?.email : user?.phone) || '')
    setError('')
    setNotice('')
    setCooldown(0)
  }

  const requestCode = async (event) => {
    event?.preventDefault()
    if (channel === 'email' && !isEmail(target)) return setError('Enter a valid email address.')
    if (channel === 'phone' && !isPhone(target)) return setError('Enter a valid mobile number, like 98765 43210.')

    setSending(true)
    setError('')
    setNotice('')
    try {
      const data = await sendOtp({
        channel,
        target: target.trim(),
        purpose: user ? 'verify' : 'login',
      })
      setSent(data)
      setCode('')
      setCooldown(data.resendInSeconds ?? DEFAULT_COOLDOWN)
    } catch (requestError) {
      if (sent) setError(requestError.message)
      else setNotice(requestError.message)
    } finally {
      setSending(false)
    }
  }

  const submitCode = async (value) => {
    if (verifying) return
    if (value.length !== 6) {
      setError('Enter all 6 digits.')
      return
    }
    setVerifying(true)
    setError('')
    try {
      setResult(
        await verifyOtp({
          channel: sent.channel,
          target: sent.target,
          code: value,
          purpose: user ? 'verify' : 'login',
        }),
      )
    } catch (requestError) {
      setError(requestError.message)
      setCode('')
    } finally {
      setVerifying(false)
    }
  }

  if (result) {
    return (
      <AuthShell title={result.loggedIn ? 'You’re in.' : 'Verified.'} subtitle={result.message}>
        <span className="pop-in flex h-20 w-20 items-center justify-center rounded-3xl bg-[var(--success)] text-[var(--bg)]">
          <Icon name="check" className="draw-check h-10 w-10" />
        </span>
        <button
          type="button"
          onClick={() => onNavigate(result.loggedIn ? 'home' : 'login')}
          className="btn btn-primary mt-8 w-full"
        >
          {result.loggedIn ? 'Start shopping' : 'Sign in'}
        </button>
      </AuthShell>
    )
  }

  if (sent) {
    return (
      <AuthShell
        title="Enter your code."
        subtitle={
          <>
            Sent to <strong className="break-all text-[var(--text)]">{sent.target}</strong>. It works for{' '}
            {sent.expiresInMinutes ?? 10} minutes.{' '}
            <button
              type="button"
              onClick={() => {
                setTarget(sent.target)
                setSent(null)
                setCode('')
                setError('')
              }}
              className="font-semibold text-[var(--accent)] hover:underline"
            >
              Change
            </button>
          </>
        }
      >
        <form
          onSubmit={(event) => {
            event.preventDefault()
            submitCode(code)
          }}
          noValidate
          className="space-y-5"
        >
          <OtpInput
            id="otp-code"
            value={code}
            onChange={(value) => {
              setCode(value)
              setError('')
            }}
            onComplete={submitCode}
            error={error}
            readOnly={verifying}
          />

          <SubmitButton loading={verifying}>{verifying ? 'Checking…' : 'Verify'}</SubmitButton>

          <p className="text-center text-sm text-[var(--muted)]">
            Didn’t get it?{' '}
            <button
              type="button"
              onClick={requestCode}
              disabled={cooldown > 0 || sending}
              className="font-semibold text-[var(--accent)] hover:underline disabled:cursor-not-allowed disabled:text-[var(--muted)] disabled:no-underline"
            >
              {sending ? 'Sending…' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Send a new code'}
            </button>
            {sent.channel === 'email' && ' Check your spam folder too.'}
          </p>
        </form>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title={user ? 'Verify it’s you.' : 'Sign in with a code.'}
      subtitle="We’ll send you a 6-digit code. No password needed."
      footer={
        <button
          type="button"
          onClick={() => onNavigate(user ? 'home' : 'login')}
          className="font-semibold text-[var(--accent)] hover:underline"
        >
          {user ? 'Back to Haat' : 'Use my password instead'}
        </button>
      }
    >
      <form onSubmit={requestCode} noValidate className="space-y-5">
        {(smsAvailable || channel === 'phone') && <ChannelPicker value={channel} onChange={switchChannel} />}
        <Alert>{notice}</Alert>
        <Field
          key={channel}
          id="otp-target"
          label={channel === 'email' ? 'Email address' : 'Mobile number'}
          type={channel === 'email' ? 'email' : 'tel'}
          value={target}
          onChange={(event) => {
            setTarget(event.target.value)
            setError('')
            setNotice('')
          }}
          placeholder={channel === 'email' ? 'you@gmail.com' : '98765 43210'}
          autoComplete={channel === 'email' ? 'email' : 'tel'}
          error={error}
        />
        <SubmitButton loading={sending}>{sending ? 'Sending…' : 'Send code'}</SubmitButton>
      </form>
    </AuthShell>
  )
}

export default VerifyOtpPage
