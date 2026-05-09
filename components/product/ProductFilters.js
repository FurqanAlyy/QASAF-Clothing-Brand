'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'

const CATEGORIES = [
  { value: '', label: 'All' },
  { value: 'shirts', label: 'Shirts' },
  { value: 't-shirts', label: 'T-Shirts' },
  { value: 'polo-shirts', label: 'Polo Shirts' },
  { value: 'outerwear', label: 'Outerwear' },
  { value: 'trousers', label: 'Trousers' },
]

const SIZES = ['S', 'M', 'L', 'XL']

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'price-asc', label: 'Price: Low → High' },
  { value: 'price-desc', label: 'Price: High → Low' },
  { value: 'rating', label: 'Top Rated' },
]

export default function ProductFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const updateParam = useCallback(
    (key, value) => {
      const params = new URLSearchParams(searchParams)
      if (value) params.set(key, value)
      else params.delete(key)
      params.delete('page')
      router.push(`/products?${params.toString()}`)
    },
    [router, searchParams]
  )

  const clearAll = () => router.push('/products')

  const active = {
    category: searchParams.get('category') || '',
    size: searchParams.get('size') || '',
    sort: searchParams.get('sort') || 'newest',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
  }

  const hasFilters = active.category || active.size || active.minPrice || active.maxPrice

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-neutral-900 dark:text-white">
          <SlidersHorizontal size={16} />
          Filters
        </div>
        {hasFilters && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
          >
            <X size={12} />
            Clear
          </button>
        )}
      </div>

      {/* Sort */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-500">
          Sort By
        </label>
        <select
          value={active.sort}
          onChange={(e) => updateParam('sort', e.target.value)}
          className="mt-2 w-full px-3 py-2 text-sm rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Category */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-500">
          Category
        </label>
        <div className="mt-2 flex flex-col gap-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => updateParam('category', cat.value)}
              className={`text-left px-3 py-2 rounded-xl text-sm transition-colors ${
                active.category === cat.value
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 font-medium'
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Size */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-500">
          Size
        </label>
        <div className="mt-2 flex flex-wrap gap-2">
          {SIZES.map((size) => (
            <button
              key={size}
              onClick={() =>
                updateParam('size', active.size === size ? '' : size)
              }
              className={`w-12 h-10 rounded-xl text-sm font-medium border transition-colors ${
                active.size === size
                  ? 'bg-neutral-900 border-neutral-900 text-white dark:bg-white dark:border-white dark:text-neutral-900'
                  : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-neutral-900 dark:hover:border-white'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-500">
          Price Range (PKR)
        </label>
        <div className="mt-2 flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={active.minPrice}
            onChange={(e) => updateParam('minPrice', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
          />
          <input
            type="number"
            placeholder="Max"
            value={active.maxPrice}
            onChange={(e) => updateParam('maxPrice', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
          />
        </div>
      </div>
    </div>
  )
}
