'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuthStore } from '@/store/authStore'
import { formatPrice } from '@/lib/utils'
import Badge from '@/components/ui/Badge'
import { ShoppingBag, ChevronRight } from 'lucide-react'

const STATUS_VARIANT = {
  pending: 'warning',
  confirmed: 'info',
  shipped: 'info',
  delivered: 'success',
  cancelled: 'danger',
}

const STATUS_OPTIONS = ['', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled']

export default function AdminOrdersPage() {
  const { authFetch } = useAuthStore()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    const fetch = async () => {
      setLoading(true)
      const params = new URLSearchParams({ page })
      if (statusFilter) params.set('status', statusFilter)
      const res = await authFetch(`/api/orders?${params}`)
      const data = await res.json()
      if (data.success) {
        setOrders(data.orders)
        setPagination(data.pagination)
      }
      setLoading(false)
    }
    fetch()
  }, [page, statusFilter, authFetch])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
          Orders
        </h1>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
          className="px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All Statuses'}
            </option>
          ))}
        </select>
      </div>

      <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="text-center py-20 text-neutral-400">Loading...</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingBag size={40} className="mx-auto text-neutral-300 dark:text-neutral-700 mb-3" />
            <p className="text-neutral-400">No orders found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900/50">
                  {['Order', 'Customer', 'Items', 'Total', 'Payment', 'Status', ''].map(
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
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    className="hover:bg-neutral-50 dark:hover:bg-neutral-900/30 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-neutral-900 dark:text-white">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-neutral-400">
                        {new Date(order.createdAt).toLocaleDateString('en-PK')}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-neutral-900 dark:text-white">
                        {order.user?.name}
                      </p>
                      <p className="text-xs text-neutral-400">{order.user?.email}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-neutral-600 dark:text-neutral-400">
                      {order.items.length}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-neutral-900 dark:text-white">
                      {formatPrice(order.total)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge>
                        {order.paymentMethod === 'cod' ? 'COD' : order.paymentMethod}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_VARIANT[order.orderStatus] || 'default'}>
                        {order.orderStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/admin/orders/${order._id}`}>
                        <button className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors">
                          <ChevronRight size={15} />
                        </button>
                      </Link>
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
