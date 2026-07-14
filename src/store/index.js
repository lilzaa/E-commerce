import { create } from 'zustand'
import { api, getToken, ResponseError } from '../api/client'

export const useAuthStore = create((set, get) => ({
  user: null,
  token: getToken(),
  loading: true,
  initialized: false,

  init: async () => {
    if (!get().token) { set({ loading: false, initialized: true }); return }
    try {
      const user = await api.getMe()
      set({ user, loading: false, initialized: true })
    } catch {
      set({ token: null, loading: false, initialized: true })
    }
  },

  login: async (creds) => {
    const { token, user } = await api.login(creds)
    set({ token, user })
    return user
  },
  register: async (data) => {
    const { token, user } = await api.register(data)
    set({ token, user })
    return user
  },
  logout: () => { api.logout(); set({ token: null, user: null }) },
  updateProfile: async (updates) => {
    const user = await api.updateProfile(updates)
    set({ user })
    return user
  },
  isAdmin: () => get().user?.role === 'admin',
}))

export const useCartStore = create((set, get) => ({
  items: [],
  loading: false,
  fetch: async () => {
    const { user } = useAuthStore.getState()
    if (!user) { set({ items: [] }); return }
    set({ loading: true })
    try { const items = await api.getCart(); set({ items, loading: false }) }
    catch { set({ loading: false }) }
  },
  add: async (productId, qty = 1) => {
    const { user } = useAuthStore.getState()
    if (!user) throw new ResponseError(401, 'Please sign in to add to cart')
    const items = await api.addToCart(productId, qty)
    set({ items })
  },
  updateQty: async (productId, qty) => {
    const items = await api.updateCartItem(productId, qty)
    set({ items })
  },
  remove: async (productId) => {
    const items = await api.removeFromCart(productId)
    set({ items })
  },
  clear: async () => { await api.clearCart(); set({ items: [] }) },
  count: () => get().items.reduce((s, i) => s + i.qty, 0),
}))

export const useWishlistStore = create((set, get) => ({
  ids: [],
  fetch: async () => {
    const { user } = useAuthStore.getState()
    if (!user) { set({ ids: [] }); return }
    const ids = await api.getWishlist()
    set({ ids })
  },
  toggle: async (productId) => {
    const { user } = useAuthStore.getState()
    if (!user) throw new ResponseError(401, 'Please sign in to use wishlist')
    const ids = await api.toggleWishlist(productId)
    set({ ids })
  },
  has: (id) => get().ids.includes(id),
}))

export const useToastStore = create((set) => ({
  toasts: [],
  push: (message, type = 'success') => {
    const id = Date.now() + Math.random()
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3500)
  },
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))
