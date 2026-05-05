import { api } from './client'

export const inventoryApi = {
  /** Get all inventory items with variants */
  getAll: (params) => api.get('/inventory', { params }),

  /** Get single product with all SKU variants */
  getProduct: (productId) => api.get(`/inventory/${productId}`),

  /** Admin: update stock level for a SKU */
  updateStock: (sku, stock) => api.patch(`/inventory/sku/${sku}`, { stock }),

  /** Admin: get low-stock alerts */
  getLowStock: () => api.get('/inventory/alerts/low-stock'),

  /** Admin: get inventory analytics */
  getAnalytics: () => api.get('/inventory/analytics'),

  /** Export inventory as CSV */
  exportCSV: () => api.get('/inventory/export', { responseType: 'blob' }),
}
