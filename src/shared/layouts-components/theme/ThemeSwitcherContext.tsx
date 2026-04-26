import React, { createContext, useCallback, use, useMemo, useState } from 'react'
import Switcher from '../switcher/switcher'

interface ThemeSwitcherContextValue {
  openThemeSwitcher: () => void
  closeThemeSwitcher: () => void
  isOpen: boolean
}

const ThemeSwitcherContext = createContext<ThemeSwitcherContextValue | null>(null)

/**
 * Mounts the Vyzor theme Switcher once and exposes open/close for sidebar, settings, etc.
 * Must be rendered inside {@link Initialload} so {@link Switcher} can read page-loading context.
 */
export function ThemeSwitcherProvider({ children }: { children: React.ReactNode }) {
  const [show, setShow] = useState(false)

  const openThemeSwitcher = useCallback(() => setShow(true), [])
  const closeThemeSwitcher = useCallback(() => setShow(false), [])

  const value = useMemo(
    () => ({
      openThemeSwitcher,
      closeThemeSwitcher,
      isOpen: show,
    }),
    [show, openThemeSwitcher, closeThemeSwitcher]
  )

  return (
    <ThemeSwitcherContext value={value}>
      {children}
      <Switcher show={show} handleClose={closeThemeSwitcher} />
    </ThemeSwitcherContext>
  )
}

export function useThemeSwitcher(): ThemeSwitcherContextValue {
  const ctx = use(ThemeSwitcherContext)
  if (!ctx) {
    throw new Error('useThemeSwitcher must be used within ThemeSwitcherProvider')
  }
  return ctx
}
