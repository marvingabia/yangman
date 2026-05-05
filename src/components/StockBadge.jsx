import { isLowStock } from '../utils/pricing'

/**
 * @param {{ stock: number, reorderPoint?: number }} props
 */
export default function StockBadge({ stock, reorderPoint = 10 }) {
  if (stock === 0) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">
        Out of Stock
      </span>
    )
  }
  if (isLowStock(stock, reorderPoint)) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-700">
        Low Stock ({stock})
      </span>
    )
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
      In Stock ({stock})
    </span>
  )
}
