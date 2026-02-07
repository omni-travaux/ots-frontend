import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api/v1'
const API_TIMEOUT = 30000

const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

axiosInstance.interceptors.request.use(
  config => {
    const token = localStorage.getItem('auth_token')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }

    if (import.meta.env.DEV) {
      console.log(
        `[API Request] ${config.method?.toUpperCase() ?? ''} ${config.url ?? ''}`,
        config.data
      )
    }

    return config
  },
  (error: Error) => {
    console.error('[API Request Error]', error)
    return Promise.reject(error)
  }
)

axiosInstance.interceptors.response.use(
  response => {
    if (import.meta.env.DEV) {
      console.log(
        `[API Response] ${response.config.method?.toUpperCase() ?? ''} ${response.config.url ?? ''}`,
        response.data
      )
    }
    return response
  },
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response) {
      const status = error.response.status
      const message = (error.response.data as { error?: string })?.error ?? error.message

      switch (status) {
        case 401:
          console.error('[API Error] Unauthorized - redirecting to login')

          localStorage.removeItem('auth_token')
          window.location.href = '/login'
          break
        case 403:
          console.error('[API Error] Forbidden - insufficient permissions')
          return Promise.reject(new Error('Accès refusé - vous n\'avez pas les permissions nécessaires'))
        case 404:
          console.error('[API Error] Resource not found')
          break
        case 500:
          console.error('[API Error] Server error')
          break
        default:
          console.error(`[API Error] ${status}:`, message)
      }

      return Promise.reject(new Error(message))
    } else if (axios.isAxiosError(error) && error.request) {
      console.error('[API Error] No response received', error.request)
      return Promise.reject(new Error('Network error - please check your connection'))
    } else {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      console.error('[API Error]', errorMessage)
      return Promise.reject(new Error(errorMessage))
    }
  }
)

export const apiClient = {
  get: <T = unknown>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> =>
    axiosInstance.get<T>(url, config),

  post: <T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> => axiosInstance.post<T>(url, data, config),

  put: <T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> => axiosInstance.put<T>(url, data, config),

  patch: <T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> => axiosInstance.patch<T>(url, data, config),

  delete: <T = unknown>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> =>
    axiosInstance.delete<T>(url, config),
}

export default axiosInstance
