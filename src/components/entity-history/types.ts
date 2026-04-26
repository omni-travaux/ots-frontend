export interface EntityHistoryEntry {
  id: number
  eventDate: string
  eventType?: string | null
  oldStatus?: string | null
  newStatus?: string | null
  comment?: string | null
  createdBy?: string | null
}
