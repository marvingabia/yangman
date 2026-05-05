import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const existing = get().items.find((i) => i.sku === item.sku && i.designId === item.designId)
        if (existing) {
          set((s) => ({
            items: s.items.map((i) =>
              i.sku === item.sku && i.designId === item.designId
                ? { ...i, qty: i.qty + item.qty }
                : i
            ),
          }))
        } else {
          set((s) => ({ items: [...s.items, { ...item, cartId: crypto.randomUUID() }] }))
        }
      },

      removeItem: (cartId) =>
        set((s) => ({ items: s.items.filter((i) => i.cartId !== cartId) })),

      updateQty: (cartId, qty) =>
        set((s) => ({
          items: s.items.map((i) => (i.cartId === cartId ? { ...i, qty } : i)),
        })),

      clearCart: () => set({ items: [] }),

      get total() {
        return get().items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0)
      },

      get itemCount() {
        return get().items.reduce((sum, i) => sum + i.qty, 0)
      },
    }),
    { name: 'yangman-cart' }
  )
)
