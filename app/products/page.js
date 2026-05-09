'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import ProductCard from '@/components/product/ProductCard'
import ProductFilters from '@/components/product/ProductFilters'
import { ProductGridSkeleton } from '@/components/ui/Skeleton'
import { SlidersHorizontal, X } from 'lucide-react'

function ProductsContent() {
  const searchParams = useSearchParams()
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true)
      const res = await fetch(`/api/products?${searchParams.toString()}`)
      const data = await res.json()
      if (data.success) {
        setProducts(data.products.map((p) => ({ ...p, _id: p._id.toString() })))
        setPagination(data.pagination)
      }
      setLoading(false)
    }
    fetchProducts()
  }, [searchParams])

  const goToPage = (page) => {
    const params = new URLSearchParams(searchParams)
    params.set('page', page)
    window.history.pushState({}, '', `/products?${params.toString()}`)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white">
            {searchParams.get('search')
              ? `Results for "${searchParams.get('search')}"`
              : searchParams.get('category')
              ? searchParams.get('category').charAt(0).toUpperCase() +
                searchParams.get('category').slice(1)
              : 'All Products'}
          </h1>
          {pagination && (
            <p className="text-sm text-neutral-500 dark:text-neutral-500 mt-1">
              {pagination.total} products
            </p>
          )}
        </div>
        <button
          onClick={() => setFiltersOpen(!filtersOpen)}
          className="lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-sm font-medium text-neutral-700 dark:text-neutral-300"
        >
          <SlidersHorizontal size={16} />
          Filters
        </button>
      </div>

      <div className="flex gap-8">
        {/* Filters Sidebar - Desktop */}
        <aside className="hidden lg:block w-56 flex-shrink-0">
          <div className="sticky top-24">
            <ProductFilters />
          </div>
        </aside>

        {/* Mobile Filters Drawer */}
        {filtersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setFiltersOpen(false)}
            />
            <div className="absolute right-0 top-0 h-full w-80 bg-white dark:bg-neutral-950 shadow-xl p-6 overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-semibold text-neutral-900 dark:text-white">
                  Filters
                </h2>
                <button onClick={() => setFiltersOpen(false)}>
                  <X size={20} />
                </button>
              </div>
              <ProductFilters />
            </div>
          </div>
        )}

        {/* Products Grid */}
        <div className="flex-1">
          {loading ? (
            <ProductGridSkeleton />
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-xl font-medium text-neutral-400 dark:text-neutral-600">
                No products found
              </p>
              <p className="text-sm text-neutral-400 dark:text-neutral-600 mt-2">
                Try adjusting your filters
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {pagination && pagination.pages > 1 && (
                <div className="flex justify-center gap-2 mt-12">
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => goToPage(page)}
                        className={`w-10 h-10 rounded-xl text-sm font-medium transition-colors ${
                          page === pagination.page
                            ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                            : 'border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-neutral-900 dark:hover:border-white'
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-10"><ProductGridSkeleton /></div>}>
      <ProductsContent />
    </Suspense>
  )
}
