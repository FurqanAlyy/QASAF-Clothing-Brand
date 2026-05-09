'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { formatPrice } from '@/lib/utils'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Check, Smartphone, Banknote } from 'lucide-react'
import toast from 'react-hot-toast'
import Image from 'next/image'

const PAYMENT_METHODS = [
  { id: 'cod', label: 'Cash on Delivery', icon: Banknote, desc: 'Pay when you receive' },
  { id: 'easypaisa', label: 'Easypaisa', icon: Smartphone, desc: 'Mobile wallet' },
  { id: 'jazzcash', label: 'JazzCash', icon: Smartphone, desc: 'Mobile wallet' },
]

export default function CheckoutPage() {
  const router = useRouter()
  const { user, authFetch } = useAuthStore()
  const { items, clearCart, fetchCart } = useCartStore()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!user) return router.push('/login')
    fetchCart()
    if (user) {
      setAddress((a) => ({ ...a, fullName: user.name || '', phone: user.phone || '' }))
    }
  }, [user, router, fetchCart])

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const shipping = subtotal >= 3000 ? 0 : 200
  const total = subtotal + shipping

  const validateAddress = () => {
    const e = {}
    if (!address.fullName) e.fullName = 'Full name is required'
    if (!address.phone) e.phone = 'Phone is required'
    if (!address.street) e.street = 'Street is required'
    if (!address.city) e.city = 'City is required'
    if (!address.state) e.state = 'Province is required'
    if (!address.postalCode) e.postalCode = 'Postal code is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const placeOrder = async () => {
    if (!validateAddress()) return
    setLoading(true)

    try {
      const res = await authFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          shippingAddress: address,
          paymentMethod,
        }),
      })
      const data = await res.json()

      if (data.success) {
        clearCart()
        toast.success('Order placed successfully!')
        router.push(`/orders/${data.order._id}`)
      } else {
        toast.error(data.message || 'Failed to place order')
      }
    } catch {
      toast.error('Something went wrong')
    }
    setLoading(false)
  }

  if (!user) return null

  if (items.length === 0) {
    return (
      <div className="text-center py-32">
        <p className="text-xl font-medium text-neutral-400">Cart is empty</p>
        <Button onClick={() => router.push('/products')} className="mt-6">
          Shop Now
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-8">
        Checkout
      </h1>

      {/* Steps */}
      <div className="flex items-center gap-2 mb-10">
        {['Shipping', 'Payment', 'Review'].map((label, i) => (
          <div key={label} className="flex items-center gap-2">
            <div
              className={`flex items-center gap-2 ${
                step > i + 1 ? 'cursor-pointer' : ''
              }`}
              onClick={() => step > i + 1 && setStep(i + 1)}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                  step > i + 1
                    ? 'bg-green-500 text-white'
                    : step === i + 1
                    ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                    : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-400'
                }`}
              >
                {step > i + 1 ? <Check size={14} /> : i + 1}
              </div>
              <span
                className={`text-sm font-medium ${
                  step === i + 1
                    ? 'text-neutral-900 dark:text-white'
                    : 'text-neutral-400 dark:text-neutral-600'
                }`}
              >
                {label}
              </span>
            </div>
            {i < 2 && (
              <div className="w-8 h-px bg-neutral-200 dark:bg-neutral-800" />
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {/* Step 1: Shipping */}
          {step === 1 && (
            <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-6">
              <h2 className="font-semibold text-neutral-900 dark:text-white mb-5">
                Shipping Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  value={address.fullName}
                  onChange={(e) =>
                    setAddress((a) => ({ ...a, fullName: e.target.value }))
                  }
                  error={errors.fullName}
                  placeholder="Ahmed Khan"
                />
                <Input
                  label="Phone Number"
                  value={address.phone}
                  onChange={(e) =>
                    setAddress((a) => ({ ...a, phone: e.target.value }))
                  }
                  error={errors.phone}
                  placeholder="03001234567"
                />
                <Input
                  label="Street Address"
                  value={address.street}
                  onChange={(e) =>
                    setAddress((a) => ({ ...a, street: e.target.value }))
                  }
                  error={errors.street}
                  placeholder="House #, Street, Area"
                  wrapperClassName="sm:col-span-2"
                />
                <Input
                  label="City"
                  value={address.city}
                  onChange={(e) =>
                    setAddress((a) => ({ ...a, city: e.target.value }))
                  }
                  error={errors.city}
                  placeholder="Lahore"
                />
                <Input
                  label="Province"
                  value={address.state}
                  onChange={(e) =>
                    setAddress((a) => ({ ...a, state: e.target.value }))
                  }
                  error={errors.state}
                  placeholder="Punjab"
                />
                <Input
                  label="Postal Code"
                  value={address.postalCode}
                  onChange={(e) =>
                    setAddress((a) => ({ ...a, postalCode: e.target.value }))
                  }
                  error={errors.postalCode}
                  placeholder="54000"
                />
              </div>
              <Button
                size="lg"
                onClick={() => {
                  if (validateAddress()) setStep(2)
                }}
                className="mt-6 w-full"
              >
                Continue to Payment
              </Button>
            </div>
          )}

          {/* Step 2: Payment */}
          {step === 2 && (
            <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-6">
              <h2 className="font-semibold text-neutral-900 dark:text-white mb-5">
                Payment Method
              </h2>
              <div className="space-y-3">
                {PAYMENT_METHODS.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => setPaymentMethod(method.id)}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-colors text-left ${
                      paymentMethod === method.id
                        ? 'border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-900'
                        : 'border-neutral-100 dark:border-neutral-800 hover:border-neutral-200 dark:hover:border-neutral-700'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        paymentMethod === method.id
                          ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                          : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      <method.icon size={18} />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-neutral-900 dark:text-white">
                        {method.label}
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-500">
                        {method.desc}
                      </p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === method.id
                          ? 'border-neutral-900 dark:border-white'
                          : 'border-neutral-300 dark:border-neutral-700'
                      }`}
                    >
                      {paymentMethod === method.id && (
                        <div className="w-2.5 h-2.5 rounded-full bg-neutral-900 dark:bg-white" />
                      )}
                    </div>
                  </button>
                ))}
              </div>


              <div className="flex gap-3 mt-6">
                <Button variant="secondary" onClick={() => setStep(1)} className="flex-1">
                  Back
                </Button>
                <Button onClick={() => setStep(3)} className="flex-1">
                  Review Order
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-6 space-y-5">
              <h2 className="font-semibold text-neutral-900 dark:text-white">
                Review Your Order
              </h2>

              <div className="bg-neutral-50 dark:bg-neutral-900 rounded-xl p-4 space-y-1 text-sm">
                <p className="font-medium text-neutral-900 dark:text-white">{address.fullName}</p>
                <p className="text-neutral-500 dark:text-neutral-500">{address.phone}</p>
                <p className="text-neutral-500 dark:text-neutral-500">
                  {address.street}, {address.city}, {address.state} {address.postalCode}
                </p>
              </div>

              <div className="bg-neutral-50 dark:bg-neutral-900 rounded-xl p-4 text-sm">
                <p className="font-medium text-neutral-900 dark:text-white">
                  {PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.label}
                </p>
              </div>

              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item._id} className="flex items-center gap-3">
                    <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-900 flex-shrink-0">
                      {item.product?.images?.[0] && (
                        <Image
                          src={item.product.images[0]}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                          sizes="56px"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-900 dark:text-white line-clamp-1">
                        {item.product?.name}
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

              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep(2)} className="flex-1">
                  Back
                </Button>
                <Button onClick={placeOrder} loading={loading} className="flex-1">
                  Place Order
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-6 h-fit sticky top-24">
          <h2 className="font-semibold text-neutral-900 dark:text-white mb-5">
            Order Summary
          </h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
            </div>
            <hr className="border-neutral-100 dark:border-neutral-900" />
            <div className="flex justify-between font-bold text-neutral-900 dark:text-white text-base">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
