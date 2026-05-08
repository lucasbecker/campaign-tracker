import { Outlet, NavLink } from 'react-router-dom'
import { Swords, Settings } from 'lucide-react'
import InstallPrompt from './InstallPrompt'

export default function Layout() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <main className="flex-1 pb-20">
        <Outlet />
      </main>

      <InstallPrompt />

      <nav className="fixed bottom-0 left-0 right-0 bg-zinc-900 border-t border-zinc-800 flex">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center gap-1 py-3 text-xs transition-colors ${
              isActive ? 'text-amber-400' : 'text-zinc-500'
            }`
          }
        >
          <Swords size={20} />
          <span>Campanhas</span>
        </NavLink>
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center gap-1 py-3 text-xs transition-colors ${
              isActive ? 'text-amber-400' : 'text-zinc-500'
            }`
          }
        >
          <Settings size={20} />
          <span>Config</span>
        </NavLink>
      </nav>
    </div>
  )
}
