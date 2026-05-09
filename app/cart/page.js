'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { formatPrice } from '@/lib/utils'
import Button from '@/components/ui/Button'
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

export default function CartPage() {
  const { items, isLoading, fetchCart, updateItem, removeItem } = useCartStore()
  const { user } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    if (!user) return router.push('/login')
    fetchCart()
  }, [user, fetchCart, router])

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const shipping = subtotal >= 3000 ? 0 : 200
  const total = subtotal + shipping

  const handleUpdate = async (itemId, qty) => {
    const data = await updateItem(itemId, qty)
    if (!data.success) toast.error(data.message || 'Failed to update')
  }

  const handleRemove = async (itemId) => {
    const data = await removeItem(itemId)
    if (data.success) toast.success('Item removed')
    else toast.error(data.message || 'Failed to remove')
  }

  if (!user) return null

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-8">
        Your Cart
      </h1>

      {isLoading ? (
        <div className="text-center py-20 text-neutral-400">Loading...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-24">
          <ShoppingBag
            size={64}
            className="mx-auto text-neutral-200 dark:text-neutral-800 mb-6"
          />
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-white mb-2">
            Your cart is empty
          </h2>
          <p className="text-neutral-500 dark:text-neutral-500 mb-8">
            Looks like you haven&apos;t added anything yet.
          </p>
          <Link href="/products">
            <Button size="lg">Shop Now</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item._id}
                className="flex gap-4 p-4 border border-neutral-100 dark:border-neutral-900 rounded-2xl"
              >
                <Link
                  href={`/products/${item.product?.slug}`}
                  className="relative w-24 h-28 flex-shrink-0 rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-900"
                >
                  {item.product?.images?.[0] ? (
                    <Image
                      src={item.product.images[0]}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                      sizes="96px"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-neutral-300">
                      <ShoppingBag size={24} />
                    </div>
                  )}
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between">
                    <div>
                      <Link
                        href={`/products/${item.product?.slug}`}
                        className="font-medium text-neutral-900 dark:text-white hover:underline text-sm line-clamp-2"
                      >
                        {item.product?.name}
                      </Link>
                      <p className="text-xs text-neutral-500 dark:text-neutral-500 mt-1">
                        {item.size} · {item.color}
                      </p>
                    </div>
                    <button
                      onClick={() => handleRemove(item._id)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-colors ml-2"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2 border border-neutral-200 dark:border-neutral-700 rounded-xl overflow-hidden">
                      <button
                        onClick={() => handleUpdate(item._id, item.quantity - 1)}
                        className="w-9 h-9 flex items-center justify-center hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleUpdate(item._id, item.quantity + 1)}
                        className="w-9 h-9 flex items-center justify-center hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <span className="font-semibold text-neutral-900 dark:text-white">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-6 sticky top-24">
              <h2 className="font-semibold text-neutral-900 dark:text-white mb-5">
                Order Summary
              </h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                  <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
                </div>
                {shipping > 0 && (
                  <p className="text-xs text-neutral-400 dark:text-neutral-600">
                    Add {formatPrice(3000 - subtotal)} more for free shipping
                  </p>
                )}
                <hr className="border-neutral-100 dark:border-neutral-900" />
                <div className="flex justify-between font-semibold text-neutral-900 dark:text-white text-base">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
              <Link href="/checkout" className="block mt-6">
                <Button size="lg" className="w-full">
                  Checkout <ArrowRight size={16} />
                </Button>
              </Link>
              <Link
                href="/products"
                className="block text-center mt-3 text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
