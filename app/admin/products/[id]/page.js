'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import ImageUploader from '@/components/admin/ImageUploader'
import toast from 'react-hot-toast'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { slugify } from '@/lib/utils'

const CATEGORIES = ['shirts', 't-shirts', 'polo-shirts', 'outerwear', 'trousers']
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

export default function EditProductPage() {
  const { id } = useParams()
  const { authFetch } = useAuthStore()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(null)
  const [variants, setVariants] = useState([])

  useEffect(() => {
    const fetchProduct = async () => {
      const res = await authFetch(`/api/products/${id}`)
      const data = await res.json()
      if (data.success) {
        const p = data.product
        setForm({
          name: p.name,
          slug: p.slug,
          description: p.description,
          price: String(p.price),
          comparePrice: String(p.comparePrice || ''),
          category: p.category,
          subcategory: p.subcategory || '',
          images: p.images || [],
          isFeatured: p.isFeatured || false,
          isActive: p.isActive !== false,
          tags: (p.tags || []).join(', '),
        })
        setVariants(
          (p.variants || []).map((v) => ({
            size: v.size,
            color: v.color,
            colorHex: v.colorHex || '#000000',
            stock: v.stock,
          }))
        )
      } else {
        toast.error('Product not found')
        router.push('/admin/products')
      }
      setLoading(false)
    }
    fetchProduct()
  }, [id])

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  const handleNameChange = (name) => {
    set('name', name)
    set('slug', slugify(name))
  }

  const addVariant = () =>
    setVariants((v) => [...v, { size: 'M', color: '', colorHex: '#000000', stock: 10 }])

  const removeVariant = (i) => setVariants((v) => v.filter((_, idx) => idx !== i))

  const setVariant = (i, key, val) =>
    setVariants((v) => v.map((item, idx) => (idx === i ? { ...item, [key]: val } : item)))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    const payload = {
      ...form,
      price: parseFloat(form.price),
      comparePrice: parseFloat(form.comparePrice) || 0,
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      variants: variants.map((v) => ({ ...v, stock: parseInt(v.stock) })),
    }

    const res = await authFetch(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
    const data = await res.json()
    setSaving(false)

    if (data.success) {
      toast.success('Product updated!')
      router.push('/admin/products')
    } else {
      toast.error(data.message || 'Failed to update product')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="w-6 h-6 border-2 border-neutral-900 dark:border-white border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!form) return null

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link href="/admin/products">
          <button
            type="button"
            className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-500"
          >
            <ArrowLeft size={16} />
          </button>
        </Link>
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">Edit Product</h1>
      </div>

      {/* Basic Info */}
      <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-6 space-y-4">
        <h2 className="font-semibold text-neutral-900 dark:text-white">Basic Information</h2>
        <Input
          label="Product Name"
          value={form.name}
          onChange={(e) => handleNameChange(e.target.value)}
          required
        />
        <Input
          label="Slug"
          value={form.slug}
          onChange={(e) => set('slug', e.target.value)}
          required
        />
        <div>
          <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5">
            Description
          </label>
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Price (PKR)"
            type="number"
            value={form.price}
            onChange={(e) => set('price', e.target.value)}
            required
            min="0"
          />
          <Input
            label="Compare Price (PKR)"
            type="number"
            value={form.comparePrice}
            onChange={(e) => set('comparePrice', e.target.value)}
            min="0"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => set('category', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Subcategory"
            value={form.subcategory}
            onChange={(e) => set('subcategory', e.target.value)}
            placeholder="e.g. Dress Shirts"
          />
        </div>
        <Input
          label="Tags (comma separated)"
          value={form.tags}
          onChange={(e) => set('tags', e.target.value)}
          placeholder="oxford, formal, cotton"
        />
        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => set('isFeatured', e.target.checked)}
            />
            Featured product
          </label>
          <label className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => set('isActive', e.target.checked)}
            />
            Active (visible to customers)
          </label>
        </div>
      </div>

      {/* Images */}
      <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-6 space-y-3">
        <h2 className="font-semibold text-neutral-900 dark:text-white">Images</h2>
        <ImageUploader value={form.images} onChange={(imgs) => set('images', imgs)} />
      </div>

      {/* Variants */}
      <div className="border border-neutral-100 dark:border-neutral-900 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-neutral-900 dark:text-white">Variants</h2>
          <Button type="button" size="sm" variant="secondary" onClick={addVariant}>
            <Plus size={13} /> Add Variant
          </Button>
        </div>
        <div className="grid grid-cols-4 gap-2 text-xs font-semibold text-neutral-500 uppercase tracking-wider px-1">
          <span>Size</span>
          <span>Color</span>
          <span>Hex</span>
          <span>Stock</span>
        </div>
        {variants.map((v, i) => (
          <div key={i} className="flex gap-2 items-center">
            <select
              value={v.size}
              onChange={(e) => setVariant(i, 'size', e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none"
            >
              {SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input
              value={v.color}
              onChange={(e) => setVariant(i, 'color', e.target.value)}
              placeholder="Black"
              className="flex-1 px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none"
            />
            <input
              type="color"
              value={v.colorHex}
              onChange={(e) => setVariant(i, 'colorHex', e.target.value)}
              className="w-10 h-10 rounded-xl border border-neutral-200 dark:border-neutral-700 cursor-pointer p-1"
            />
            <input
              type="number"
              value={v.stock}
              onChange={(e) => setVariant(i, 'stock', e.target.value)}
              min="0"
              className="w-20 px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none"
            />
            {variants.length > 1 && (
              <button
                type="button"
                onClick={() => removeVariant(i)}
                className="p-2 rounded-xl text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <Button type="submit" size="lg" loading={saving}>
          Save Changes
        </Button>
        <Link href="/admin/products">
          <Button type="button" variant="secondary" size="lg">
            Cancel
          </Button>
        </Link>
      </div>
    </form>
  )
}
