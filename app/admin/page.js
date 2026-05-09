'use client'

import { useEffect, useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { formatPrice } from '@/lib/utils'
import Badge from '@/components/ui/Badge'
import {
  TrendingUp,
  ShoppingBag,
  Users,
  Package,
  ArrowUpRight,
} from 'lucide-react'
import Link from 'next/link'

const STATUS_VARIANT = {
  pending: 'warning',
  confirmed: 'info',
  shipped: 'info',
  delivered: 'success',
  cancelled: 'danger',
}

export default function AdminDashboard() {
  const { authFetch } = useAuthStore()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      const res = await authFetch('/api/admin/analytics')
      const d = await res.json()
      if (d.success) setData(d)
      setLoading(false)
    }
    fetch()
  }, [authFetch])

  if (loading) {
    return (
      <div className="text-center py-20 text-neutral-400">
        Loading dashboard...
      </div>
    )
  }

  if (!data) {
    return (
      <div className="text-center py-20 text-neutral-400">
        Failed to load analytics
      </div>
    )
  }

  const { stats, topProducts, recentOrders, ordersByStatus } = data

  const statCards = [
    {
      label: 'Total Revenue',
      value: formatPrice(stats.totalRevenue),
      sub: `${formatPrice(stats.monthRevenue)} this month`,
      icon: TrendingUp,
      color: 'text-green-600 bg-green-50 dark:bg-green-950/30',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      sub: `${stats.monthOrders} this month`,
      icon: ShoppingBag,
      color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/30',
    },
    {
      label: 'Total Customers',
      value: stats.totalUsers,
      sub: 'Registered users',
      icon: Users,
      color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/30',
    },
    {
      label: 'Active Products',
      value: stats.totalProducts,
      sub: 'In catalogue',
      icon: Package,
      color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/30',
    },
  ]

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
        Dashboard
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-neutral-500 dark:text-neutral-500">
                {card.label}
              </span>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.color}`}>
                <card.icon size={16} />
              </div>
            </div>
            <p className="text-2xl font-bold text-neutral-900 dark:text-white">
              {card.value}
            </p>
            <p className="text-xs text-neutral-400 dark:text-neutral-600 mt-1">
              {card.sub}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 border border-neutral-100 dark:border-neutral-900 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-neutral-900 dark:text-white">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
            >
              View all <ArrowUpRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {recentOrders.map((order) => (
              <Link
                key={order._id}
                href={`/admin/orders/${order._id}`}
                className="flex items-center justify-between py-2.5 border-b border-neutral-50 dark:border-neutral-900 last:border-0 hover:opacity-80 transition-opacity"
              >
                <div>
                  <p className="text-sm font-medium text-neutral-900 dark:text-white">
                    {order.orderNumber}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {order.user?.name} · {order.items.length} item(s)
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={STATUS_VARIANT[order.orderStatus] || 'default'}>
                    {order.orderStatus}
                  </Badge>
                  <span className="text-sm font-semibold text-neutral-900 dark:text-white">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-neutral-900 dark:text-white">
              Top Products
            </h2>
            <Link
              href="/admin/products"
              className="flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
            >
              View all <ArrowUpRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {topProducts.map((product, i) => (
              <div key={product._id} className="flex items-center gap-3">
                <span className="text-xs font-bold text-neutral-300 dark:text-neutral-700 w-4">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">
                    {product.name}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {product.totalSold} sold · {formatPrice(product.price)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Orders by Status */}
      <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-5">
        <h2 className="font-semibold text-neutral-900 dark:text-white mb-4">
          Orders by Status
        </h2>
        <div className="flex flex-wrap gap-3">
          {ordersByStatus.map((s) => (
            <div
              key={s._id}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-900"
            >
              <Badge variant={STATUS_VARIANT[s._id] || 'default'}>{s._id}</Badge>
              <span className="font-semibold text-neutral-900 dark:text-white text-sm">
                {s.count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
