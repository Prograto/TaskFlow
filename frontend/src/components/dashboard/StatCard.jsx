export default function StatCard({ label, value, Icon, color = 'indigo', sub }) {
  const colors = {
    indigo: 'bg-[rgba(108,140,255,0.12)] text-[var(--accent)] border-[rgba(108,140,255,0.24)]',
    emerald: 'bg-[rgba(45,212,191,0.12)] text-[#2dd4bf] border-[rgba(45,212,191,0.24)]',
    amber: 'bg-[rgba(251,191,36,0.12)] text-[#f59e0b] border-[rgba(251,191,36,0.24)]',
    red: 'bg-[rgba(248,113,113,0.12)] text-[#fb7185] border-[rgba(248,113,113,0.24)]',
    blue: 'bg-[rgba(56,189,248,0.12)] text-[#38bdf8] border-[rgba(56,189,248,0.24)]',
    slate: 'bg-[rgba(148,163,184,0.12)] text-[var(--muted)] border-[rgba(148,163,184,0.24)]',
  }
  return (
    <div className="card p-5 flex items-start gap-4">
      <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center flex-shrink-0 ${colors[color]}`}>
        {Icon && <Icon className="h-5 w-5" />}
      </div>
      <div>
        <p className="text-xs text-[var(--muted)] mb-0.5">{label}</p>
        <p className="text-2xl font-bold text-[var(--text)] leading-none">{value}</p>
        {sub && <p className="text-xs text-[var(--muted)] mt-1">{sub}</p>}
      </div>
    </div>
  )
}
