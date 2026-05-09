'use client'

import { create } from 'zustand'
import { useAuthStore } from './authStore'

export const useCartStore = create((set, get) => ({
  items: [],
  isLoading: false,

  get total() {
    return get().items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  },

  get count() {
    return get().items.reduce((sum, item) => sum + item.quantity, 0)
  },

  fetchCart: async () => {
    set({ isLoading: true })
    try {
      const { authFetch } = useAuthStore.getState()
      const res = await authFetch('/api/cart')
      const data = await res.json()
      if (data.success) set({ items: data.cart.items || [] })
    } catch {}
    set({ isLoading: false })
  },

  addItem: async (productId, quantity, size, color) => {
    const { authFetch } = useAuthStore.getState()
    const res = await authFetch('/api/cart', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity, size, color }),
    })
    const data = await res.json()
    if (data.success) set({ items: data.cart.items || [] })
    return data
  },

  updateItem: async (itemId, quantity) => {
    const { authFetch } = useAuthStore.getState()
    const res = await authFetch('/api/cart', {
      method: 'PUT',
      body: JSON.stringify({ itemId, quantity }),
    })
    const data = await res.json()
    if (data.success) set({ items: data.cart.items || [] })
    return data
  },

  removeItem: async (itemId) => {
    const { authFetch } = useAuthStore.getState()
    const res = await authFetch(`/api/cart?itemId=${itemId}`, {
      method: 'DELETE',
    })
    const data = await res.json()
    if (data.success) set({ items: data.cart.items || [] })
    return data
  },

  clearCart: () => set({ items: [] }),
}))
