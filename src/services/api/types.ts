export interface PageResponse<T> {
  content: T[]
  page: {
    size: number
    number: number
    totalElements: number
    totalPages: number
  }
}

export interface ApiErrorResponse {
  error: string
  timestamp?: string
  path?: string
  status?: number
}

export interface ApiResponse<T> {
  data: T
  message?: string
  timestamp?: string
}
