import { useState, useEffect } from 'react'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Employees from './pages/Employees'
import Attendance from './pages/Attendance'

const APP_PAGES = { employees: Employees, attendance: Attendance, dashboard: Dashboard }

export default function App() {
  const { user, loading } = useAuth()
  const [page, setPage] = useState('home')

  useEffect(() => {
    if (!loading && !user && ['dashboard', 'employees', 'attendance'].includes(page)) {
      setPage('login')
    }
  }, [user, loading, page])

  const handleGetStarted = () => {
    if (user) setPage('dashboard')
    else setPage('login')
  }

  const handleRegister = () => {
    if (user) setPage('dashboard')
    else setPage('register')
  }

  const handleAuthSuccess = () => setPage('dashboard')

  const goHome = () => setPage('home')

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-primary-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (page === 'home') {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="bg-slate-900 text-white shadow-soft">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
            <button
              onClick={goHome}
              className="text-xl font-semibold font-display tracking-tight hover:opacity-90 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 rounded"
            >
              HRMS <span className="text-primary-400">Lite</span>
            </button>
          </div>
        </header>
        <main>
          <Landing onGetStarted={handleGetStarted} onRegister={handleRegister} />
        </main>
        <footer className="bg-slate-100 border-t border-slate-200 py-4 text-center text-sm text-slate-500">
          HRMS Lite &copy; {new Date().getFullYear()} &middot; Internal HR Tool
        </footer>
      </div>
    )
  }

  if (page === 'login' || page === 'register') {
    const AuthPage = page === 'login' ? Login : Register
    return (
      <div className="min-h-screen flex flex-col">
        <header className="bg-slate-900 text-white shadow-soft">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
            <button
              onClick={goHome}
              className="text-xl font-semibold font-display tracking-tight hover:opacity-90 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 rounded"
            >
              HRMS <span className="text-primary-400">Lite</span>
            </button>
          </div>
        </header>
        <main>
          <AuthPage
            onSuccess={handleAuthSuccess}
            onSwitchToLogin={() => setPage('login')}
            onSwitchToRegister={() => setPage('register')}
          />
        </main>
        <footer className="bg-slate-100 border-t border-slate-200 py-4 text-center text-sm text-slate-500">
          HRMS Lite &copy; {new Date().getFullYear()}
        </footer>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-primary-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  const PageComponent = APP_PAGES[page] || Dashboard
  return (
    <Layout page={page} onNavigate={setPage} onHomeClick={goHome}>
      <PageComponent />
    </Layout>
  )
}
