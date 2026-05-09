'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useAuthStore } from '@/store/authStore'
import { formatPrice } from '@/lib/utils'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Package,
  Star,
} from 'lucide-react'

export default function AdminProductsPage() {
  const { authFetch } = useAuthStore()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)

  const fetchProducts = async () => {
    setLoading(true)
    const params = new URLSearchParams({ page, limit: 20 })
    if (search) params.set('search', search)
    const res = await authFetch(`/api/products?${params}`)
    const data = await res.json()
    if (data.success) {
      setProducts(data.products)
      setPagination(data.pagination)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchProducts()
  }, [page, search])

  const deactivate = async (id) => {
    const res = await authFetch(`/api/products/${id}`, { method: 'DELETE' })
    const data = await res.json()
    if (data.success) {
      toast.success('Product deactivated')
      fetchProducts()
    } else {
      toast.error(data.message || 'Failed')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
          Products
        </h1>
        <Link href="/admin/products/new">
          <Button size="sm">
            <Plus size={15} /> Add Product
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={15}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
        />
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          placeholder="Search products..."
          className="w-full max-w-sm pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
        />
      </div>

      {/* Table */}
      <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="text-center py-20 text-neutral-400">Loading...</div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <Package size={40} className="mx-auto text-neutral-300 dark:text-neutral-700 mb-3" />
            <p className="text-neutral-400">No products found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900/50">
                  {['Product', 'Category', 'Price', 'Stock', 'Rating', 'Actions'].map(
                    (h) => (
                      <th
                        key={h}
                        className="text-left px-4 py-3 text-xs font-semibold text-neutral-500 dark:text-neutral-500 uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50 dark:divide-neutral-900">
                {products.map((product) => {
                  const totalStock = product.variants?.reduce(
                    (s, v) => s + v.stock,
                    0
                  )
                  return (
                    <tr
                      key={product._id}
                      className="hover:bg-neutral-50 dark:hover:bg-neutral-900/30 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-900 flex-shrink-0">
                            {product.images?.[0] ? (
                              <Image
                                src={product.images[0]}
                                alt={product.name}
                                fill
                                className="object-cover"
                                sizes="40px"
                              />
                            ) : (
                              <div className="absolute inset-0 flex items-center justify-center">
                                <Package size={14} className="text-neutral-300" />
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-neutral-900 dark:text-white line-clamp-1">
                              {product.name}
                            </p>
                            <p className="text-xs text-neutral-400">{product.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge>{product.category}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-neutral-900 dark:text-white">
                        {formatPrice(product.price)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            totalStock === 0
                              ? 'danger'
                              : totalStock < 10
                              ? 'warning'
                              : 'success'
                          }
                        >
                          {totalStock}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 text-sm">
                          <Star
                            size={12}
                            className="text-amber-400 fill-amber-400"
                          />
                          {product.ratings?.average || '—'}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Link href={`/admin/products/${product._id}`}>
                            <button className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors">
                              <Edit2 size={14} />
                            </button>
                          </Link>
                          <button
                            onClick={() => deactivate(product._id)}
                            className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-9 h-9 rounded-xl text-sm font-medium transition-colors ${
                p === page
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                  : 'border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
