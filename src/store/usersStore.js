import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Tracks registered users (mock — replace with real API)
export const useUsersStore = create(
  persist(
    (set, get) => ({
      users: [],
      registerUser: (user) => {
        const exists = get().users.find((u) => u.email === user.email)
        if (!exists) set((s) => ({ users: [...s.users, { ...user, joinedAt: new Date().toISOString() }] }))
      },
      getAll: () => get().users,
    }),
    { name: 'yangman-users' }
  )
)
