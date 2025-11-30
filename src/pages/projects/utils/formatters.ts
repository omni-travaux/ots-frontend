import { type ProjectStatus } from '@redux/features/project/project.types'

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  ['DRAFT']: 'Brouillon',
  ['IN_PROGRESS']: 'En cours',
  ['COMPLETED']: 'Terminé',
  ['ON_HOLD']: 'En attente',
  ['CANCELLED']: 'Annulé',
}

export const PROJECT_STATUS_COLORS: Record<ProjectStatus, string> = {
  ['DRAFT']: 'default',
  ['IN_PROGRESS']: 'processing',
  ['COMPLETED']: 'success',
  ['ON_HOLD']: 'warning',
  ['CANCELLED']: 'error',
}

export const PROJECT_STATUS_OPTIONS = [
  { label: 'Brouillon', value: 'DRAFT' },
  { label: 'En cours', value: 'IN_PROGRESS' },
  { label: 'Terminé', value: 'COMPLETED' },
  { label: 'En attente', value: 'ON_HOLD' },
  { label: 'Annulé', value: 'CANCELLED' },
]

export function formatCurrency(amount: number | null | undefined): string {
  if (!amount) return '—'
  return new Intl.NumberFormat('fr-MA', {
    style: 'currency',
    currency: 'MAD',
    minimumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return '—'
  return new Date(dateString).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function getStatusColor(status: ProjectStatus): string {
  return PROJECT_STATUS_COLORS[status]
}

export function getStatusLabel(status: ProjectStatus): string {
  return PROJECT_STATUS_LABELS[status]
}

export function calculateProjectDuration(
  startDate: string | null | undefined,
  endDate: string | null | undefined
): string {
  if (!startDate || !endDate) return '—'

  const start = new Date(startDate)
  const end = new Date(endDate)
  const diffTime = Math.abs(end.getTime() - start.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 30) return `${diffDays} jours`
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} mois`
  return `${Math.floor(diffDays / 365)} ans`
}

export function isProjectOverdue(
  endDate: string | null | undefined,
  status: ProjectStatus
): boolean {
  if (!endDate || status === 'COMPLETED' || status === 'CANCELLED') return false
  return new Date(endDate) < new Date()
}
