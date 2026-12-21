import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'

/** False until the API says SMS is set up, so nobody is offered a dead end. */
export default function useSmsAvailable() {
  const [available, setAvailable] = useState(false)

  useEffect(() => {
    let active = true
    api
      .smtpStatus()
      .then((status) => active && setAvailable(Boolean(status.smsConfigured)))
      .catch(() => {
        /* email stays available */
      })
    return () => {
      active = false
    }
  }, [])

  return available
}
