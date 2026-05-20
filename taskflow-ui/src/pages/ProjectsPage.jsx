import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProjects, createProject, deleteProject, selectProjects, selectProjectsStatus } from '../store/slices/projectsAndTasksSlice'
import { selectIsAdmin } from '../store/slices/authSlice'

export default function ProjectsPage() {
  const dispatch   = useDispatch()
  const projects   = useSelector(selectProjects)
  const status     = useSelector(selectProjectsStatus)
  const isAdmin    = useSelector(selectIsAdmin)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState({ name: '', description: '' })

  useEffect(() => { dispatch(fetchProjects()) }, [dispatch])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    await dispatch(createProject(form))
    setForm({ name: '', description: '' })
    setShowForm(false)
  }

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete project "${name}"? This also deletes all tasks.`)) {
      dispatch(deleteProject(id))
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={heading}>Projects</h2>
        <button onClick={() => setShowForm(v => !v)} style={primaryBtn}>
          {showForm ? 'Cancel' : '+ New Project'}
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <form onSubmit={handleCreate} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24, marginBottom: 24 }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 600 }}>Create Project</h3>
          <input
            value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
            placeholder="Project name *" style={inputStyle} required
          />
          <input
            value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            placeholder="Description (optional)" style={inputStyle}
          />
          <button type="submit" style={primaryBtn}>Create</button>
        </form>
      )}

      {status === 'loading' && <p style={{ color: '#6b7280' }}>Loading…</p>}

      {/* Project grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {projects.map(p => {
          const progress = p.totalTasks > 0 ? Math.round((p.doneTasks / p.totalTasks) * 100) : 0
          return (
            <div key={p.id} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Link to={`/projects/${p.id}`} style={{ fontSize: 16, fontWeight: 600, color: '#111827', textDecoration: 'none' }}>
                  {p.name}
                </Link>
                <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 99, background: p.status === 'ACTIVE' ? '#ecfdf5' : '#f3f4f6', color: p.status === 'ACTIVE' ? '#059669' : '#6b7280', fontWeight: 600 }}>
                  {p.status}
                </span>
              </div>

              <p style={{ fontSize: 13, color: '#6b7280', margin: '8px 0 16px', minHeight: 36 }}>{p.description}</p>

              <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 10 }}>
                {p.doneTasks} / {p.totalTasks} tasks done · {p.memberIds?.length ?? 0} members
              </div>

              <div style={{ background: '#f3f4f6', borderRadius: 99, height: 6 }}>
                <div style={{ background: '#4f46e5', borderRadius: 99, height: 6, width: `${progress}%` }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
                <Link to={`/projects/${p.id}`} style={{ fontSize: 13, color: '#4f46e5', textDecoration: 'none' }}>
                  Open →
                </Link>
                {isAdmin && (
                  <button onClick={() => handleDelete(p.id, p.name)}
                    style={{ fontSize: 12, color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer' }}>
                    Delete
                  </button>
                )}
              </div>
            </div>
          )
        })}

        {projects.length === 0 && status !== 'loading' && (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 60, color: '#9ca3af' }}>
            No projects yet. Create one to get started!
          </div>
        )}
      </div>
    </div>
  )
}

const heading    = { fontSize: 22, fontWeight: 700, color: '#111827', margin: 0 }
const primaryBtn = { padding: '9px 18px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }
const inputStyle = { display: 'block', width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, marginBottom: 12, boxSizing: 'border-box' }