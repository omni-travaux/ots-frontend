import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axiosInstance from '../../../services/api/axiosConfig'
import type {
  CreateUserRequest,
  UpdateUserRequest,
  UserDto,
  UserState,
  UserSummaryDto,
} from './user.types'

const initialState: UserState = {
  items: [],
  currentUser: null,
  me: null,
  loading: false,
  pagination: null,
  error: null,
}

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const fetchUsers = createAsyncThunk(
  'users/fetchAll',
  async (
    params: {
      page?: number
      size?: number
      search?: string
      role?: string
      isActive?: boolean
    } = {}
  ) => {
    const res = await axiosInstance.get('/users', { params: { page: 0, size: 20, ...params } })
    return res.data as {
      content: UserSummaryDto[]
      totalElements: number
      number: number
      size: number
    }
  }
)

export const fetchUserById = createAsyncThunk('users/fetchById', async (id: number) => {
  const res = await axiosInstance.get(`/users/${id}`)
  return res.data as UserDto
})

export const fetchMe = createAsyncThunk('users/fetchMe', async () => {
  const res = await axiosInstance.get('/users/me')
  return res.data as UserDto
})

export const createUser = createAsyncThunk('users/create', async (request: CreateUserRequest) => {
  const res = await axiosInstance.post('/users', request)
  return res.data as UserDto
})

export const updateUser = createAsyncThunk(
  'users/update',
  async ({ id, request }: { id: number; request: UpdateUserRequest }) => {
    const res = await axiosInstance.put(`/users/${id}`, request)
    return res.data as UserDto
  }
)

export const setUserStatus = createAsyncThunk(
  'users/setStatus',
  async ({ id, isActive }: { id: number; isActive: boolean }) => {
    const res = await axiosInstance.patch(`/users/${id}/status`, null, { params: { isActive } })
    return res.data as UserDto
  }
)

export const assignUserRole = createAsyncThunk(
  'users/assignRole',
  async ({ id, role }: { id: number; role: string }) => {
    const res = await axiosInstance.put(`/users/${id}/roles`, { role })
    return res.data as UserDto
  }
)

export const resendUserInvite = createAsyncThunk('users/resendInvite', async (id: number) => {
  await axiosInstance.post(`/users/${id}/resend-invite`)
  return id
})

export const deleteUser = createAsyncThunk('users/delete', async (id: number) => {
  await axiosInstance.delete(`/users/${id}`)
  return id
})

// ─── Slice ────────────────────────────────────────────────────────────────────

const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearCurrentUser(state) {
      state.currentUser = null
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchUsers.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload.content
        state.pagination = {
          total: action.payload.totalElements,
          page: action.payload.number,
          size: action.payload.size,
        }
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message ?? 'Error fetching users'
      })

      .addCase(fetchUserById.fulfilled, (state, action) => {
        state.currentUser = action.payload
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.me = action.payload
      })

      .addCase(createUser.fulfilled, (state, action) => {
        const summary: UserSummaryDto = {
          id: action.payload.id,
          keycloakId: action.payload.keycloakId,
          username: action.payload.username,
          email: action.payload.email,
          firstName: action.payload.firstName,
          lastName: action.payload.lastName,
          fullName: action.payload.fullName,
          phone: action.payload.phone,
          department: action.payload.department,
          avatarUrl: action.payload.avatarUrl,
          role: action.payload.role,
          clientRoles: action.payload.clientRoles,
          isActive: action.payload.isActive,
          createdAt: action.payload.createdAt,
        }
        state.items.unshift(summary)
      })

      .addCase(updateUser.fulfilled, (state, action) => {
        const idx = state.items.findIndex(u => u.id === action.payload.id)
        if (idx !== -1) {
          state.items[idx] = { ...state.items[idx], ...action.payload }
        }
        if (state.currentUser?.id === action.payload.id) state.currentUser = action.payload
      })

      .addCase(setUserStatus.fulfilled, (state, action) => {
        const idx = state.items.findIndex(u => u.id === action.payload.id)
        if (idx !== -1) state.items[idx].isActive = action.payload.isActive
        if (state.currentUser?.id === action.payload.id) state.currentUser = action.payload
      })

      .addCase(assignUserRole.fulfilled, (state, action) => {
        const idx = state.items.findIndex(u => u.id === action.payload.id)
        if (idx !== -1) state.items[idx].role = action.payload.role
        if (state.currentUser?.id === action.payload.id) state.currentUser = action.payload
      })

      .addCase(deleteUser.fulfilled, (state, action) => {
        state.items = state.items.filter(u => u.id !== action.payload)
        if (state.pagination) {
          state.pagination.total = Math.max(0, state.pagination.total - 1)
        }
        if (state.currentUser?.id === action.payload) {
          state.currentUser = null
        }
      })
  },
})

export const { clearCurrentUser } = userSlice.actions
export default userSlice.reducer
