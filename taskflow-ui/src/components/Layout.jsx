import { useEffect } from 'react'
import { Navigate, useLocation, Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectIsLoggedIn, selectUser, selectIsAdmin } from '../store/slices/authSlice'
import { useAuth } from '../hooks/useAuth'

// ── ProtectedRoute ────────────────────────────────────────────────────────
export function ProtectedRoute({ adminOnly = false }) {
  const isLoggedIn = useSelector(selectIsLoggedIn)
  const isAdmin    = useSelector(selectIsAdmin)
  const location   = useLocation()

  if (!isLoggedIn) {
    // Preserve intended URL for post-login redirect
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

// ── Layout ────────────────────────────────────────────────────────────────
export function Layout() {
  const user    = useSelector(selectUser)
  const isAdmin = useSelector(selectIsAdmin)
  const { logout } = useAuth()

  // Listen for forced logout from axios interceptor
  useEffect(() => {
    const handler = () => logout()
    window.addEventListener('auth:logout', handler)
    return () => window.removeEventListener('auth:logout', handler)
  }, [])

  const navStyle = ({ isActive }) => ({
    fontWeight: isActive ? 'bold' : 'normal',
    color: isActive ? '#4f46e5' : '#374151',
    textDecoration: 'none',
    padding: '6px 12px',
    borderRadius: 6,
    background: isActive ? '#eef2ff' : 'transparent',
  })

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'system-ui, sans-serif' }}>
      {/* Navbar */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e7eb', padding: '12px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontWeight: 700, fontSize: 18, color: '#4f46e5', marginRight: 24 }}>⚡ TaskFlow</span>
        <NavLink to="/dashboard" style={navStyle}>Dashboard</NavLink>
        <NavLink to="/projects"  style={navStyle}>Projects</NavLink>
        <NavLink to="/my-tasks"  style={navStyle}>My Tasks</NavLink>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
          {isAdmin && <span style={{ background: '#4f46e5', color: '#fff', fontSize: 11, padding: '2px 8px', borderRadius: 99 }}>ADMIN</span>}
          <span style={{ color: '#6b7280', fontSize: 14 }}>{user?.username}</span>
          <button
            onClick={logout}
            style={{ padding: '6px 14px', border: '1px solid #e5e7eb', borderRadius: 6, cursor: 'pointer', background: '#fff', fontSize: 14 }}
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Page content */}
      <main style={{ flex: 1, padding: 32, maxWidth: 1100, margin: '0 auto', width: '100%' }}>
        <Outlet />
      </main>
    </div>
  )
}