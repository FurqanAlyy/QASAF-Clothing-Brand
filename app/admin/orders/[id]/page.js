'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuthStore } from '@/store/authStore'
import { formatPrice } from '@/lib/utils'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'
import { ArrowLeft } from 'lucide-react'

const STATUS_VARIANT = {
  pending: 'warning',
  confirmed: 'info',
  shipped: 'info',
  delivered: 'success',
  cancelled: 'danger',
}

const ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']
const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded']

export default function AdminOrderDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const { authFetch } = useAuthStore()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [form, setForm] = useState({ orderStatus: '', paymentStatus: '', trackingNumber: '' })

  useEffect(() => {
    const fetch = async () => {
      const res = await authFetch(`/api/orders/${id}`)
      const data = await res.json()
      if (data.success) {
        setOrder(data.order)
        setForm({
          orderStatus: data.order.orderStatus,
          paymentStatus: data.order.paymentStatus,
          trackingNumber: data.order.trackingNumber || '',
        })
      }
      setLoading(false)
    }
    fetch()
  }, [id, authFetch])

  const updateOrder = async () => {
    setUpdating(true)
    const res = await authFetch(`/api/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(form),
    })
    const data = await res.json()
    setUpdating(false)
    if (data.success) {
      setOrder(data.order)
      toast.success('Order updated')
    } else {
      toast.error(data.message || 'Failed to update')
    }
  }

  if (loading)
    return <div className="text-center py-20 text-neutral-400">Loading...</div>
  if (!order)
    return <div className="text-center py-20 text-neutral-400">Order not found</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/orders">
          <button className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors">
            <ArrowLeft size={16} />
          </button>
        </Link>
        <div>
          <h1 className="text-xl font-bold text-neutral-900 dark:text-white">
            {order.orderNumber}
          </h1>
          <p className="text-xs text-neutral-500">
            {new Date(order.createdAt).toLocaleDateString('en-PK', {
              dateStyle: 'full',
            })}
          </p>
        </div>
        <Badge variant={STATUS_VARIANT[order.orderStatus] || 'default'}>
          {order.orderStatus}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Items */}
          <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-5">
            <h2 className="font-semibold text-neutral-900 dark:text-white mb-4">
              Order Items
            </h2>
            <div className="space-y-3">
              {order.items.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-2 border-b border-neutral-50 dark:border-neutral-900 last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium text-neutral-900 dark:text-white">
                      {item.name}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {item.size} · {item.color} · Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-neutral-900 dark:text-white">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-900 space-y-2 text-sm">
              <div className="flex justify-between text-neutral-500">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-neutral-500">
                <span>Shipping</span>
                <span>{order.shippingCost === 0 ? 'Free' : formatPrice(order.shippingCost)}</span>
              </div>
              <div className="flex justify-between font-bold text-neutral-900 dark:text-white">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Shipping */}
          <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-5">
            <h2 className="font-semibold text-neutral-900 dark:text-white mb-3">
              Shipping Address
            </h2>
            <div className="text-sm text-neutral-600 dark:text-neutral-400 space-y-1">
              <p className="font-medium text-neutral-900 dark:text-white">
                {order.shippingAddress.fullName}
              </p>
              <p>{order.shippingAddress.phone}</p>
              <p>{order.shippingAddress.street}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                {order.shippingAddress.postalCode}
              </p>
            </div>
          </div>
        </div>

        {/* Update Order */}
        <div className="space-y-4">
          <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-5">
            <h2 className="font-semibold text-neutral-900 dark:text-white mb-4">
              Update Order
            </h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-neutral-500 dark:text-neutral-500 block mb-1">
                  Order Status
                </label>
                <select
                  value={form.orderStatus}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, orderStatus: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-neutral-500 dark:text-neutral-500 block mb-1">
                  Payment Status
                </label>
                <select
                  value={form.paymentStatus}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, paymentStatus: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
                >
                  {PAYMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-neutral-500 dark:text-neutral-500 block mb-1">
                  Tracking Number
                </label>
                <input
                  value={form.trackingNumber}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, trackingNumber: e.target.value }))
                  }
                  placeholder="TCS123456789"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
                />
              </div>
              <Button onClick={updateOrder} loading={updating} className="w-full">
                Update Order
              </Button>
            </div>
          </div>

          <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-5 space-y-2 text-sm">
            <h2 className="font-semibold text-neutral-900 dark:text-white mb-2">
              Customer
            </h2>
            <p className="text-neutral-900 dark:text-white">{order.user?.name}</p>
            <p className="text-neutral-500">{order.user?.email}</p>
            <p className="text-neutral-500 capitalize">
              {order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
