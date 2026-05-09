'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const { setAuth } = useAuthStore()
  const router = useRouter()

  const validate = () => {
    const e = {}
    if (!form.email) e.email = 'Email is required'
    if (!form.password) e.password = 'Password is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (data.success) {
        setAuth(data.user, data.accessToken)
        toast.success(`Welcome back, ${data.user.name.split(' ')[0]}!`)
        router.push('/')
      } else {
        toast.error(data.message || 'Invalid credentials')
      }
    } catch {
      toast.error('Something went wrong. Try again.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <Link href="/" className="text-2xl font-bold tracking-[0.2em]">
            QASAF
          </Link>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white mt-6">
            Welcome back
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-500 mt-1">
            Sign in to your account
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-2xl p-8 space-y-5 shadow-sm"
        >
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            error={errors.email}
            placeholder="you@example.com"
            autoComplete="email"
          />
          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            error={errors.password}
            placeholder="••••••••"
            autoComplete="current-password"
          />

          <Button type="submit" size="lg" loading={loading} className="w-full">
            Sign In
          </Button>

          <p className="text-center text-sm text-neutral-500 dark:text-neutral-500">
            Don&apos;t have an account?{' '}
            <Link
              href="/register"
              className="font-medium text-neutral-900 dark:text-white hover:underline"
            >
              Create one
            </Link>
          </p>
        </form>

        <div className="mt-4 p-4 bg-neutral-50 dark:bg-neutral-900 rounded-xl border border-neutral-100 dark:border-neutral-800">
          <p className="text-xs text-neutral-500 dark:text-neutral-500 font-medium mb-2">
            Demo credentials:
          </p>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            User: ahmed@example.com / password123
          </p>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Admin: admin@qasaf.com / Admin@123456
          </p>
        </div>
      </div>
    </div>
  )
}
