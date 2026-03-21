import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios'
import { humanizeError } from '@/hooks/useApiError'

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
    // 401 → clear token and redirect; return immediately so nothing else runs
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      localStorage.removeItem('auth_token')
      window.location.href = '/login'
      return Promise.reject(new Error('Session expirée. Veuillez vous reconnecter.'))
    }

    if (import.meta.env.DEV) {
      console.error('[API Error]', error)
    }

    // All other errors get a human-readable French message
    return Promise.reject(new Error(humanizeError(error)))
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
