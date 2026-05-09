'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isLoading: false,

      setAuth: (user, accessToken) => set({ user, accessToken }),
      setUser: (user) => set({ user }),
      setLoading: (isLoading) => set({ isLoading }),

      logout: async () => {
        const { accessToken } = get()
        try {
          await fetch('/api/auth/logout', {
            method: 'POST',
            headers: { Authorization: `Bearer ${accessToken}` },
          })
        } catch {}
        set({ user: null, accessToken: null })
      },

      refreshToken: async () => {
        try {
          const res = await fetch('/api/auth/refresh', { method: 'POST' })
          const data = await res.json()
          if (data.success) {
            set({ accessToken: data.accessToken })
            return data.accessToken
          }
          set({ user: null, accessToken: null })
          return null
        } catch {
          set({ user: null, accessToken: null })
          return null
        }
      },

      authFetch: async (url, options = {}) => {
        const { accessToken, refreshToken } = get()
        let token = accessToken

        const makeRequest = (t) =>
          fetch(url, {
            ...options,
            headers: {
              'Content-Type': 'application/json',
              ...options.headers,
              Authorization: `Bearer ${t}`,
            },
          })

        let res = await makeRequest(token)

        if (res.status === 401) {
          token = await refreshToken()
          if (!token) return res
          res = await makeRequest(token)
        }

        return res
      },
    }),
    {
      name: 'qasaf-auth',
      partialize: (state) => ({ user: state.user, accessToken: state.accessToken }),
    }
  )
)
