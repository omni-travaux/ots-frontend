/**
 * ERP logo: file in `front-end/public/` (served at site root in dev/build).
 * Change the filename if you add a new asset; optional dark variant can be
 * added later and wired in header/sidebar if needed.
 */
const ERP_LOGO_FILE = 'OTS.jpg'

export function getErpLogoUrl(): string {
  const base = import.meta.env.BASE_URL || '/'
  if (base.endsWith('/')) {
    return `${base}${ERP_LOGO_FILE}`
  }
  return `${base}/${ERP_LOGO_FILE}`
}
