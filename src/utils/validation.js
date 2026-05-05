const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp']

/**
 * Validate uploaded image file
 * @param {File} file
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateImageFile(file) {
  if (!file) return { valid: false, error: 'No file selected' }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { valid: false, error: 'Only PNG, JPG, SVG, or WEBP files are allowed' }
  }
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'File must be under 5MB' }
  }
  return { valid: true }
}

/**
 * Validate checkout form fields
 * @param {Object} form
 */
export function validateCheckoutForm(form) {
  const errors = {}
  if (!form.name?.trim()) errors.name = 'Name is required'
  if (!form.email?.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errors.email = 'Valid email required'
  if (!form.phone?.match(/^(\+63|0)\d{10}$/)) errors.phone = 'Valid PH phone required'
  if (!form.address?.trim()) errors.address = 'Delivery address is required'
  return errors
}
