import Button from '../components/Button'

export default function Landing({ onGetStarted, onRegister }) {
  return (
    <div className="min-h-[calc(100vh-12rem)] flex flex-col items-center justify-center text-center px-4 animate-fade-in">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4">
          Manage your workforce with
          <span className="block text-primary-600 mt-2">HRMS Lite</span>
        </h1>
        <p className="text-lg text-slate-600 mb-8">
          A lightweight Human Resource Management System for employee records and attendance tracking.
          Simple, clean, and built for teams.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button size="lg" onClick={onGetStarted}>Get Started</Button>
          <Button size="lg" variant="secondary" onClick={onRegister}>Register</Button>
        </div>
      </div>
    </div>
  )
}
