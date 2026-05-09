'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  BarChart3,
  LogOut,
} from 'lucide-react'

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/users', label: 'Users', icon: Users },
]

export default function AdminLayout({ children }) {
  const { user, logout } = useAuthStore()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!user) return router.push('/login')
    if (user.role !== 'admin') return router.push('/')
  }, [user, router])

  if (!user || user.role !== 'admin') return null

  const isActive = (href, exact) =>
    exact ? pathname === href : pathname.startsWith(href)

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      {/* Sidebar */}
      <aside className="w-60 flex-shrink-0 border-r border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-950 hidden lg:flex flex-col">
        <div className="p-5 border-b border-neutral-100 dark:border-neutral-900">
          <p className="text-xs font-semibold tracking-widest uppercase text-neutral-500 dark:text-neutral-500">
            Admin Panel
          </p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive(item.href, item.exact)
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <item.icon size={16} />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-neutral-100 dark:border-neutral-900">
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-neutral-900 dark:hover:text-white transition-colors"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {/* Mobile nav */}
        <div className="lg:hidden flex gap-1 overflow-x-auto px-4 py-2 border-b border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-950">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                isActive(item.href, item.exact)
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900'
              }`}
            >
              <item.icon size={13} />
              {item.label}
            </Link>
          ))}
        </div>
        <div className="p-6 overflow-auto">{children}</div>
      </div>
    </div>
  )
}
