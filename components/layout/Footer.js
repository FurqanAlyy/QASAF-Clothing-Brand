import Link from 'next/link'
import { Globe, MessageCircle, Share2 } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-950 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <span className="text-2xl font-bold tracking-[0.2em] text-neutral-900 dark:text-white">
              QASAF
            </span>
            <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-500 leading-relaxed">
              Premium clothing crafted for the modern man. Quality, style, and comfort — without compromise.
            </p>
            <div className="flex gap-3 mt-5">
              {[Globe, MessageCircle, Share2].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 flex items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-900 hover:text-neutral-900 dark:hover:border-white dark:hover:text-white transition-colors"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-xs font-semibold tracking-widest uppercase text-neutral-900 dark:text-white mb-4">
              Shop
            </h3>
            <ul className="space-y-2.5">
              {[
                ['Shirts', '/products?category=shirts'],
                ['T-Shirts', '/products?category=t-shirts'],
                ['Polo Shirts', '/products?category=polo-shirts'],
                ['Outerwear', '/products?category=outerwear'],
                ['Trousers', '/products?category=trousers'],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-sm text-neutral-500 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-xs font-semibold tracking-widest uppercase text-neutral-900 dark:text-white mb-4">
              Support
            </h3>
            <ul className="space-y-2.5">
              {[
                ['Size Guide', '#'],
                ['Shipping & Returns', '#'],
                ['Order Tracking', '/orders'],
                ['Contact Us', '#'],
                ['FAQ', '#'],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-sm text-neutral-500 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-semibold tracking-widest uppercase text-neutral-900 dark:text-white mb-4">
              Contact
            </h3>
            <ul className="space-y-2.5">
              <li className="text-sm text-neutral-500 dark:text-neutral-500">
                Lahore, Pakistan
              </li>
              <li>
                <a
                  href="mailto:support@qasaf.com"
                  className="text-sm text-neutral-500 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
                >
                  support@qasaf.com
                </a>
              </li>
              <li>
                <a
                  href="tel:+924212345678"
                  className="text-sm text-neutral-500 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
                >
                  +92 42 1234 5678
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-neutral-100 dark:border-neutral-900 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-neutral-400 dark:text-neutral-600">
            © {new Date().getFullYear()} QASAF. All rights reserved.
          </p>
          <div className="flex gap-5">
            {['Privacy Policy', 'Terms of Service'].map((item) => (
              <a
                key={item}
                href="#"
                className="text-xs text-neutral-400 dark:text-neutral-600 hover:text-neutral-700 dark:hover:text-neutral-400 transition-colors"
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
