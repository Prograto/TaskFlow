import { format, formatDistanceToNow, isPast, isWithinInterval, addHours } from 'date-fns'
import {
  MdCheckCircleOutline,
  MdErrorOutline,
  MdInfoOutline,
  MdWarningAmber,
} from 'react-icons/md'

export const formatDate = (date) => {
  if (!date) return '—'
  try {
    return format(new Date(date), 'MMM d, yyyy')
  } catch {
    return '—'
  }
}

export const formatDateTime = (date) => {
  if (!date) return '—'
  try {
    return format(new Date(date), 'MMM d, yyyy HH:mm')
  } catch {
    return '—'
  }
}

export const timeAgo = (date) => {
  if (!date) return ''
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true })
  } catch {
    return ''
  }
}

export const isOverdue = (deadline, status) => {
  if (!deadline || status === 'done') return false
  return isPast(new Date(deadline))
}

export const isDueSoon = (deadline, status) => {
  if (!deadline || status === 'done') return false
  const d = new Date(deadline)
  return isWithinInterval(d, { start: new Date(), end: addHours(new Date(), 24) })
}

export const priorityConfig = {
  low: { label: 'Low', className: 'bg-slate-500/20 text-slate-400 border border-slate-500/20' },
  medium: { label: 'Medium', className: 'bg-amber-500/20 text-amber-400 border border-amber-500/20' },
  high: { label: 'High', className: 'bg-red-500/20 text-red-400 border border-red-500/20' },
}

export const statusConfig = {
  todo: { label: 'To Do', className: 'bg-slate-500/20 text-slate-400 border border-slate-500/20' },
  in_progress: { label: 'In Progress', className: 'bg-blue-500/20 text-blue-400 border border-blue-500/20' },
  done: { label: 'Done', className: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' },
}

export const alertTypeConfig = {
  info: { className: 'text-sky-400', bg: 'bg-sky-500/10 border-sky-500/20', Icon: MdInfoOutline },
  warning: { className: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20', Icon: MdWarningAmber },
  critical: { className: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/20', Icon: MdErrorOutline },
  success: { className: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', Icon: MdCheckCircleOutline },
}

export const getInitials = (name) => {
  if (!name) return '?'
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}
