import { useState, useEffect } from 'react'
import { employeesApi, attendanceApi } from '../api'
import Card from '../components/Card'
import Button from '../components/Button'
import Input from '../components/Input'

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [stats, setStats] = useState({ employees: 0, attendance: 0, presentToday: 0, absentToday: 0 })
  const [summary, setSummary] = useState([])
  const [summaryFrom, setSummaryFrom] = useState('')
  const [summaryTo, setSummaryTo] = useState('')

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const summaryParams = {}
        if (summaryFrom) summaryParams.fromDate = summaryFrom
        if (summaryTo) summaryParams.toDate = summaryTo
        const [employees, attendance, summ] = await Promise.all([
          employeesApi.getAll(),
          attendanceApi.getAll(),
          attendanceApi.getSummary(summaryParams),
        ])
        const today = new Date().toISOString().slice(0, 10)
        const presentToday = attendance.filter(
          (a) => a.date === today && a.status === 'Present'
        ).length
        const absentToday = attendance.filter(
          (a) => a.date === today && a.status === 'Absent'
        ).length
        setStats({
          employees: employees.length,
          attendance: attendance.length,
          presentToday,
          absentToday,
        })
        setSummary(summ.filter((s) => s.total_records > 0))
      } catch (e) {
        setError(e.message || 'Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [summaryFrom, summaryTo])

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex-1 h-28 bg-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="h-64 bg-slate-200 rounded-xl animate-pulse" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <Card>
          <div className="text-center py-8 text-red-600" role="alert">
            <p>{error}</p>
            <p className="text-sm text-slate-500 mt-2">Ensure the backend is running on port 8000.</p>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="!p-0">
          <div className="p-6">
            <p className="text-sm font-medium text-slate-500">Total Employees</p>
            <p className="text-3xl font-bold text-primary-600 mt-1">{stats.employees}</p>
          </div>
        </Card>
        <Card className="!p-0">
          <div className="p-6">
            <p className="text-sm font-medium text-slate-500">Attendance Records</p>
            <p className="text-3xl font-bold text-slate-800 mt-1">{stats.attendance}</p>
          </div>
        </Card>
        <Card className="!p-0">
          <div className="p-6">
            <p className="text-sm font-medium text-slate-500">Present Today</p>
            <p className="text-3xl font-bold text-green-600 mt-1">{stats.presentToday}</p>
          </div>
        </Card>
        <Card className="!p-0">
          <div className="p-6">
            <p className="text-sm font-medium text-slate-500">Absent Today</p>
            <p className="text-3xl font-bold text-amber-600 mt-1">{stats.absentToday}</p>
          </div>
        </Card>
      </div>
      <Card title="Attendance Summary">
        <div className="mb-4 flex flex-col sm:flex-row gap-4 sm:items-end">
          <Input
            label="From Date"
            type="date"
            value={summaryFrom}
            onChange={(e) => setSummaryFrom(e.target.value)}
          />
          <Input
            label="To Date"
            type="date"
            value={summaryTo}
            onChange={(e) => setSummaryTo(e.target.value)}
          />
          <Button variant="ghost" size="sm" onClick={() => { setSummaryFrom(''); setSummaryTo(''); }}>
            Clear dates
          </Button>
        </div>
        {summary.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <p>No attendance records yet.</p>
            <p className="text-sm mt-1">Mark attendance in the Attendance tab.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-2 px-3 font-medium text-slate-600">Employee</th>
                  <th className="text-left py-2 px-3 font-medium text-slate-600">ID</th>
                  <th className="text-right py-2 px-3 font-medium text-slate-600">Present</th>
                  <th className="text-right py-2 px-3 font-medium text-slate-600">Absent</th>
                  <th className="text-right py-2 px-3 font-medium text-slate-600">Total</th>
                </tr>
              </thead>
              <tbody>
                {summary.map((s) => (
                  <tr key={s.employee_id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-3 font-medium">{s.full_name}</td>
                    <td className="py-3 px-3 text-slate-600">{s.employee_id}</td>
                    <td className="py-3 px-3 text-right text-green-600 font-medium">{s.present_days}</td>
                    <td className="py-3 px-3 text-right text-amber-600">{s.absent_days ?? 0}</td>
                    <td className="py-3 px-3 text-right text-slate-600">{s.total_records}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
