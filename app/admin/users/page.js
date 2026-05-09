'use client'

import { useEffect, useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import Badge from '@/components/ui/Badge'
import { Users, Search } from 'lucide-react'

export default function AdminUsersPage() {
  const { authFetch } = useAuthStore()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)

  useEffect(() => {
    const fetch = async () => {
      setLoading(true)
      const params = new URLSearchParams({ page })
      if (search) params.set('search', search)
      const res = await authFetch(`/api/admin/users?${params}`)
      const data = await res.json()
      if (data.success) {
        setUsers(data.users)
        setPagination(data.pagination)
      }
      setLoading(false)
    }
    fetch()
  }, [page, search, authFetch])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
          Users
        </h1>
        {pagination && (
          <span className="text-sm text-neutral-500">{pagination.total} total</span>
        )}
      </div>

      <div className="relative">
        <Search
          size={15}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
        />
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          placeholder="Search by name or email..."
          className="w-full max-w-sm pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
        />
      </div>

      <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="text-center py-20 text-neutral-400">Loading...</div>
        ) : users.length === 0 ? (
          <div className="text-center py-20">
            <Users size={40} className="mx-auto text-neutral-300 dark:text-neutral-700 mb-3" />
            <p className="text-neutral-400">No users found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900/50">
                  {['User', 'Phone', 'Addresses', 'Wishlist', 'Joined', 'Status'].map(
                    (h) => (
                      <th
                        key={h}
                        className="text-left px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50 dark:divide-neutral-900">
                {users.map((user) => (
                  <tr
                    key={user._id}
                    className="hover:bg-neutral-50 dark:hover:bg-neutral-900/30 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center text-xs font-bold text-neutral-600 dark:text-neutral-400 flex-shrink-0">
                          {user.name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-neutral-900 dark:text-white">
                            {user.name}
                          </p>
                          <p className="text-xs text-neutral-400">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-neutral-600 dark:text-neutral-400">
                      {user.phone || '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-neutral-600 dark:text-neutral-400">
                      {user.addresses?.length || 0}
                    </td>
                    <td className="px-4 py-3 text-sm text-neutral-600 dark:text-neutral-400">
                      {user.wishlist?.length || 0}
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-500">
                      {new Date(user.createdAt).toLocaleDateString('en-PK')}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={user.isActive ? 'success' : 'danger'}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pagination && pagination.pages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-9 h-9 rounded-xl text-sm font-medium transition-colors ${
                p === page
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                  : 'border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
