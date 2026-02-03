export interface PageResponse<T> {
  content: T[]
  size: number
  number: number
  totalElements: number
  totalPages: number
  empty: boolean
  first: boolean
  last: boolean
  numberOfElements: number
  pageable?: {
    pageNumber: number
    pageSize: number
    sort?: {
      empty: boolean
      sorted: boolean
      unsorted: boolean
    }
    offset: number
  }
  sort?: {
    empty: boolean
    sorted: boolean
    unsorted: boolean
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
