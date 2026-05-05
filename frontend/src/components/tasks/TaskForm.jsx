import { useState, useEffect } from 'react'
import Modal from '../common/Modal'
import { tasksAPI, projectsAPI, usersAPI } from '../../api/client'
import toast from 'react-hot-toast'

const defaultForm = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  deadline: '',
  assigned_to: '',
  project_id: '',
}

export default function TaskForm({ open, onClose, task = null, prefillProjectId = '', onSuccess }) {
  const [form, setForm] = useState(defaultForm)
  const [projects, setProjects] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      projectsAPI.list().then(r => setProjects(r.data)).catch(() => {})
      usersAPI.list().then(r => setUsers(r.data)).catch(() => {})
    }
  }, [open])

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'todo',
        priority: task.priority || 'medium',
        deadline: task.deadline ? task.deadline.split('T')[0] : '',
        assigned_to: task.assigned_to || '',
        project_id: task.project_id || '',
      })
    } else {
      setForm({ ...defaultForm, project_id: prefillProjectId || '' })
    }
  }, [task, open, prefillProjectId])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return toast.error('Title is required')
    if (!form.project_id) return toast.error('Project is required')
    setLoading(true)
    try {
      const payload = {
        ...form,
        deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
        assigned_to: form.assigned_to || null,
      }
      if (task) {
        await tasksAPI.update(task.id, payload)
        toast.success('Task updated')
      } else {
        await tasksAPI.create(payload)
        toast.success('Task created')
      }
      onSuccess?.()
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to save task')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={task ? 'Edit Task' : 'Create Task'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Title *</label>
          <input className="input" placeholder="Task title..." value={form.title} onChange={e => set('title', e.target.value)} />
        </div>

        <div>
          <label className="label">Description</label>
          <textarea
            className="input resize-none"
            rows={3}
            placeholder="Optional description..."
            value={form.description}
            onChange={e => set('description', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Project *</label>
            <select className="input" value={form.project_id} onChange={e => set('project_id', e.target.value)}>
              <option value="">Select project...</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Assign To</label>
            <select className="input" value={form.assigned_to} onChange={e => set('assigned_to', e.target.value)}>
              <option value="">Unassigned</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div>
            <label className="label">Priority</label>
            <select className="input" value={form.priority} onChange={e => set('priority', e.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="label">Deadline</label>
            <input type="date" className="input" value={form.deadline} onChange={e => set('deadline', e.target.value)} />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Saving...' : task ? 'Update Task' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
