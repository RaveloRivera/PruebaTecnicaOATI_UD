import { Link, Outlet } from 'react-router-dom'
import { Trophy, Users, CalendarDays, LogIn, LogOut, Sun, Moon } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { useTheme } from '@/features/theme/useTheme'

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400 focus-visible:rounded-sm'

export function AppLayout() {
  const { isAuthenticated, username, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="min-h-screen text-surface-100">
      <nav className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-surface-800/80 bg-surface-950/85 px-4 py-3 shadow-[0_4px_30px_-12px_rgba(16,185,129,0.25)] backdrop-blur-md sm:px-6 sm:py-4">
        <div className="flex items-center gap-3 sm:gap-6">
          <Link to="/standings" className={`flex items-center gap-2 ${focusRing}`}>
            <Trophy className="h-5 w-5 text-gold-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.5)]" />
            <span className="hidden font-display text-lg font-bold tracking-wide text-surface-50 sm:inline">
              CUADRANGULAR<span className="text-brand-400">API</span>
            </span>
          </Link>
          <Link
            to="/standings"
            className={`flex items-center gap-1.5 text-sm font-medium text-surface-300 hover:text-brand-400 ${focusRing}`}
          >
            <Trophy className="h-4 w-4" />
            <span className="hidden sm:inline">Tabla de posiciones</span>
          </Link>
          <Link
            to="/teams"
            className={`flex items-center gap-1.5 text-sm font-medium text-surface-300 hover:text-brand-400 ${focusRing}`}
          >
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Equipos</span>
          </Link>
          <Link
            to="/matches"
            className={`flex items-center gap-1.5 text-sm font-medium text-surface-300 hover:text-brand-400 ${focusRing}`}
          >
            <CalendarDays className="h-4 w-4" />
            <span className="hidden sm:inline">Partidos</span>
          </Link>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className={`flex items-center justify-center rounded-md p-1.5 text-surface-300 hover:bg-surface-800 hover:text-surface-100 ${focusRing}`}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {isAuthenticated ? (
            <button
              onClick={logout}
              className={`flex items-center gap-1.5 text-surface-300 hover:text-red-400 ${focusRing}`}
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Salir ({username})</span>
            </button>
          ) : (
            <Link
              to="/login"
              className={`flex items-center gap-1.5 font-medium text-brand-400 hover:text-brand-300 ${focusRing}`}
            >
              <LogIn className="h-4 w-4" />
              <span className="hidden sm:inline">Ingresar</span>
            </Link>
          )}
        </div>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
