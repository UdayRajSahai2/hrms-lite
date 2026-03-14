import { useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { id: 'employees', label: 'Employees', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },
  { id: 'attendance', label: 'Attendance', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
]

export default function Layout({ children, page, onNavigate, onHomeClick }) {
  const { user, logout } = useAuth()
  useEffect(() => {
    document.title = page === 'dashboard' ? 'HRMS Lite - Dashboard'
      : page === 'employees' ? 'HRMS Lite - Employees'
      : 'HRMS Lite - Attendance'
  }, [page])

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <header className="bg-slate-900 text-white shadow-soft sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={onHomeClick}
              className="text-xl font-semibold font-display tracking-tight hover:opacity-90 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 rounded"
            >
              HRMS <span className="text-primary-400">Lite</span>
            </button>
            <nav className="flex items-center gap-2" role="navigation" aria-label="Main navigation">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`
                    flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400
                    ${page === item.id
                      ? 'bg-primary-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }
                  `}
                  aria-current={page === item.id ? 'page' : undefined}
                >
                  <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                  </svg>
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              ))}
              <div className="flex items-center gap-2 pl-2 border-l border-slate-700">
                <div
                  className="w-9 h-9 rounded-full bg-primary-500 flex items-center justify-center text-white text-sm font-medium shrink-0"
                  title={user?.user?.name || user?.user?.email}
                  aria-hidden
                >
                  {user?.user?.name
                    ?.split(/\s+/)
                    .filter(Boolean)
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2) ||
                    user?.user?.email?.slice(0, 2).toUpperCase() || '?'}
                </div>
                <button
                  onClick={() => { logout(); onHomeClick?.(); }}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                  aria-label="Sign out"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </div>
            </nav>
          </div>
        </div>
      </header>
      <main id="main-content" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8" role="main">
        {children}
      </main>
      <footer className="bg-slate-100 border-t border-slate-200 py-4 text-center text-sm text-slate-500">
        HRMS Lite &copy; {new Date().getFullYear()} &middot; Internal HR Tool
      </footer>
    </div>
  )
}
