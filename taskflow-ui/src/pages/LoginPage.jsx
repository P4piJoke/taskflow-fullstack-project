import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function LoginPage() {
  const { login, isLoggedIn, status, error } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })

  // Redirect if already authenticated
  useEffect(() => { if (isLoggedIn) navigate('/dashboard') }, [isLoggedIn])

  const handleSubmit = (e) => {
    e.preventDefault()
    login(form.username, form.password)
  }

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }))

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f9fafb' }}>
      <div style={{ background: '#fff', padding: 40, borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.1)', width: 360 }}>

        <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 700, color: '#111827' }}>⚡ TaskFlow</h1>
        <p style={{ margin: '0 0 28px', color: '#6b7280', fontSize: 14 }}>Sign in to your workspace</p>

        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '10px 14px', borderRadius: 8, marginBottom: 20, fontSize: 14 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label style={labelStyle}>Username</label>
          <input
            type="text" value={form.username} onChange={set('username')}
            placeholder="admin / alice / bob"
            style={inputStyle} required autoFocus
          />

          <label style={labelStyle}>Password</label>
          <input
            type="password" value={form.password} onChange={set('password')}
            placeholder="••••••••"
            style={inputStyle} required
          />

          <button
            type="submit"
            disabled={status === 'loading'}
            style={{ ...btnStyle, opacity: status === 'loading' ? 0.7 : 1 }}
          >
            {status === 'loading' ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        {/* Demo credentials hint */}
        <div style={{ marginTop: 24, padding: 14, background: '#f9fafb', borderRadius: 8, fontSize: 12, color: '#6b7280', lineHeight: 1.8 }}>
          <strong>Demo accounts:</strong><br />
          admin / admin123 (ADMIN)<br />
          alice / alice123 (USER)<br />
          bob / bob123 (USER)
        </div>
      </div>
    </div>
  )
}

const labelStyle = { display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }
const inputStyle = { display: 'block', width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, marginBottom: 16, boxSizing: 'border-box', outline: 'none' }
const btnStyle   = { display: 'block', width: '100%', padding: '11px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer' }