import { useMemo } from 'react'
import type { Client } from '@redux/features/client'
import { calculateClientsByType, calculateCompleteClients } from '@pages/clients'

export function useClientStats(clients: Client[]) {
  const stats = useMemo(() => {
    const total = clients.length
    const byType = calculateClientsByType(clients)
    const complete = calculateCompleteClients(clients)

    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const recentCount = clients.filter(
      client => new Date(client.createdAt ?? '') >= thirtyDaysAgo
    ).length

    return {
      total,
      withCompany: byType.withCompany,
      individual: byType.individual,
      complete,
      completePercentage: total > 0 ? Math.round((complete / total) * 100) : 0,
      recentCount,
    }
  }, [clients])

  return stats
}
