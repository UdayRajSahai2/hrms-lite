import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import Button from '../components/Button'
import Input from '../components/Input'

export default function Login({ onSuccess, onSwitchToRegister }) {
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(form)
      onSuccess?.()
    } catch (e) {
      if (e.name === 'AbortError') {
        setError('Request timed out. Is the backend running on port 8000?')
      } else if (e.message === 'Failed to fetch') {
        setError('Could not reach server. Start the backend: uvicorn main:app --port 8000')
      } else {
        setError(e.data?.detail || e.message || 'Login failed')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-12rem)] flex flex-col items-center justify-center px-4 animate-fade-in">
      <div className="w-full max-w-sm bg-white rounded-xl shadow-soft border border-slate-100 p-8">
        <h2 className="text-xl font-semibold text-slate-900 text-center mb-2">Sign in</h2>
        <p className="text-sm text-slate-500 text-center mb-6">Enter your credentials to continue</p>
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm" role="alert">{error}</div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            placeholder="you@company.com"
          />
          <Input
            label="Password"
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            placeholder="Your password"
          />
          <Button type="submit" className="w-full" loading={loading}>Sign in</Button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-600">
          Don&apos;t have an account?{' '}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="text-primary-600 font-medium hover:underline"
          >
            Register
          </button>
        </p>
      </div>
    </div>
  )
}
