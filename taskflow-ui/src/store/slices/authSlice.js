import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import client, { tokenStore, refreshTokenStore } from '../../api/client'

// ── Async Thunks ──────────────────────────────────────────────────────────
export const login = createAsyncThunk(
  'auth/login',
  async ({ username, password }, { rejectWithValue }) => {
    try {
      const { data } = await client.post('/auth/login', { username, password })
      // Store tokens in memory — not localStorage
      tokenStore.set(data.accessToken)
      refreshTokenStore.set(data.refreshToken)
      return data.user
    } catch (err) {
      return rejectWithValue(err.response?.data?.message ?? 'Login failed')
    }
  }
)

export const fetchMe = createAsyncThunk(
  'auth/fetchMe',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await client.get('/auth/me')
      return data
    } catch {
      return rejectWithValue('Session expired')
    }
  }
)

export const logout = createAsyncThunk('auth/logout', async () => {
  tokenStore.clear()
  refreshTokenStore.clear()
  // With real Keycloak: redirect to /realms/{realm}/protocol/openid-connect/logout
})

// ── Slice ─────────────────────────────────────────────────────────────────
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user:    null,
    status:  'idle',   // idle | loading | succeeded | failed
    error:   null,
  },
  reducers: {
    clearError: (state) => { state.error = null },
  },
  extraReducers: (builder) => {
    builder
      // login
      .addCase(login.pending,    (state) => { state.status = 'loading'; state.error = null })
      .addCase(login.fulfilled,  (state, { payload }) => { state.status = 'succeeded'; state.user = payload })
      .addCase(login.rejected,   (state, { payload }) => { state.status = 'failed'; state.error = payload })
      // fetchMe
      .addCase(fetchMe.fulfilled, (state, { payload }) => { state.user = payload; state.status = 'succeeded' })
      .addCase(fetchMe.rejected,  (state) => { state.user = null; state.status = 'idle' })
      // logout
      .addCase(logout.fulfilled, (state) => { state.user = null; state.status = 'idle' })
  },
})

export const { clearError } = authSlice.actions

// ── Selectors ─────────────────────────────────────────────────────────────
export const selectUser        = (s) => s.auth.user
export const selectIsLoggedIn  = (s) => !!s.auth.user
export const selectAuthStatus  = (s) => s.auth.status
export const selectAuthError   = (s) => s.auth.error
export const selectIsAdmin     = (s) => s.auth.user?.roles?.includes('ADMIN') ?? false

export default authSlice.reducer