'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  Heart,
  ShoppingBag,
  Star,
  ChevronLeft,
  ChevronRight,
  Check,
  Truck,
  RefreshCw,
} from 'lucide-react'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Skeleton from '@/components/ui/Skeleton'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'
import { useAuthStore } from '@/store/authStore'
import { formatPrice } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function ProductDetailPage() {
  const { slug } = useParams()
  const router = useRouter()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [imgIdx, setImgIdx] = useState(0)
  const [adding, setAdding] = useState(false)
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', body: '' })
  const [submittingReview, setSubmittingReview] = useState(false)

  const { addItem } = useCartStore()
  const { isWishlisted, toggleWishlist } = useWishlistStore()
  const { user, authFetch } = useAuthStore()
  const wishlisted = product ? isWishlisted(product._id) : false

  useEffect(() => {
    const fetchProduct = async () => {
      const res = await fetch(`/api/products/${slug}`)
      const data = await res.json()
      if (data.success) {
        setProduct({ ...data.product, _id: data.product._id.toString() })
        setReviews(data.reviews || [])
        if (data.product.variants?.length > 0) {
          setSelectedSize(data.product.variants[0].size)
          setSelectedColor(data.product.variants[0].color)
        }
      }
      setLoading(false)
    }
    fetchProduct()
  }, [slug])

  const availableSizes = product
    ? [...new Set(product.variants?.map((v) => v.size))]
    : []

  const availableColors = product
    ? [
        ...new Map(
          product.variants
            ?.filter((v) => !selectedSize || v.size === selectedSize)
            .map((v) => [v.color, v])
        ).values(),
      ]
    : []

  const selectedVariant = product?.variants?.find(
    (v) => v.size === selectedSize && v.color === selectedColor
  )

  const inStock = (selectedVariant?.stock || 0) > 0

  const handleAddToCart = async () => {
    if (!user) return router.push('/login')
    if (!selectedSize || !selectedColor) {
      toast.error('Please select a size and color')
      return
    }
    setAdding(true)
    const data = await addItem(product._id, quantity, selectedSize, selectedColor)
    setAdding(false)
    if (data.success) toast.success('Added to cart!')
    else toast.error(data.message || 'Failed to add')
  }

  const handleWishlist = async () => {
    if (!user) return router.push('/login')
    const data = await toggleWishlist(product._id)
    if (data.success) toast.success(data.message)
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!user) return router.push('/login')
    setSubmittingReview(true)
    const res = await authFetch('/api/reviews', {
      method: 'POST',
      body: JSON.stringify({ productId: product._id, ...reviewForm }),
    })
    const data = await res.json()
    setSubmittingReview(false)
    if (data.success) {
      setReviews((prev) => [data.review, ...prev])
      setReviewForm({ rating: 5, title: '', body: '' })
      toast.success('Review submitted!')
    } else {
      toast.error(data.message || 'Failed to submit review')
    }
  }

  const discount =
    product?.comparePrice > product?.price
      ? Math.round(
          ((product.comparePrice - product.price) / product.comparePrice) * 100
        )
      : 0

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="text-center py-32">
        <p className="text-xl font-medium text-neutral-400">Product not found</p>
        <Button onClick={() => router.push('/products')} className="mt-6">
          Back to Products
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Images */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-900">
            {product.images?.[imgIdx] ? (
              <Image
                src={product.images[imgIdx]}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-neutral-300">
                <ShoppingBag size={80} />
              </div>
            )}
            {product.images?.length > 1 && (
              <>
                <button
                  onClick={() => setImgIdx((i) => Math.max(0, i - 1))}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 dark:bg-neutral-900/90 rounded-full flex items-center justify-center shadow-md"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={() =>
                    setImgIdx((i) => Math.min(product.images.length - 1, i + 1))
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 dark:bg-neutral-900/90 rounded-full flex items-center justify-center shadow-md"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setImgIdx(i)}
                  className={`relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-colors ${
                    i === imgIdx
                      ? 'border-neutral-900 dark:border-white'
                      : 'border-transparent'
                  }`}
                >
                  <Image src={img} alt="" fill className="object-cover" sizes="80px" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge>{product.category}</Badge>
              {product.subcategory && <Badge>{product.subcategory}</Badge>}
              {!inStock && selectedVariant && (
                <Badge variant="danger">Out of Stock</Badge>
              )}
            </div>
            <h1 className="text-3xl font-bold text-neutral-900 dark:text-white">
              {product.name}
            </h1>

            {product.ratings?.count > 0 && (
              <div className="flex items-center gap-2 mt-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={14}
                      className={
                        s <= Math.round(product.ratings.average)
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-neutral-300 dark:text-neutral-700'
                      }
                    />
                  ))}
                </div>
                <span className="text-sm text-neutral-500">
                  {product.ratings.average} ({product.ratings.count} reviews)
                </span>
              </div>
            )}
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-neutral-900 dark:text-white">
              {formatPrice(product.price)}
            </span>
            {product.comparePrice > product.price && (
              <>
                <span className="text-lg text-neutral-400 line-through">
                  {formatPrice(product.comparePrice)}
                </span>
                <Badge variant="success">-{discount}%</Badge>
              </>
            )}
          </div>

          <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
            {product.description}
          </p>

          {/* Size Selection */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-neutral-900 dark:text-white">
                Size
              </span>
              <button className="text-xs text-neutral-500 underline">
                Size Guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {availableSizes.map((size) => (
                <button
                  key={size}
                  onClick={() => {
                    setSelectedSize(size)
                    setSelectedColor('')
                  }}
                  className={`w-14 h-11 rounded-xl text-sm font-medium border transition-colors ${
                    selectedSize === size
                      ? 'bg-neutral-900 border-neutral-900 text-white dark:bg-white dark:border-white dark:text-neutral-900'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-neutral-900 dark:hover:border-white'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Color Selection */}
          <div>
            <span className="text-sm font-medium text-neutral-900 dark:text-white block mb-3">
              Color: {selectedColor}
            </span>
            <div className="flex flex-wrap gap-2">
              {availableColors.map((variant) => (
                <button
                  key={variant.color}
                  onClick={() => setSelectedColor(variant.color)}
                  title={variant.color}
                  className={`w-9 h-9 rounded-full border-2 transition-all flex items-center justify-center ${
                    selectedColor === variant.color
                      ? 'border-neutral-900 dark:border-white scale-110'
                      : 'border-neutral-200 dark:border-neutral-700'
                  }`}
                  style={{ backgroundColor: variant.colorHex }}
                >
                  {selectedColor === variant.color && (
                    <Check
                      size={14}
                      className={
                        variant.colorHex === '#FFFFFF' || variant.colorHex === '#D8C9A3'
                          ? 'text-neutral-900'
                          : 'text-white'
                      }
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div>
            <span className="text-sm font-medium text-neutral-900 dark:text-white block mb-3">
              Quantity
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-10 h-10 rounded-xl border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:border-neutral-900 dark:hover:border-white transition-colors"
              >
                −
              </button>
              <span className="w-10 text-center text-sm font-medium">{quantity}</span>
              <button
                onClick={() =>
                  setQuantity((q) =>
                    Math.min(selectedVariant?.stock || 10, q + 1)
                  )
                }
                className="w-10 h-10 rounded-xl border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:border-neutral-900 dark:hover:border-white transition-colors"
              >
                +
              </button>
              {selectedVariant && (
                <span className="text-xs text-neutral-500 ml-2">
                  {selectedVariant.stock} in stock
                </span>
              )}
            </div>
          </div>

          {/* CTA */}
          <div className="flex gap-3">
            <Button
              size="lg"
              onClick={handleAddToCart}
              loading={adding}
              disabled={!inStock}
              className="flex-1"
            >
              <ShoppingBag size={18} />
              {inStock ? 'Add to Cart' : 'Out of Stock'}
            </Button>
            <button
              onClick={handleWishlist}
              className={`w-14 h-14 rounded-xl border flex items-center justify-center transition-colors ${
                wishlisted
                  ? 'bg-neutral-900 border-neutral-900 text-white dark:bg-white dark:border-white dark:text-neutral-900'
                  : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-neutral-900 dark:hover:border-white'
              }`}
            >
              <Heart size={20} fill={wishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Shipping Info */}
          <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-3 text-sm text-neutral-600 dark:text-neutral-400">
              <Truck size={16} className="text-neutral-900 dark:text-white" />
              Free shipping on orders over PKR 3,000
            </div>
            <div className="flex items-center gap-3 text-sm text-neutral-600 dark:text-neutral-400">
              <RefreshCw size={16} className="text-neutral-900 dark:text-white" />
              7-day hassle-free returns
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-16">
        <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-8">
          Customer Reviews
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Write Review */}
          <div className="lg:col-span-1">
            <div className="bg-neutral-50 dark:bg-neutral-900 rounded-2xl p-6">
              <h3 className="font-semibold text-neutral-900 dark:text-white mb-4">
                Write a Review
              </h3>
              {user ? (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">
                      Rating
                    </label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setReviewForm((f) => ({ ...f, rating: s }))}
                        >
                          <Star
                            size={22}
                            className={
                              s <= reviewForm.rating
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-neutral-300 dark:text-neutral-700'
                            }
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    required
                    value={reviewForm.title}
                    onChange={(e) =>
                      setReviewForm((f) => ({ ...f, title: e.target.value }))
                    }
                    placeholder="Review title"
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
                  />
                  <textarea
                    required
                    rows={4}
                    value={reviewForm.body}
                    onChange={(e) =>
                      setReviewForm((f) => ({ ...f, body: e.target.value }))
                    }
                    placeholder="Share your experience..."
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
                  />
                  <Button type="submit" loading={submittingReview} className="w-full">
                    Submit Review
                  </Button>
                </form>
              ) : (
                <p className="text-sm text-neutral-500">
                  <a href="/login" className="underline font-medium">
                    Sign in
                  </a>{' '}
                  to leave a review.
                </p>
              )}
            </div>
          </div>

          {/* Review List */}
          <div className="lg:col-span-2 space-y-4">
            {reviews.length === 0 ? (
              <div className="text-center py-12 text-neutral-400">
                No reviews yet. Be the first!
              </div>
            ) : (
              reviews.map((review) => (
                <div
                  key={review._id}
                  className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-5"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center text-sm font-bold text-neutral-600 dark:text-neutral-400">
                        {review.user?.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-neutral-900 dark:text-white">
                          {review.user?.name}
                        </p>
                        <div className="flex items-center gap-2">
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                size={11}
                                className={
                                  s <= review.rating
                                    ? 'text-amber-400 fill-amber-400'
                                    : 'text-neutral-300 dark:text-neutral-700'
                                }
                              />
                            ))}
                          </div>
                          {review.verified && (
                            <Badge variant="success">Verified</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-neutral-400">
                      {new Date(review.createdAt).toLocaleDateString('en-PK', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <h4 className="font-semibold text-neutral-900 dark:text-white mt-3">
                    {review.title}
                  </h4>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 leading-relaxed">
                    {review.body}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
