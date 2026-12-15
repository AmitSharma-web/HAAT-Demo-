import { useEffect, useState } from 'react'

const prefersReduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Typewriter({
  words,
  typeSpeed = 65,
  deleteSpeed = 35,
  holdTime = 1100,
  textClassName = 'type-ink',
  caretClassName = 'bg-[var(--type-accent)]',
}) {
  const [wordIndex, setWordIndex] = useState(0)
  const [text, setText] = useState(words[0])
  const [deleting, setDeleting] = useState(false)

  // Reserve the widest word up front. The visible text is layered on top of a
  // hidden sizer in the same grid cell, so the headline keeps one fixed width
  // and never reflows (or wraps) while the letters type in and out.
  const longest = words.reduce(
    (widest, word) => (word.length > widest.length ? word : widest),
    '',
  )

  useEffect(() => {
    if (prefersReduced()) return undefined

    const current = words[wordIndex % words.length]
    let timeout

    if (!deleting && text === current) {
      timeout = window.setTimeout(() => setDeleting(true), holdTime)
    } else if (deleting && text === '') {
      timeout = window.setTimeout(() => {
        setDeleting(false)
        setWordIndex((index) => (index + 1) % words.length)
      }, deleteSpeed)
    } else if (deleting) {
      timeout = window.setTimeout(
        () => setText(current.slice(0, text.length - 1)),
        deleteSpeed,
      )
    } else {
      timeout = window.setTimeout(
        () => setText(current.slice(0, text.length + 1)),
        typeSpeed,
      )
    }

    return () => window.clearTimeout(timeout)
  }, [text, deleting, wordIndex, words, typeSpeed, deleteSpeed, holdTime])

  return (
    <span className={`typewriter type-glow ${textClassName}`}>
      <span className="typewriter__sizer" aria-hidden="true">
        {longest}
        <span className="typewriter__caret-space" />
      </span>
      <span className="typewriter__text">
        {text}
        <span
          className={`ml-1 inline-block h-[0.85em] w-[3px] translate-y-[2px] animate-caret rounded-full ${caretClassName}`}
        />
      </span>
    </span>
  )
}
