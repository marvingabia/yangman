import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useFeedbackStore = create(
  persist(
    (set, get) => ({
      feedbacks: [], // { id, userId, userName, rating, message, createdAt }

      submit: (user, rating, message) => {
        const fb = {
          id: 'FB-' + Date.now(),
          userId: user.email,
          userName: user.name,
          rating,
          message,
          createdAt: new Date().toISOString(),
        }
        set((s) => ({ feedbacks: [fb, ...s.feedbacks] }))
      },

      getAll: () => get().feedbacks,
    }),
    { name: 'yangman-feedback' }
  )
)
