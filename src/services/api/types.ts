export interface PageResponse<T> {
  content: T[]
  pageable: {
    pageNumber: number
    pageSize: number
    sort: {
      sorted: boolean
      unsorted: boolean
      empty: boolean
    }
    offset: number
    paged: boolean
    unpaged: boolean
  }
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
  size: number
  number: number
  numberOfElements: number
  empty: boolean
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
