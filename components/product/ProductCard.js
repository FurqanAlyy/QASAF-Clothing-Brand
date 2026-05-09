'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Heart, ShoppingBag, Star } from 'lucide-react'
import { useState } from 'react'
import { useWishlistStore } from '@/store/wishlistStore'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { formatPrice } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function ProductCard({ product }) {
  const [imgIdx, setImgIdx] = useState(0)
  const [adding, setAdding] = useState(false)
  const { isWishlisted, toggleWishlist } = useWishlistStore()
  const { addItem } = useCartStore()
  const { user } = useAuthStore()
  const router = useRouter()

  const wishlisted = isWishlisted(product._id)
  const discount =
    product.comparePrice > product.price
      ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
      : 0

  const handleWishlist = async (e) => {
    e.preventDefault()
    if (!user) return router.push('/login')
    const data = await toggleWishlist(product._id)
    if (data.success) toast.success(data.message)
  }

  const handleQuickAdd = async (e) => {
    e.preventDefault()
    if (!user) return router.push('/login')

    const firstVariant = product.variants?.[0]
    if (!firstVariant) return

    setAdding(true)
    const data = await addItem(product._id, 1, firstVariant.size, firstVariant.color)
    setAdding(false)

    if (data.success) toast.success('Added to cart')
    else toast.error(data.message || 'Failed to add')
  }

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      {/* Image */}
      <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-900">
        {product.images?.[0] ? (
          <Image
            src={product.images[imgIdx] || product.images[0]}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-neutral-300 dark:text-neutral-700">
            <ShoppingBag size={48} />
          </div>
        )}

        {/* Discount badge */}
        {discount > 0 && (
          <div className="absolute top-3 left-3 px-2 py-1 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-semibold rounded-lg">
            -{discount}%
          </div>
        )}

        {/* Overlay actions */}
        <div className="absolute inset-x-0 bottom-0 p-3 flex gap-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button
            onClick={handleQuickAdd}
            disabled={adding}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white text-xs font-medium rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shadow-lg"
          >
            <ShoppingBag size={14} />
            {adding ? 'Adding...' : 'Quick Add'}
          </button>
          <button
            onClick={handleWishlist}
            className={`w-10 h-10 flex items-center justify-center rounded-xl shadow-lg transition-colors ${
              wishlisted
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                : 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Heart size={14} fill={wishlisted ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Image dots */}
        {product.images?.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {product.images.slice(0, 3).map((_, i) => (
              <button
                key={i}
                onClick={(e) => { e.preventDefault(); setImgIdx(i) }}
                className={`w-1.5 h-1.5 rounded-full transition-colors ${
                  i === imgIdx ? 'bg-white' : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="mt-3 space-y-1">
        <p className="text-xs text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
          {product.category}
        </p>
        <h3 className="text-sm font-medium text-neutral-900 dark:text-white line-clamp-1 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors">
          {product.name}
        </h3>

        {product.ratings?.count > 0 && (
          <div className="flex items-center gap-1">
            <Star size={11} className="text-amber-400 fill-amber-400" />
            <span className="text-xs text-neutral-500 dark:text-neutral-500">
              {product.ratings.average} ({product.ratings.count})
            </span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-neutral-900 dark:text-white">
            {formatPrice(product.price)}
          </span>
          {product.comparePrice > product.price && (
            <span className="text-xs text-neutral-400 line-through">
              {formatPrice(product.comparePrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
