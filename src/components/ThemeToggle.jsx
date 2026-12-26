import { useEffect, useLayoutEffect, useState } from 'react'

const STORAGE_KEY = 'theme'

// Three modes, cycled in this order. 'system' follows the OS and is the
// default: it is what a reader gets until they pick, and picking it again is
// how they hand control back. Only 'light' and 'dark' are stored.
const MODES = ['system', 'light', 'dark']

const LABEL = { system: 'system', light: 'light', dark: 'dark' }

function storedMode() {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'light' || v === 'dark' ? v : 'system'
  } catch {
    return 'system'
  }
}

const osTheme = () => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

function apply(mode) {
  const theme = mode === 'system' ? osTheme() : mode
  document.documentElement.dataset.theme = theme
}

export default function ThemeToggle() {
  // Match the static markup first. The inline theme script already set the colours.
  const [mode, setMode] = useState('system')
  useLayoutEffect(() => setMode(storedMode()), [])

  // In system mode, follow the OS live, e.g. when it switches at sunset.
  useEffect(() => {
    if (mode !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const follow = () => apply('system')
    mq.addEventListener('change', follow)
    return () => mq.removeEventListener('change', follow)
  }, [mode])

  const next = MODES[(MODES.indexOf(mode) + 1) % MODES.length]

  const cycle = () => {
    try {
      if (next === 'system') localStorage.removeItem(STORAGE_KEY)
      else localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Storage blocked: the choice still applies for this page view.
    }
    apply(next)
    setMode(next)
  }

  const label = `Theme: ${LABEL[mode]}. Switch to ${LABEL[next]}.`

  return (
    <button type="button" className="theme-toggle" onClick={cycle} aria-label={label} title={label}>
      {/* All three glyphs are stroked at the same weight so the control keeps
          the nav's line weight instead of reading as a filled icon. The glyph
          shows the current mode, not the one a click would switch to. */}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
           strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {mode === 'system' ? (
          <>
            <rect x="2.75" y="3.75" width="18.5" height="12.5" rx="1.75" />
            <path d="M8.5 20.25h7M12 16.25v4" />
          </>
        ) : mode === 'dark' ? (
          <path d="M20.5 14.3A8.3 8.3 0 0 1 9.7 3.5a8.3 8.3 0 1 0 10.8 10.8Z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2.9v2M12 19.1v2M21.1 12h-2M4.9 12h-2M18.4 5.6 17 7M7 17l-1.4 1.4M18.4 18.4 17 17M7 7 5.6 5.6" />
          </>
        )}
      </svg>
    </button>
  )
}
