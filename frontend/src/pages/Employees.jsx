import { useState, useEffect } from 'react'
import { employeesApi } from '../api'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import Input from '../components/Input'

export default function Employees() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [form, setForm] = useState({ employee_id: '', full_name: '', email: '', department: '' })
  const [formError, setFormError] = useState(null)
  const [submitLoading, setSubmitLoading] = useState(false)

  const loadEmployees = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await employeesApi.getAll()
      setEmployees(data)
    } catch (e) {
      setError(e.data?.detail || e.message || 'Failed to load employees')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEmployees()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError(null)
    setSubmitLoading(true)
    try {
      await employeesApi.create(form)
      setForm({ employee_id: '', full_name: '', email: '', department: '' })
      setModalOpen(false)
      loadEmployees()
    } catch (e) {
      const detail = Array.isArray(e.data?.detail) ? e.data.detail.map((x) => x.msg).join(', ') : e.data?.detail || e.message
      setFormError(detail)
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleDelete = async (emp) => {
    setDeleteConfirm(null)
    try {
      await employeesApi.delete(emp.employee_id)
      loadEmployees()
    } catch (e) {
      setError(e.data?.detail || e.message || 'Failed to delete')
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-semibold text-slate-900">Employees</h1>
        <Button onClick={() => { setModalOpen(true); setFormError(null); setForm({ employee_id: '', full_name: '', email: '', department: '' }); }}>
          Add Employee
        </Button>
      </div>
      {error && (
        <div className="p-4 rounded-lg bg-red-50 text-red-700 text-sm" role="alert">
          {error}
        </div>
      )}
      <Card>
        {loading ? (
          <div className="flex justify-center py-12">
            <svg className="animate-spin h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        ) : employees.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <p className="font-medium">No employees yet</p>
            <p className="text-sm mt-1">Add your first employee to get started.</p>
            <Button className="mt-4" onClick={() => setModalOpen(true)}>Add Employee</Button>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <table className="w-full text-sm min-w-[500px]">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 font-medium text-slate-600">ID</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-600">Name</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-600 hidden sm:table-cell">Email</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-600">Department</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium">{emp.employee_id}</td>
                    <td className="py-3 px-4">{emp.full_name}</td>
                    <td className="py-3 px-4 text-slate-600 hidden sm:table-cell">{emp.email}</td>
                    <td className="py-3 px-4 text-slate-600">{emp.department}</td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setDeleteConfirm(emp)}
                        aria-label={`Delete ${emp.full_name}`}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Employee">
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm" role="alert">{formError}</div>
          )}
          <Input
            label="Employee ID"
            required
            value={form.employee_id}
            onChange={(e) => setForm((f) => ({ ...f, employee_id: e.target.value }))}
            placeholder="e.g. EMP001"
            autoComplete="off"
          />
          <Input
            label="Full Name"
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
            placeholder="john@company.com"
          />
          <Input
            label="Department"
            required
            value={form.department}
            onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
            placeholder="e.g. Engineering"
          />
          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={submitLoading}>Add Employee</Button>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Employee">
        {deleteConfirm && (
          <div className="space-y-4">
            <p>
              Are you sure you want to delete <strong>{deleteConfirm.full_name}</strong> ({deleteConfirm.employee_id})?
              This will also remove all attendance records.
            </p>
            <div className="flex gap-3">
              <Button variant="danger" onClick={() => handleDelete(deleteConfirm)}>Delete</Button>
              <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
