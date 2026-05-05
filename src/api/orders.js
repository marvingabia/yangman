import { api } from './client'

export const ordersApi = {
  /** Create a new order with design + variant info */
  create: (payload) => api.post('/orders', payload),

  /** Get order by ID (for tracking) */
  getById: (id) => api.get(`/orders/${id}`),

  /** Get all orders for current user */
  getMyOrders: () => api.get('/orders/me'),

  /** Admin: get all orders with filters */
  getAll: (params) => api.get('/orders', { params }),

  /** Admin: update order status */
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),

  /** Upload canvas design and get design ID back */
  uploadDesign: (formData) =>
    api.post('/designs/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  /** Reserve inventory before checkout */
  reserveInventory: (sku, qty) => api.post('/inventory/reserve', { sku, qty }),

  /** Get price for variant + design */
  getPrice: (size, layerCount, hasPrint) =>
    api.get('/pricing', { params: { size, layerCount, hasPrint } }),
}
