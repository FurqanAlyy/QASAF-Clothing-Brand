'use client'

import { create } from 'zustand'
import { useAuthStore } from './authStore'

export const useWishlistStore = create((set, get) => ({
  items: [],
  isLoading: false,

  isWishlisted: (productId) =>
    get().items.some(
      (item) => item._id === productId || item === productId
    ),

  fetchWishlist: async () => {
    set({ isLoading: true })
    try {
      const { authFetch } = useAuthStore.getState()
      const res = await authFetch('/api/wishlist')
      const data = await res.json()
      if (data.success) set({ items: data.wishlist })
    } catch {}
    set({ isLoading: false })
  },

  toggleWishlist: async (productId) => {
    const { authFetch } = useAuthStore.getState()
    const res = await authFetch('/api/wishlist', {
      method: 'POST',
      body: JSON.stringify({ productId }),
    })
    const data = await res.json()
    if (data.success) {
      if (data.wishlisted) {
        set((state) => ({ items: [...state.items, { _id: productId }] }))
      } else {
        set((state) => ({
          items: state.items.filter(
            (item) => item._id !== productId && item !== productId
          ),
        }))
      }
    }
    return data
  },
}))
