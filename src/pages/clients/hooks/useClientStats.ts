/**
 * Custom hook for client statistics
 */

import { useMemo } from 'react'
import type { Contact } from '@redux/features/client'
import { calculateContactsByType, calculateCompleteContacts } from '../utils/calculations'

export function useClientStats(contacts: Contact[]) {
  const stats = useMemo(() => {
    const total = contacts.length
    const byType = calculateContactsByType(contacts)
    const complete = calculateCompleteContacts(contacts)
    
    // Calculate by source
    const bySource: Record<string, number> = {}
    contacts.forEach(contact => {
      const source = contact.source ?? 'other'
      bySource[source] = (bySource[source] ?? 0) + 1
    })

    // Recent contacts (last 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const recentCount = contacts.filter(
      contact => new Date(contact.created_at) >= thirtyDaysAgo
    ).length

    return {
      total,
      withCompany: byType.withCompany,
      individual: byType.individual,
      complete,
      completePercentage: total > 0 ? Math.round((complete / total) * 100) : 0,
      bySource,
      recentCount,
    }
  }, [contacts])

  return stats
}
