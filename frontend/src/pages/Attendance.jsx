import { useState, useEffect } from 'react'
import { employeesApi, attendanceApi } from '../api'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import Select from '../components/Select'
import Input from '../components/Input'

const STATUS_OPTIONS = [{ value: 'Present', label: 'Present' }, { value: 'Absent', label: 'Absent' }]

export default function Attendance() {
  const [employees, setEmployees] = useState([])
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    employee_id: '',
    date: new Date().toISOString().slice(0, 10),
    status: 'Present',
  })
  const [formError, setFormError] = useState(null)
  const [submitLoading, setSubmitLoading] = useState(false)
  const [filterEmployee, setFilterEmployee] = useState('')
  const [filterFrom, setFilterFrom] = useState('')
  const [filterTo, setFilterTo] = useState('')
  const [employeeSummary, setEmployeeSummary] = useState(null)

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {
        employeeId: filterEmployee || undefined,
        fromDate: filterFrom || undefined,
        toDate: filterTo || undefined,
      }
      const [emps, recs, summ] = await Promise.all([
        employeesApi.getAll(),
        attendanceApi.getAll(params),
        filterEmployee ? attendanceApi.getSummary({ employeeId: filterEmployee, ...params }) : Promise.resolve([]),
      ])
      setEmployees(emps)
      setRecords(recs)
      setEmployeeSummary(filterEmployee && summ?.[0] ? summ[0] : null)
    } catch (e) {
      setError(e.data?.detail || e.message || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [filterEmployee, filterFrom, filterTo])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError(null)
    setSubmitLoading(true)
    try {
      await attendanceApi.mark(form.employee_id, { date: form.date, status: form.status })
      setForm({ employee_id: '', date: new Date().toISOString().slice(0, 10), status: 'Present' })
      setModalOpen(false)
      loadData()
    } catch (e) {
      const detail = Array.isArray(e.data?.detail) ? e.data.detail.map((x) => x.msg).join(', ') : e.data?.detail || e.message
      setFormError(detail)
    } finally {
      setSubmitLoading(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-semibold text-slate-900">Attendance</h1>
        <Button onClick={() => { setModalOpen(true); setFormError(null); setForm({ employee_id: '', date: new Date().toISOString().slice(0, 10), status: 'Present' }); }}>
          Mark Attendance
        </Button>
      </div>
      {error && (
        <div className="p-4 rounded-lg bg-red-50 text-red-700 text-sm" role="alert">{error}</div>
      )}
      <Card title="Filters">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Select
            label="Employee"
            value={filterEmployee}
            onChange={(e) => setFilterEmployee(e.target.value)}
            options={[{ value: '', label: 'All employees' }, ...employees.map((e) => ({ value: e.employee_id, label: e.full_name }))]}
          />
          <Input
            label="From Date"
            type="date"
            value={filterFrom}
            onChange={(e) => setFilterFrom(e.target.value)}
          />
          <Input
            label="To Date"
            type="date"
            value={filterTo}
            onChange={(e) => setFilterTo(e.target.value)}
          />
        </div>
        {(filterEmployee || filterFrom || filterTo) && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => { setFilterEmployee(''); setFilterFrom(''); setFilterTo(''); }}>
              Clear filters
            </Button>
            {employeeSummary && (
              <span className="text-sm text-slate-600">
                <strong>{employeeSummary.full_name}</strong>: {employeeSummary.present_days} present, {employeeSummary.absent_days ?? 0} absent ({employeeSummary.total_records} total)
              </span>
            )}
          </div>
        )}
      </Card>
      <Card title="Attendance Records">
        {loading ? (
          <div className="flex justify-center py-12">
            <svg className="animate-spin h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <p className="font-medium">No attendance records</p>
            <p className="text-sm mt-1">Mark attendance to see records here.</p>
            <Button className="mt-4" onClick={() => setModalOpen(true)}>Mark Attendance</Button>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <table className="w-full text-sm min-w-[400px]">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 font-medium text-slate-600">Date</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-600">Employee</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-600">ID</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4">{r.date}</td>
                    <td className="py-3 px-4 font-medium">{r.employee_name}</td>
                    <td className="py-3 px-4 text-slate-600">{r.employee_emp_id}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${r.status === 'Present' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Mark Attendance">
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm" role="alert">{formError}</div>
          )}
          <Select
            label="Employee"
            required
            value={form.employee_id}
            onChange={(e) => setForm((f) => ({ ...f, employee_id: e.target.value }))}
            options={[{ value: '', label: 'Select employee' }, ...employees.map((e) => ({ value: e.employee_id, label: `${e.full_name} (${e.employee_id})` }))]}
          />
          <Input
            label="Date"
            type="date"
            required
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          />
          <Select
            label="Status"
            required
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            options={STATUS_OPTIONS}
          />
          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={submitLoading}>Mark Attendance</Button>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
