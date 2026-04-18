import axiosInstance from './axiosConfig'
import type {
  NotificationDto,
  NotificationCountDto,
  PaginatedNotifications,
} from '@redux/features/notification/notification.types'

const BASE = '/notifications'

export const notificationApi = {
  getNotifications: async (page = 0, size = 20): Promise<PaginatedNotifications> => {
    const res = await axiosInstance.get<PaginatedNotifications>(BASE, { params: { page, size } })
    return res.data
  },

  getUnreadCount: async (): Promise<NotificationCountDto> => {
    const res = await axiosInstance.get<NotificationCountDto>(`${BASE}/count`)
    return res.data
  },

  markAsRead: async (id: number): Promise<NotificationDto> => {
    const res = await axiosInstance.patch<NotificationDto>(`${BASE}/${id}/read`)
    return res.data
  },

  markAllAsRead: async (): Promise<{ updated: number }> => {
    const res = await axiosInstance.patch<{ updated: number }>(`${BASE}/read-all`)
    return res.data
  },
}
