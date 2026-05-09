import { Geist } from 'next/font/google'
import './globals.css'
import Providers from '@/components/Providers'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist-sans' })

export const metadata = {
  title: { default: 'QASAF — Premium Clothing', template: '%s | QASAF' },
  description:
    'Premium clothing brand offering shirts, t-shirts, polo shirts, outerwear and trousers for the modern man.',
  keywords: ['QASAF', 'clothing', 'fashion', 'shirts', 'premium', 'Pakistan'],
  openGraph: {
    title: 'QASAF — Premium Clothing',
    description: 'Premium clothing for the modern man.',
    type: 'website',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={geist.variable} suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white antialiased">
        <Providers>
          <Navbar />
          <main className="flex-1 pt-16">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  )
}
