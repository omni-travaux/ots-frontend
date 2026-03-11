import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { notificationApi } from '@services/api/notificationApi'
import type { NotificationState } from './notification.types'

const initialState: NotificationState = {
  items: [],
  unreadCount: 0,
  loading: false,
  error: null,
  pagination: { page: 0, total: 0, pages: 0 },
}

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const fetchNotifications = createAsyncThunk(
  'notifications/fetchAll',
  async ({ page = 0, size = 20 }: { page?: number; size?: number } = {}) => {
    const res = await notificationApi.getNotifications(page, size)
    return { data: res.content, total: res.totalElements, pages: res.totalPages, page }
  },
)

export const fetchUnreadCount = createAsyncThunk('notifications/fetchUnreadCount', async () => {
  const res = await notificationApi.getUnreadCount()
  return res.unreadCount
})

export const markNotificationRead = createAsyncThunk(
  'notifications/markRead',
  async (id: number) => {
    const res = await notificationApi.markAsRead(id)
    return res
  },
)

export const markAllNotificationsRead = createAsyncThunk(
  'notifications/markAllRead',
  async () => {
    await notificationApi.markAllAsRead()
  },
)

// ─── Slice ────────────────────────────────────────────────────────────────────

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      // fetchNotifications
      .addCase(fetchNotifications.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload.data
        state.pagination = {
          page: action.payload.page,
          total: action.payload.total,
          pages: action.payload.pages,
        }
        state.unreadCount = action.payload.data.filter(n => !n.isRead).length
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message ?? 'Erreur'
      })

      // fetchUnreadCount
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload
      })

      // markNotificationRead
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const idx = state.items.findIndex(n => n.id === action.payload.id)
        if (idx !== -1) {
          state.items[idx] = action.payload
          state.unreadCount = Math.max(0, state.unreadCount - 1)
        }
      })

      // markAllNotificationsRead
      .addCase(markAllNotificationsRead.fulfilled, state => {
        state.items = state.items.map(n => ({ ...n, isRead: true }))
        state.unreadCount = 0
      })
  },
})

export const notificationReducer = notificationSlice.reducer
