'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTheme } from 'next-themes'
import {
  ShoppingBag,
  Heart,
  User,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'

const categories = [
  {
    name: 'Shirts',
    href: '/products?category=shirts',
    sub: [
      { name: 'Casual Shirts', href: '/products?category=shirts&subcategory=Casual+Shirts' },
      { name: 'Dress Shirts', href: '/products?category=shirts&subcategory=Dress+Shirts' },
      { name: 'Linen Shirts', href: '/products?category=shirts&subcategory=Linen+Shirts' },
    ],
  },
  { name: 'T-Shirts', href: '/products?category=t-shirts', sub: [] },
  { name: 'Polo Shirts', href: '/products?category=polo-shirts', sub: [] },
  {
    name: 'Outerwear',
    href: '/products?category=outerwear',
    sub: [
      { name: 'Hoodies', href: '/products?category=outerwear&subcategory=Hoodies' },
      { name: 'Sweatshirts', href: '/products?category=outerwear&subcategory=Sweatshirts' },
    ],
  },
  {
    name: 'Trousers',
    href: '/products?category=trousers',
    sub: [
      { name: 'Cotton Trousers', href: '/products?category=trousers&subcategory=Cotton+Trousers' },
      { name: 'Fleece Trousers', href: '/products?category=trousers&subcategory=Fleece+Trousers' },
    ],
  },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const [activeMenu, setActiveMenu] = useState(null)

  const pathname = usePathname()
  const { theme, setTheme, resolvedTheme } = useTheme()
  const { user, logout } = useAuthStore()
  const count = useCartStore((s) => s.count)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      window.location.href = `/products?search=${encodeURIComponent(searchQuery)}`
    }
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md shadow-sm'
          : 'bg-white dark:bg-neutral-950'
      } border-b border-neutral-100 dark:border-neutral-900`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0">
            <span className="text-xl font-bold tracking-[0.2em] text-neutral-900 dark:text-white">
              QASAF
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {categories.map((cat) => (
              <div
                key={cat.name}
                className="relative"
                onMouseEnter={() => setActiveMenu(cat.name)}
                onMouseLeave={() => setActiveMenu(null)}
              >
                <Link
                  href={cat.href}
                  className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-900"
                >
                  {cat.name}
                  {cat.sub.length > 0 && <ChevronDown size={14} />}
                </Link>

                {cat.sub.length > 0 && activeMenu === cat.name && (
                  <div className="absolute top-full left-0 mt-1 w-48 bg-white dark:bg-neutral-900 rounded-xl shadow-lg border border-neutral-100 dark:border-neutral-800 overflow-hidden">
                    {cat.sub.map((s) => (
                      <Link
                        key={s.name}
                        href={s.href}
                        className="block px-4 py-2.5 text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                      >
                        {s.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1">
            {/* Search */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2.5 rounded-xl text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
            >
              <Search size={18} />
            </button>

            {/* Theme Toggle */}
            <button
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="p-2.5 rounded-xl text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
            >
              {resolvedTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Wishlist */}
            <Link
              href={user ? '/wishlist' : '/login'}
              className="p-2.5 rounded-xl text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
            >
              <Heart size={18} />
            </Link>

            {/* Cart */}
            <Link
              href="/cart"
              className="relative p-2.5 rounded-xl text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
            >
              <ShoppingBag size={18} />
              {count > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-full text-[10px] font-bold flex items-center justify-center">
                  {count > 9 ? '9+' : count}
                </span>
              )}
            </Link>

            {/* User */}
            {user ? (
              <div className="relative group">
                <button className="flex items-center gap-2 pl-2 pr-3 py-2 rounded-xl text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors">
                  <div className="w-6 h-6 rounded-full bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center text-xs font-bold text-neutral-700 dark:text-neutral-300">
                    {user.name?.[0]?.toUpperCase()}
                  </div>
                  <span className="hidden sm:block text-sm font-medium">
                    {user.name?.split(' ')[0]}
                  </span>
                </button>
                <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-neutral-900 rounded-xl shadow-lg border border-neutral-100 dark:border-neutral-800 overflow-hidden opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-opacity">
                  {user.role === 'admin' && (
                    <Link
                      href="/admin"
                      className="block px-4 py-2.5 text-sm text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <Link
                    href="/profile"
                    className="block px-4 py-2.5 text-sm text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800"
                  >
                    My Profile
                  </Link>
                  <Link
                    href="/orders"
                    className="block px-4 py-2.5 text-sm text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800"
                  >
                    My Orders
                  </Link>
                  <hr className="border-neutral-100 dark:border-neutral-800" />
                  <button
                    onClick={logout}
                    className="block w-full text-left px-4 py-2.5 text-sm text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:bg-neutral-700 dark:hover:bg-neutral-100 transition-colors"
              >
                <User size={15} />
                Sign In
              </Link>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2.5 rounded-xl text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {searchOpen && (
          <div className="py-3 border-t border-neutral-100 dark:border-neutral-900">
            <form onSubmit={handleSearch} className="relative">
              <Search
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
              />
            </form>
          </div>
        )}
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-950 px-4 py-4">
          {categories.map((cat) => (
            <div key={cat.name}>
              <Link
                href={cat.href}
                className="block py-2.5 text-sm font-medium text-neutral-700 dark:text-neutral-300"
              >
                {cat.name}
              </Link>
              {cat.sub.map((s) => (
                <Link
                  key={s.name}
                  href={s.href}
                  className="block py-2 pl-4 text-sm text-neutral-500 dark:text-neutral-500"
                >
                  {s.name}
                </Link>
              ))}
            </div>
          ))}
          <hr className="my-3 border-neutral-100 dark:border-neutral-900" />
          {user ? (
            <button
              onClick={logout}
              className="block w-full text-left py-2.5 text-sm text-neutral-700 dark:text-neutral-300"
            >
              Logout
            </button>
          ) : (
            <Link href="/login" className="block py-2.5 text-sm font-medium text-neutral-900 dark:text-white">
              Sign In
            </Link>
          )}
        </div>
      )}
    </header>
  )
}
