import Link from 'next/link'
import Image from 'next/image'
import ProductCard from '@/components/product/ProductCard'
import { connectDB } from '@/lib/db'
import Product from '@/models/Product'
import { ArrowRight, Truck, RefreshCw, Shield, Headphones } from 'lucide-react'

async function getFeaturedProducts() {
  try {
    await connectDB()
    const products = await Product.find({ isFeatured: true, isActive: true })
      .sort({ createdAt: -1 })
      .limit(8)
      .lean()
    return JSON.parse(JSON.stringify(products))
  } catch {
    return []
  }
}

const categories = [
  {
    name: 'Shirts',
    href: '/products?category=shirts',
    image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=400',
  },
  {
    name: 'T-Shirts',
    href: '/products?category=t-shirts',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
  },
  {
    name: 'Outerwear',
    href: '/products?category=outerwear',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=400',
  },
  {
    name: 'Trousers',
    href: '/products?category=trousers',
    image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400',
  },
]

const features = [
  { icon: Truck, title: 'Free Shipping', desc: 'On orders above PKR 3,000' },
  { icon: RefreshCw, title: 'Easy Returns', desc: '7-day hassle-free returns' },
  { icon: Shield, title: 'Secure Payment', desc: '100% secure transactions' },
  { icon: Headphones, title: '24/7 Support', desc: 'Always here to help' },
]

export default async function HomePage() {
  const featuredProducts = await getFeaturedProducts()

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[88vh] flex items-center justify-center overflow-hidden bg-neutral-50 dark:bg-neutral-900">
        <div className="absolute inset-0">
          <Image
            src="/heroSectionImg.png"
            alt="QASAF Hero"
            fill
            priority
            className="object-cover opacity-20 dark:opacity-10"
            sizes="100vw"
          />
        </div>
        <div className="relative z-10 text-center max-w-3xl mx-auto px-4">
          <p className="text-xs font-semibold tracking-[0.4em] uppercase text-neutral-500 dark:text-neutral-400 mb-6">
            New Collection 2024
          </p>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-neutral-900 dark:text-white leading-[1.1] tracking-tight mb-6">
            Dress with
            <br />
            <span className="italic font-light">purpose.</span>
          </h1>
          <p className="text-lg text-neutral-500 dark:text-neutral-400 max-w-md mx-auto mb-10">
            Premium clothing crafted for those who value quality, style, and
            understated elegance.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/products"
              className="group flex items-center gap-2 px-8 py-3.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-sm font-semibold hover:bg-neutral-700 dark:hover:bg-neutral-100 transition-colors"
            >
              Shop Now
              <ArrowRight
                size={16}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
            <Link
              href="/products?featured=true"
              className="px-8 py-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-300 text-sm font-semibold hover:border-neutral-900 dark:hover:border-white transition-colors"
            >
              View Featured Products
            </Link>
          </div>
        </div>
      </section>

      {/* Features Bar */}
      <section className="border-y border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-neutral-100 dark:divide-neutral-900">
            {features.map((f) => (
              <div
                key={f.title}
                className="flex items-center gap-4 py-6 px-6"
              >
                <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center flex-shrink-0">
                  <f.icon
                    size={18}
                    className="text-neutral-700 dark:text-neutral-300"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                    {f.title}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-500">
                    {f.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-8">
          Shop by Category
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href={cat.href}
              className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-900"
            >
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105 opacity-80 dark:opacity-60"
                sizes="(max-width: 640px) 50vw, 25vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="text-white font-semibold text-lg">{cat.name}</p>
                <p className="text-white/70 text-sm mt-1 flex items-center gap-1 group-hover:gap-2 transition-all">
                  Shop Now <ArrowRight size={13} />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
            Featured Collection
          </h2>
          <Link
            href="/products?featured=true"
            className="flex items-center gap-1.5 text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
          >
            View All <ArrowRight size={15} />
          </Link>
        </div>

        {featuredProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-neutral-400">
            <p className="text-lg">No products yet.</p>
            <p className="text-sm mt-2">
              Run{' '}
              <code className="bg-neutral-100 dark:bg-neutral-900 px-2 py-1 rounded-lg text-xs">
                POST /api/seed
              </code>{' '}
              to seed the database.
            </p>
          </div>
        )}
      </section>

      {/* Promo Banner */}
      <section className="mx-4 sm:mx-6 lg:mx-8 mb-16 max-w-7xl xl:mx-auto rounded-3xl overflow-hidden bg-neutral-900 dark:bg-neutral-100">
        <div className="flex flex-col md:flex-row items-center justify-between px-10 py-14 gap-6">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-neutral-400 dark:text-neutral-600 mb-3">
              Limited Offer
            </p>
            <h2 className="text-3xl font-bold text-white dark:text-neutral-900">
              Free shipping on
              <br />
              orders over PKR 3,000
            </h2>
          </div>
          <Link
            href="/products"
            className="flex-shrink-0 flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white text-sm font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            Shop Now <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </>
  )
}
