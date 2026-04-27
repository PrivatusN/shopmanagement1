'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

type User = {
  id: string
  username: string
  role: string
  active: boolean
}

type FormState = {
  id?: string
  username: string
  password: string
  role: string
  active: boolean
}

const emptyForm: FormState = {
  username: '',
  password: '',
  role: 'CASHIER',
  active: true,
}

export default function EmployeesPage() {
  const { data: session } = useSession()
  const [users, setUsers] = useState<User[]>([])
  const [form, setForm] = useState<FormState>(emptyForm)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)

  const isAdmin = session?.user?.role === 'ADMIN'
  const isManager = session?.user?.role === 'MANAGER'
  const canView = isAdmin || isManager

  if (!canView) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-500">You do not have permission to view this page.</p>
      </div>
    )
  }

  const loadUsers = async () => {
    try {
      const res = await fetch('/api/protected/users')
      if (!res.ok) {
        const err = await res.json()
        toast.error(err?.error || 'Failed to load users')
        return
      }
      const data = await res.json()
      setUsers(data)
    } catch (error) {
      toast.error('Failed to load users')
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  const openCreate = () => {
    setForm(emptyForm)
    setShowForm(true)
  }

  const openEdit = (user: User) => {
    setForm({
      id: user.id,
      username: user.username,
      password: '',
      role: user.role,
      active: user.active,
    })
    setShowForm(true)
  }

  const save = async () => {
    if (!form.username || (!form.id && !form.password)) {
      toast.error('Username and password are required')
      return
    }
    setLoading(true)
    try {
      const method = form.id ? 'PUT' : 'POST'
      const res = await fetch('/api/protected/users', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        try {
          const err = await res.json()
          toast.error(err?.error || 'Failed')
        } catch {
          toast.error('Failed')
        }
        return
      }
      toast.success('Saved')
      setShowForm(false)
      loadUsers()
    } finally {
      setLoading(false)
    }
  }

  const deactivate = async (id: string) => {
    const res = await fetch(`/api/protected/users?id=${id}`, { method: 'DELETE' })
    if (!res.ok) {
      try {
        const err = await res.json()
        toast.error(err?.error || 'Failed')
      } catch {
        toast.error('Failed')
      }
      return
    }
    toast.success('Deactivated')
    loadUsers()
  }

  return (
    <div>
      <header className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Employees</h1>
          <p className="text-sm text-gray-600">Create and manage employee accounts and roles.</p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={openCreate}
            className="rounded bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Add employee
          </button>
        )}
      </header>

      <div className="mt-6 rounded border bg-white p-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b">
              <tr>
                <th className="px-3 py-2">Username</th>
                <th className="px-3 py-2">Role</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-3 py-2">{user.username}</td>
                  <td className="px-3 py-2">{user.role}</td>
                  <td className="px-3 py-2">{user.active ? 'Active' : 'Inactive'}</td>
                  <td className="px-3 py-2">
                    {isAdmin && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(user)}
                          className="rounded bg-indigo-600 px-3 py-1 text-sm font-semibold text-white hover:bg-indigo-500"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deactivate(user.id)}
                          className="rounded bg-red-600 px-3 py-1 text-sm font-semibold text-white hover:bg-red-500"
                        >
                          Deactivate
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded bg-white p-6 shadow-lg">
            <h2 className="text-xl font-semibold text-gray-900">
              {form.id ? 'Edit employee' : 'New employee'}
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Username</label>
                <input
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  className="mt-1 w-full rounded border px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="mt-1 w-full rounded border px-3 py-2"
                  placeholder={form.id ? 'Leave blank to keep current password' : ''}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="mt-1 w-full rounded border px-3 py-2"
                >
                  <option value="ADMIN">Admin</option>
                  <option value="MANAGER">Manager</option>
                  <option value="CASHIER">Cashier</option>
                </select>
              </div>
              {form.id && (
                <div className="flex items-center gap-2">
                  <input
                    id="active"
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                    className="h-4 w-4"
                  />
                  <label htmlFor="active" className="text-sm text-gray-700">
                    Active
                  </label>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={save}
                disabled={loading}
                className="rounded bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                {loading ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
