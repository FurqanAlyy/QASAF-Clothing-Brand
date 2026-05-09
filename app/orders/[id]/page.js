'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { useAuthStore } from '@/store/authStore'
import { formatPrice } from '@/lib/utils'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'
import { ArrowLeft, Package } from 'lucide-react'

const STATUS_VARIANT = {
  pending: 'warning',
  confirmed: 'info',
  shipped: 'info',
  delivered: 'success',
  cancelled: 'danger',
}

const STATUS_STEPS = ['pending', 'confirmed', 'shipped', 'delivered']

export default function OrderDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const { user, authFetch } = useAuthStore()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    if (!user) return router.push('/login')
    const fetch = async () => {
      const res = await authFetch(`/api/orders/${id}`)
      const data = await res.json()
      if (data.success) setOrder(data.order)
      setLoading(false)
    }
    fetch()
  }, [id, user, authFetch, router])

  const handleCancel = async () => {
    setCancelling(true)
    const res = await authFetch(`/api/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        orderStatus: 'cancelled',
        cancelReason: 'Cancelled by customer',
      }),
    })
    const data = await res.json()
    setCancelling(false)
    if (data.success) {
      setOrder(data.order)
      toast.success('Order cancelled')
    } else {
      toast.error(data.message || 'Failed to cancel')
    }
  }

  if (!user) return null
  if (loading)
    return (
      <div className="text-center py-32 text-neutral-400">Loading order...</div>
    )
  if (!order)
    return (
      <div className="text-center py-32">
        <p className="text-xl font-medium text-neutral-400">Order not found</p>
      </div>
    )

  const currentStep = STATUS_STEPS.indexOf(order.orderStatus)

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        href="/orders"
        className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft size={15} />
        Back to Orders
      </Link>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
            {order.orderNumber}
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-500 mt-1">
            Placed on{' '}
            {new Date(order.createdAt).toLocaleDateString('en-PK', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
        <Badge variant={STATUS_VARIANT[order.orderStatus] || 'default'}>
          {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
        </Badge>
      </div>

      {/* Progress */}
      {order.orderStatus !== 'cancelled' && (
        <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-6 mb-6">
          <div className="flex items-center">
            {STATUS_STEPS.map((step, i) => (
              <div key={step} className="flex-1 flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                      i <= currentStep
                        ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                        : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-400'
                    }`}
                  >
                    {i + 1}
                  </div>
                  <span className="text-xs mt-2 text-neutral-500 capitalize hidden sm:block">
                    {step}
                  </span>
                </div>
                {i < STATUS_STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 ${
                      i < currentStep
                        ? 'bg-neutral-900 dark:bg-white'
                        : 'bg-neutral-200 dark:bg-neutral-800'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-5">
            <h2 className="font-semibold text-neutral-900 dark:text-white mb-4">
              Items Ordered
            </h2>
            <div className="space-y-4">
              {order.items.map((item, i) => (
                <div key={i} className="flex gap-3">
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-900 flex-shrink-0">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill className="object-cover" sizes="64px" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Package size={20} className="text-neutral-300" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-neutral-900 dark:text-white">
                      {item.name}
                    </p>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {item.size} · {item.color} · Qty: {item.quantity}
                    </p>
                    <p className="text-sm font-semibold text-neutral-900 dark:text-white mt-1">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Address */}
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

        {/* Summary + Actions */}
        <div className="space-y-4">
          <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-5">
            <h2 className="font-semibold text-neutral-900 dark:text-white mb-4">
              Order Summary
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span>Shipping</span>
                <span>
                  {order.shippingCost === 0
                    ? 'Free'
                    : formatPrice(order.shippingCost)}
                </span>
              </div>
              <hr className="border-neutral-100 dark:border-neutral-900" />
              <div className="flex justify-between font-bold text-neutral-900 dark:text-white">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-900 text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-neutral-500">Payment</span>
                <span className="font-medium text-neutral-900 dark:text-white capitalize">
                  {order.paymentMethod === 'cod'
                    ? 'Cash on Delivery'
                    : order.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Status</span>
                <Badge variant={STATUS_VARIANT[order.paymentStatus] || 'default'}>
                  {order.paymentStatus}
                </Badge>
              </div>
            </div>
          </div>

          {order.orderStatus === 'pending' && (
            <Button
              variant="danger"
              loading={cancelling}
              onClick={handleCancel}
              className="w-full"
            >
              Cancel Order
            </Button>
          )}

          <Link href="/products" className="block">
            <Button variant="secondary" className="w-full">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
