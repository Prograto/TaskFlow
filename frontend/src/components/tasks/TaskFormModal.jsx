import { useState, useEffect } from 'react'
import Modal from '../common/Modal'

export default function TaskFormModal({ open, onClose, onSubmit, projects, users, initialTask, initialProjectId }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    deadline: '',
    assigned_to: '',
    project_id: initialProjectId || '',
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (initialTask) {
      setForm({
        title: initialTask.title || '',
        description: initialTask.description || '',
        status: initialTask.status || 'todo',
        priority: initialTask.priority || 'medium',
        deadline: initialTask.deadline ? initialTask.deadline.split('T')[0] : '',
        assigned_to: initialTask.assigned_to || '',
        project_id: initialTask.project_id || '',
      })
    } else {
      setForm(f => ({
        ...f,
        title: '', description: '', status: 'todo', priority: 'medium',
        deadline: '', assigned_to: '', project_id: initialProjectId || f.project_id,
      }))
    }
  }, [initialTask, initialProjectId, open])

  const handle = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = { ...form }
      if (payload.deadline) payload.deadline = new Date(payload.deadline).toISOString()
      else delete payload.deadline
      if (!payload.assigned_to) delete payload.assigned_to
      await onSubmit(payload)
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={initialTask ? 'Edit Task' : 'Create Task'}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Title *</label>
          <input className="input" value={form.title} onChange={handle('title')} placeholder="Task title" required />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea className="input resize-none" rows={3} value={form.description} onChange={handle('description')} placeholder="Optional description" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={handle('status')}>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div>
            <label className="label">Priority</label>
            <select className="input" value={form.priority} onChange={handle('priority')}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Deadline</label>
            <input type="date" className="input" value={form.deadline} onChange={handle('deadline')} />
          </div>
          <div>
            <label className="label">Assigned To</label>
            <select className="input" value={form.assigned_to} onChange={handle('assigned_to')}>
              <option value="">Unassigned</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Project *</label>
          <select className="input" value={form.project_id} onChange={handle('project_id')} required>
            <option value="">Select project</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving…' : initialTask ? 'Update Task' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
