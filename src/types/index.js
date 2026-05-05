/**
 * @typedef {Object} ShirtVariant
 * @property {string} sku
 * @property {string} size - XS|S|M|L|XL|2XL|3XL
 * @property {string} color
 * @property {number} stock
 * @property {number} price
 */

/**
 * @typedef {Object} CanvasLayer
 * @property {string} id
 * @property {'text'|'image'|'shape'} type
 * @property {Object} fabricObject
 * @property {boolean} visible
 * @property {boolean} locked
 * @property {string} name
 */

/**
 * @typedef {Object} Order
 * @property {string} id
 * @property {string} status - pending|confirmed|printing|shipped|delivered|cancelled
 * @property {OrderItem[]} items
 * @property {number} total
 * @property {string} createdAt
 * @property {Object} customer
 */

/**
 * @typedef {Object} OrderItem
 * @property {string} sku
 * @property {string} designId
 * @property {number} qty
 * @property {number} unitPrice
 * @property {string} size
 * @property {string} color
 */

/**
 * @typedef {Object} InventoryItem
 * @property {string} productId
 * @property {string} name
 * @property {ShirtVariant[]} variants
 * @property {string} supplierId
 * @property {number} reorderPoint
 * @property {number} leadTimeDays
 */
