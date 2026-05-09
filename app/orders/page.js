'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuthStore } from '@/store/authStore'
import { formatPrice } from '@/lib/utils'
import Badge from '@/components/ui/Badge'
import { Package, ChevronRight } from 'lucide-react'

const STATUS_VARIANT = {
  pending: 'warning',
  confirmed: 'info',
  shipped: 'info',
  delivered: 'success',
  cancelled: 'danger',
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const { user, authFetch } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    if (!user) return router.push('/login')
    const fetch = async () => {
      const res = await authFetch('/api/orders')
      const data = await res.json()
      if (data.success) setOrders(data.orders)
      setLoading(false)
    }
    fetch()
  }, [user, authFetch, router])

  if (!user) return null

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-8">
        My Orders
      </h1>

      {loading ? (
        <div className="text-center py-20 text-neutral-400">Loading...</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-24">
          <Package
            size={64}
            className="mx-auto text-neutral-200 dark:text-neutral-800 mb-6"
          />
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-white mb-2">
            No orders yet
          </h2>
          <p className="text-neutral-500 mb-8">
            Your orders will appear here once you shop.
          </p>
          <Link
            href="/products"
            className="px-6 py-3 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-sm font-semibold hover:bg-neutral-700 dark:hover:bg-neutral-100 transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              href={`/orders/${order._id}`}
              className="block border border-neutral-100 dark:border-neutral-900 rounded-2xl p-5 hover:border-neutral-200 dark:hover:border-neutral-800 transition-colors group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <p className="font-semibold text-neutral-900 dark:text-white">
                      {order.orderNumber}
                    </p>
                    <Badge variant={STATUS_VARIANT[order.orderStatus] || 'default'}>
                      {order.orderStatus.charAt(0).toUpperCase() +
                        order.orderStatus.slice(1)}
                    </Badge>
                  </div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-500">
                    {new Date(order.createdAt).toLocaleDateString('en-PK', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-neutral-900 dark:text-white">
                    {formatPrice(order.total)}
                  </span>
                  <ChevronRight
                    size={16}
                    className="text-neutral-400 group-hover:translate-x-0.5 transition-transform"
                  />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {order.items.slice(0, 3).map((item, i) => (
                  <span
                    key={i}
                    className="text-xs bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 px-2.5 py-1 rounded-lg text-neutral-600 dark:text-neutral-400"
                  >
                    {item.name} (x{item.quantity})
                  </span>
                ))}
                {order.items.length > 3 && (
                  <span className="text-xs text-neutral-400 dark:text-neutral-600">
                    +{order.items.length - 3} more
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
