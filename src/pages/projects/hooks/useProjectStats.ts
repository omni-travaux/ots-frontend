import { useMemo } from 'react'
import type { Project } from '@redux/features/project'

export function useProjectStats(projects: Project[]) {
  return useMemo(() => {
    const stats = {
      total: projects.length,
      draft: 0,
      inProgress: 0,
      completed: 0,
      onHold: 0,
      cancelled: 0,
      totalBudget: 0,
      averageBudget: 0,
    }

    projects.forEach(project => {
      switch (project.status) {
        case 'DRAFT':
          stats.draft++
          break
        case 'IN_PROGRESS':
          stats.inProgress++
          break
        case 'COMPLETED':
          stats.completed++
          break
        case 'ON_HOLD':
          stats.onHold++
          break
        case 'CANCELLED':
          stats.cancelled++
          break
      }

      if (project.budget) {
        stats.totalBudget += project.budget
      }
    })

    stats.averageBudget = stats.total > 0 ? stats.totalBudget / stats.total : 0

    return stats
  }, [projects])
}
