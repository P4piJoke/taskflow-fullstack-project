import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  login as loginAction,
  logout as logoutAction,
  selectUser, selectIsLoggedIn,
  selectAuthStatus, selectAuthError, selectIsAdmin,
} from '../store/slices/authSlice'

/**
 * Encapsulates all auth logic — components never import from store directly.
 * Pattern: custom hook as the single auth API for the entire app.
 *
 * With real Keycloak (keycloak-js):
 *   - login()  → keycloak.login()
 *   - logout() → keycloak.logout({ redirectUri: window.location.origin })
 *   - token    → keycloak.token (auto-refreshed via keycloak.updateToken(30))
 */
export function useAuth() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const user      = useSelector(selectUser)
  const isLoggedIn = useSelector(selectIsLoggedIn)
  const status    = useSelector(selectAuthStatus)
  const error     = useSelector(selectAuthError)
  const isAdmin   = useSelector(selectIsAdmin)

  const login = async (username, password) => {
    const result = await dispatch(loginAction({ username, password }))
    if (loginAction.fulfilled.match(result)) {
      navigate('/dashboard')
    }
  }

  const logout = async () => {
    await dispatch(logoutAction())
    navigate('/login')
  }

  return { user, isLoggedIn, status, error, isAdmin, login, logout }
}