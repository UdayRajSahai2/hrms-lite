const API_BASE = import.meta.env.VITE_API_URL || '/api'
const TIMEOUT_MS = 15000

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS)
  const res = await fetch(url, {
    signal: controller.signal,
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  clearTimeout(timeout)
  const text = await res.text()
  let data
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = null
  }
  if (!res.ok) {
    const err = new Error(data?.detail || data?.message || res.statusText)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

export const authApi = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
}

export const employeesApi = {
  getAll: () => request('/employees'),
  create: (body) => request('/employees', { method: 'POST', body: JSON.stringify(body) }),
  get: (id) => request(`/employees/${id}`),
  delete: (id) => request(`/employees/${id}`, { method: 'DELETE' }),
}

export const attendanceApi = {
  getAll: (params = {}) => {
    const q = new URLSearchParams()
    if (params.employeeId) q.set('employee_id', params.employeeId)
    if (params.fromDate) q.set('fromDate', params.fromDate)
    if (params.toDate) q.set('toDate', params.toDate)
    const query = q.toString()
    return request(`/attendance${query ? `?${query}` : ''}`)
  },
  mark: (employeeId, body) =>
    request(`/attendance/${employeeId}`, { method: 'POST', body: JSON.stringify(body) }),
  getSummary: (params = {}) => {
    const q = new URLSearchParams()
    if (params.employeeId) q.set('employee_id', params.employeeId)
    if (params.fromDate) q.set('fromDate', params.fromDate)
    if (params.toDate) q.set('toDate', params.toDate)
    const query = q.toString()
    return request(`/attendance/summary${query ? `?${query}` : ''}`)
  },
}
