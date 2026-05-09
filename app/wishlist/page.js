'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useWishlistStore } from '@/store/wishlistStore'
import { useAuthStore } from '@/store/authStore'
import ProductCard from '@/components/product/ProductCard'
import { Heart } from 'lucide-react'

export default function WishlistPage() {
  const { user } = useAuthStore()
  const { items, isLoading, fetchWishlist } = useWishlistStore()
  const router = useRouter()

  useEffect(() => {
    if (!user) return router.push('/login')
    fetchWishlist()
  }, [user, fetchWishlist, router])

  if (!user) return null

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-8">
        Wishlist
        {items.length > 0 && (
          <span className="ml-3 text-lg font-normal text-neutral-400">
            ({items.length})
          </span>
        )}
      </h1>

      {isLoading ? (
        <div className="text-center py-20 text-neutral-400">Loading...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-24">
          <Heart
            size={64}
            className="mx-auto text-neutral-200 dark:text-neutral-800 mb-6"
          />
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-white mb-2">
            Your wishlist is empty
          </h2>
          <p className="text-neutral-500 mb-8">
            Save items you love to come back to them later.
          </p>
          <Link
            href="/products"
            className="px-6 py-3 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-sm font-semibold hover:bg-neutral-700 dark:hover:bg-neutral-100 transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {items.map((product) => (
            <ProductCard
              key={product._id}
              product={{ ...product, _id: product._id.toString() }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
