/**
 * App-wide default primary (teal) — one source of truth for:
 * - `switcherServices` initial state & `--primary-rgb` on `<html>`
 * - First-paint CSS (`erp-global-polish` overrides Vyzor :root)
 * - Ant Design `ConfigProvider` initial color
 * - Theme reset actions when clearing stored primary
 */
export const DEFAULT_PRIMARY_RGB = '4, 118, 141' as const

/** Hex for 4,118,141 — used as Ant Design initial `colorPrimary` before `data$` runs */
export const DEFAULT_PRIMARY_HEX = '#04768d' as const
