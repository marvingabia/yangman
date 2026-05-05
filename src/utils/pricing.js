/** Base prices per size tier */
const SIZE_MODIFIERS = { XS: 0, S: 0, M: 0, L: 0, XL: 50, '2XL': 80, '3XL': 120 }
const BASE_PRICE = 350 // PHP

/**
 * Calculate shirt price based on variant + design complexity
 * @param {string} size
 * @param {number} layerCount - number of canvas layers
 * @param {boolean} hasPrint - has custom print
 * @returns {number} price in PHP
 */
export function calculatePrice(size = 'M', layerCount = 0, hasPrint = false) {
  const sizeAddon = SIZE_MODIFIERS[size] ?? 0
  const designAddon = hasPrint ? Math.min(layerCount * 15, 150) : 0
  return BASE_PRICE + sizeAddon + designAddon
}

/**
 * Format PHP currency
 * @param {number} amount
 */
export function formatPHP(amount) {
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(amount)
}

/**
 * Check if stock is low
 * @param {number} stock
 * @param {number} reorderPoint
 */
export function isLowStock(stock, reorderPoint = 10) {
  return stock <= reorderPoint
}
