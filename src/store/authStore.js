import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null, // { name, email, role: 'user'|'admin' }
      token: null,

      login: (user, token) => {
        localStorage.setItem('yangman_token', token)
        set({ user, token })
      },

      logout: () => {
        localStorage.removeItem('yangman_token')
        set({ user: null, token: null })
      },
    }),
    { name: 'yangman-auth' }
  )
)
