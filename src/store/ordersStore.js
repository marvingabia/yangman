import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useOrdersStore = create(
  persist(
    (set, get) => ({
      orders: [], // { id, userId, userEmail, userName, items, total, status, createdAt }

      placeOrder: (user, cartItems) => {
        const order = {
          id: 'ORD-' + Date.now(),
          userId: user.email,
          userEmail: user.email,
          userName: user.name,
          items: cartItems,
          total: cartItems.reduce((s, i) => s + i.unitPrice * i.qty, 0),
          status: 'pending',
          createdAt: new Date().toISOString(),
        }
        set((s) => ({ orders: [order, ...s.orders] }))
        return order
      },

      getMyOrders: (email) => get().orders.filter((o) => o.userId === email),

      updateStatus: (id, status) =>
        set((s) => ({ orders: s.orders.map((o) => o.id === id ? { ...o, status } : o) })),
    }),
    { name: 'yangman-orders' }
  )
)
