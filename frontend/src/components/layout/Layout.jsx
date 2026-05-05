import Sidebar from './Sidebar'
import Topbar from './Topbar'
import { useWebSocket } from '../../hooks/useWebSocket'

export default function Layout({ children, title = 'Team Task Manager' }) {
  useWebSocket()

  return (
    <div className="app-shell">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/2 top-[-8rem] h-72 w-[42rem] -translate-x-1/2 rounded-full bg-[var(--glow-1)] blur-3xl" />
        <div className="absolute bottom-0 right-[-6rem] h-72 w-72 rounded-full bg-[var(--glow-2)] blur-3xl" />
      </div>
      <Sidebar />
      <Topbar title={title} />
      <main className="ml-56 pt-14 min-h-screen">
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
