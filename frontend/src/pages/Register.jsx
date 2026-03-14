import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import Button from '../components/Button'
import Input from '../components/Input'

export default function Register({ onSuccess, onSwitchToLogin }) {
  const { register: doRegister } = useAuth()
  const [form, setForm] = useState({ email: '', password: '', full_name: '' })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await doRegister(form)
      onSuccess?.()
    } catch (e) {
      if (e.name === 'AbortError') {
        setError('Request timed out. Is the backend running on port 8000?')
      } else if (e.message === 'Failed to fetch') {
        setError('Could not reach server. Start the backend: uvicorn main:app --port 8000')
      } else {
        setError(e.data?.detail || e.message || 'Registration failed')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-12rem)] flex flex-col items-center justify-center px-4 animate-fade-in">
      <div className="w-full max-w-sm bg-white rounded-xl shadow-soft border border-slate-100 p-8">
        <h2 className="text-xl font-semibold text-slate-900 text-center mb-2">Create an account</h2>
        <p className="text-sm text-slate-500 text-center mb-6">Register to access HRMS Lite</p>
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm" role="alert">{error}</div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            type="text"
            required
            value={form.full_name}
            onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
            placeholder="John Doe"
          />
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
            minLength={6}
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            placeholder="Min 6 characters"
          />
          <Button type="submit" className="w-full" loading={loading}>Register</Button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="text-primary-600 font-medium hover:underline"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  )
}
