import type { ProjectRequest } from '@redux/features/project/project.types'

export function validateProjectData(data: Partial<ProjectRequest>): string[] {
  const errors: string[] = []

  if (!data.name || data.name.trim().length === 0) {
    errors.push('Le nom du projet est requis')
  }

  if (data.name && data.name.length > 200) {
    errors.push('Le nom du projet ne peut pas dépasser 200 caractères')
  }

  if (!data.clientId) {
    errors.push('Le client est requis')
  }

  if (data.budget && data.budget < 0) {
    errors.push('Le budget ne peut pas être négatif')
  }

  if (data.startDate && data.expectedEndDate) {
    const start = new Date(data.startDate)
    const end = new Date(data.expectedEndDate)
    if (end < start) {
      errors.push('La date de fin doit être postérieure à la date de début')
    }
  }

  return errors
}

export function isProjectDataComplete(data: Partial<ProjectRequest>): boolean {
  return !!(
    data.name &&
    data.clientId &&
    data.status
  )
}
