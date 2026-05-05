import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/layout/Layout'
import Modal from '../components/common/Modal'
import { projectsAPI, usersAPI } from '../api/client'
import useAuthStore from '../store/authStore'
import { timeAgo, getInitials } from '../utils/helpers'
import { MdAdd, MdDelete, MdEdit, MdFolder, MdGroup, MdTaskAlt } from 'react-icons/md'
import toast from 'react-hot-toast'

function ProjectFormModal({ open, onClose, onSubmit, initial }) {
  const [form, setForm] = useState({ name: '', description: '' })
  const [loading, setLoading] = useState(false)
  useEffect(() => { if (open) setForm({ name: initial?.name || '', description: initial?.description || '' }) }, [open, initial])
  const handle = k => e => setForm(f => ({ ...f, [k]: e.target.value }))
  const submit = async e => {
    e.preventDefault(); setLoading(true)
    try { await onSubmit(form); onClose() } finally { setLoading(false) }
  }
  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit Project' : 'New Project'}>
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label">Name *</label><input className="input" value={form.name} onChange={handle('name')} placeholder="Project name" required /></div>
        <div><label className="label">Description</label><textarea className="input resize-none" rows={3} value={form.description} onChange={handle('description')} placeholder="Optional description" /></div>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Saving…' : initial ? 'Update' : 'Create'}</button>
        </div>
      </form>
    </Modal>
  )
}

function AddMemberModal({ open, onClose, project, users, onAdd }) {
  const [userId, setUserId] = useState('')
  const [role, setRole] = useState('member')
  const [loading, setLoading] = useState(false)
  const existingIds = (project?.members || []).map(m => m.user_id)
  const available = users.filter(u => !existingIds.includes(u.id))
  const submit = async e => {
    e.preventDefault(); setLoading(true)
    try { await onAdd(project.id, { user_id: userId, role }); onClose() } finally { setLoading(false) }
  }
  return (
    <Modal open={open} onClose={onClose} title="Add Member">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">User *</label>
          <select className="input" value={userId} onChange={e => setUserId(e.target.value)} required>
            <option value="">Select user</option>
            {available.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
          </select>
        </div>
        <div>
          <label className="label">Role</label>
          <select className="input" value={role} onChange={e => setRole(e.target.value)}>
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={loading || !userId} className="btn-primary">{loading ? 'Adding…' : 'Add Member'}</button>
        </div>
      </form>
    </Modal>
  )
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editProject, setEditProject] = useState(null)
  const [addMemberProject, setAddMemberProject] = useState(null)
  const { user } = useAuthStore()
  const navigate = useNavigate()

  const load = () => {
    Promise.all([projectsAPI.list(), usersAPI.list()])
      .then(([p, u]) => { setProjects(p.data); setUsers(u.data) })
      .catch(() => toast.error('Failed to load projects'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const handleCreate = async (data) => {
    await projectsAPI.create(data).then(r => { setProjects(ps => [r.data, ...ps]); toast.success('Project created') })
  }
  const handleUpdate = async (data) => {
    await projectsAPI.update(editProject.id, data).then(r => { setProjects(ps => ps.map(p => p.id === editProject.id ? r.data : p)); toast.success('Project updated') })
  }
  const handleDelete = async (project) => {
    if (!confirm('Delete this project and all its tasks?')) return
    await projectsAPI.delete(project.id).then(() => { setProjects(ps => ps.filter(p => p.id !== project.id)); toast.success('Project deleted') })
  }
  const handleAddMember = async (id, data) => {
    await projectsAPI.addMember(id, data).then(() => { toast.success('Member added'); load() })
  }

  if (loading) return <Layout title="Projects"><div className="flex items-center justify-center h-64"><div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div></Layout>

  return (
    <Layout title="Projects">
      <div className="max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs text-[var(--muted)]">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-1.5">
            <MdAdd className="h-4 w-4" />
            New Project
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="card p-12 text-center">
            <MdFolder className="mx-auto mb-4 h-10 w-10 text-[var(--accent)]" />
            <p className="text-sm text-[var(--text)] mb-1">No projects yet</p>
            <p className="text-xs text-[var(--muted)] mb-4">Create your first project to get started</p>
            <button onClick={() => setShowForm(true)} className="btn-primary">Create Project</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map(project => (
              <div key={project.id} className="card-hover p-5 flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0 mr-2">
                    <h3 className="text-sm font-semibold text-[var(--text)] truncate">{project.name}</h3>
                    {project.description && <p className="text-xs text-[var(--muted)] mt-0.5 line-clamp-2">{project.description}</p>}
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button onClick={() => { setEditProject(project); setShowForm(true) }} className="w-8 h-8 flex items-center justify-center rounded-xl text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors">
                      <MdEdit className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(project)} className="w-8 h-8 flex items-center justify-center rounded-xl text-[var(--muted)] hover:text-rose-400 hover:bg-rose-500/10 transition-colors">
                      <MdDelete className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-[var(--muted)] mb-4">
                  <span className="flex items-center gap-1">
                    <MdTaskAlt className="h-3.5 w-3.5" />
                    {project.task_count} tasks
                  </span>
                  <span className="flex items-center gap-1">
                    <MdGroup className="h-3.5 w-3.5" />
                    {project.members?.length} member{project.members?.length !== 1 ? 's' : ''}
                  </span>
                  <span className="ml-auto">{timeAgo(project.created_at)}</span>
                </div>

                {/* Members */}
                <div className="flex items-center gap-1.5 mb-4">
                  {project.members?.slice(0, 5).map((m, i) => {
                    const u = users.find(u => u.id === m.user_id)
                    return (
                      <div key={i} title={u?.name} className="w-6 h-6 rounded-full bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] border border-white/10 flex items-center justify-center text-[9px] font-semibold text-white">
                        {getInitials(u?.name || '?')}
                      </div>
                    )
                  })}
                  <button onClick={() => setAddMemberProject(project)} className="w-7 h-7 rounded-full bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:border-[var(--accent)] transition-colors">
                    <MdAdd className="h-4 w-4" />
                  </button>
                </div>

                <button onClick={() => navigate('/tasks?project=' + project.id)} className="mt-auto btn-secondary text-xs w-full">
                  View Tasks →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <ProjectFormModal
        open={showForm}
        onClose={() => { setShowForm(false); setEditProject(null) }}
        onSubmit={editProject ? handleUpdate : handleCreate}
        initial={editProject}
      />
      <AddMemberModal
        open={!!addMemberProject}
        onClose={() => setAddMemberProject(null)}
        project={addMemberProject}
        users={users}
        onAdd={handleAddMember}
      />
    </Layout>
  )
}
