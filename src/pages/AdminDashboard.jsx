import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LogOut, Package, ShoppingBag, AlertTriangle, TrendingUp,
  Users, RefreshCw, Plus, Save, X, Upload, Pencil, Star,
  MessageSquare, BarChart2, MapPin, CreditCard, CheckCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'
import { useOrdersStore } from '../store/ordersStore'
import { useFeedbackStore } from '../store/feedbackStore'
import { useUsersStore } from '../store/usersStore'
import { useBranchStore } from '../store/branchStore'
import OrderStatusBadge from '../components/OrderStatusBadge'
import StockBadge from '../components/StockBadge'

// ─── Constants ────────────────────────────────────────────────────────────────
const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL']
const COLORS = ['White', 'Black', 'Navy', 'Red', 'Gray', 'Yellow']
const ORDER_STATUSES = ['pending', 'confirmed', 'printing', 'shipped', 'delivered', 'cancelled']
const REPORT_STATUSES = ['pending', 'reviewed', 'approved']

const DEFAULT_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Classic Tee',
    description: 'Premium cotton t-shirt',
    image: null,
    maxStock: 100,
    variants: [
      { id: 'v1', size: 'S', color: 'White', stock: 25, price: 350 },
      { id: 'v2', size: 'M', color: 'White', stock: 8, price: 350 },
      { id: 'v3', size: 'L', color: 'Black', stock: 3, price: 350 },
      { id: 'v4', size: 'XL', color: 'Navy', stock: 0, price: 380 },
    ],
  },
  {
    id: 'prod-2',
    name: 'Polo Shirt',
    description: 'Breathable polo for everyday wear',
    image: null,
    maxStock: 80,
    variants: [
      { id: 'v5', size: 'M', color: 'White', stock: 15, price: 450 },
      { id: 'v6', size: 'L', color: 'Gray', stock: 7, price: 450 },
      { id: 'v7', size: 'XL', color: 'Navy', stock: 2, price: 480 },
    ],
  },
]

function loadProducts() {
  try {
    const raw = localStorage.getItem('yangman-products')
    if (raw) return JSON.parse(raw)
  } catch (_) {}
  return DEFAULT_PRODUCTS
}

function saveProducts(products) {
  localStorage.setItem('yangman-products', JSON.stringify(products))
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatCurrency(n) {
  return '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })
}

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  )
}

function StarRating({ rating }) {
  return (
    <span className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={14}
          className={s <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
        />
      ))}
    </span>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const { orders: allOrders, updateStatus } = useOrdersStore()
  const { feedbacks } = useFeedbackStore()
  const { users: allUsers } = useUsersStore()
  const { branches, reports: branchReports, updateReportStatus } = useBranchStore()

  // ── Tab state ──
  const [activeTab, setActiveTab] = useState('overview')

  // ── Products state ──
  const [products, setProducts] = useState(loadProducts)

  // ── Edit stock modal ──
  const [editStock, setEditStock] = useState(null) // { productId, variantId }
  const [stockValue, setStockValue] = useState('')

  // ── Add product modal ──
  const [showAddProduct, setShowAddProduct] = useState(false)
  const [newProduct, setNewProduct] = useState({ name: '', description: '', maxStock: 100 })
  const [newVariants, setNewVariants] = useState([
    { size: 'M', color: 'White', stock: 0, price: 350 },
  ])

  // ── Image upload refs ──
  const imageInputRef = useRef(null)
  const [uploadingProductId, setUploadingProductId] = useState(null)

  // ─── Derived data ──────────────────────────────────────────────────────────
  const lowStockItems = products.flatMap((p) =>
    p.variants
      .filter((v) => v.stock <= 10)
      .map((v) => ({ ...v, productName: p.name, productId: p.id }))
  )

  const totalRevenue = allOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((s, o) => s + (o.total || 0), 0)

  // Payment method breakdown (derived from orders)
  const paymentBreakdown = allOrders.reduce(
    (acc, o) => {
      const method = (o.paymentMethod || 'cod').toLowerCase()
      if (method.includes('gcash')) {
        acc.gcash.count++
        acc.gcash.total += o.total || 0
      } else if (method.includes('credit') || method.includes('card')) {
        acc.credit.count++
        acc.credit.total += o.total || 0
      } else {
        acc.cod.count++
        acc.cod.total += o.total || 0
      }
      return acc
    },
    {
      gcash: { count: 0, total: 0 },
      cod: { count: 0, total: 0 },
      credit: { count: 0, total: 0 },
    }
  )

  // Branch summary from reports
  const branchSummary = branches.map((b) => {
    const bReports = branchReports.filter((r) => r.branchId === b.id)
    const totalSales = bReports.reduce((s, r) => s + (r.totalSales || 0), 0)
    const totalOrders = bReports.reduce((s, r) => s + (r.totalOrders || 0), 0)
    return { ...b, totalSales, totalOrders, reportCount: bReports.length }
  })

  const consolidatedSales = branchSummary.reduce((s, b) => s + b.totalSales, 0)

  // ─── Handlers ─────────────────────────────────────────────────────────────
  function handleLogout() {
    logout()
    navigate('/login')
  }

  function handleOrderStatusChange(orderId, newStatus) {
    updateStatus(orderId, newStatus)
    toast.success('Order status updated')
  }

  function openEditStock(productId, variantId, currentStock) {
    setEditStock({ productId, variantId })
    setStockValue(String(currentStock))
  }

  function closeEditStock() {
    setEditStock(null)
    setStockValue('')
  }

  function saveStock() {
    const val = parseInt(stockValue, 10)
    if (isNaN(val) || val < 0) {
      toast.error('Enter a valid stock number')
      return
    }
    const product = products.find((p) => p.id === editStock.productId)
    if (product && val > product.maxStock) {
      toast.error(`Stock cannot exceed max stock (${product.maxStock})`)
      return
    }
    const updated = products.map((p) =>
      p.id === editStock.productId
        ? {
            ...p,
            variants: p.variants.map((v) =>
              v.id === editStock.variantId ? { ...v, stock: val } : v
            ),
          }
        : p
    )
    setProducts(updated)
    saveProducts(updated)
    toast.success('Stock updated')
    closeEditStock()
  }

  function handleAddVariantRow() {
    setNewVariants((prev) => [
      ...prev,
      { size: 'M', color: 'White', stock: 0, price: 350 },
    ])
  }

  function handleRemoveVariantRow(idx) {
    setNewVariants((prev) => prev.filter((_, i) => i !== idx))
  }

  function handleVariantChange(idx, field, value) {
    setNewVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v))
    )
  }

  function handleAddProduct() {
    if (!newProduct.name.trim()) {
      toast.error('Product name is required')
      return
    }
    if (newVariants.length === 0) {
      toast.error('Add at least one variant')
      return
    }
    const product = {
      id: 'prod-' + Date.now(),
      name: newProduct.name.trim(),
      description: newProduct.description.trim(),
      image: null,
      maxStock: parseInt(newProduct.maxStock, 10) || 100,
      variants: newVariants.map((v, i) => ({
        ...v,
        id: 'v-' + Date.now() + '-' + i,
        stock: parseInt(v.stock, 10) || 0,
        price: parseFloat(v.price) || 0,
      })),
    }
    const updated = [product, ...products]
    setProducts(updated)
    saveProducts(updated)
    toast.success('Product added')
    setShowAddProduct(false)
    setNewProduct({ name: '', description: '', maxStock: 100 })
    setNewVariants([{ size: 'M', color: 'White', stock: 0, price: 350 }])
  }

  function handleImageUpload(e, productId) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const updated = products.map((p) =>
        p.id === productId ? { ...p, image: ev.target.result } : p
      )
      setProducts(updated)
      saveProducts(updated)
      toast.success('Design image uploaded')
      setUploadingProductId(null)
    }
    reader.readAsDataURL(file)
  }

  function handleReportStatusChange(reportId, newStatus) {
    updateReportStatus(reportId, newStatus)
    toast.success('Report status updated')
  }

  // ─── Tab definitions ───────────────────────────────────────────────────────
  const TABS = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'feedback', label: 'Feedback', icon: MessageSquare },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'reports', label: 'Reports', icon: BarChart2 },
  ]

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Package size={18} className="text-white" />
            </div>
            <span className="font-bold text-gray-900 text-lg">YangMan Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600 hidden sm:block">{user?.name || user?.email}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-red-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-50"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Tab nav */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex gap-1 overflow-x-auto">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === id
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ── OVERVIEW ── */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <h2 className="text-xl font-bold text-gray-900">Dashboard Overview</h2>

            {/* Stat cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon={ShoppingBag} label="Total Orders" value={allOrders.length} color="bg-indigo-500" />
              <StatCard icon={TrendingUp} label="Revenue" value={formatCurrency(totalRevenue)} color="bg-green-500" />
              <StatCard icon={AlertTriangle} label="Low Stock Items" value={lowStockItems.length} color="bg-amber-500" />
              <StatCard icon={Users} label="Registered Users" value={allUsers.length} color="bg-purple-500" />
            </div>

            {/* Recent orders */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-semibold text-gray-800">Recent Orders</h3>
                <button onClick={() => setActiveTab('orders')} className="text-sm text-indigo-600 hover:underline">
                  View all
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Order ID</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Customer</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Total</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Status</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {allOrders.slice(0, 5).map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-3 font-mono text-xs text-gray-600">{order.id}</td>
                        <td className="px-6 py-3 text-gray-800">{order.userName || order.userEmail}</td>
                        <td className="px-6 py-3 text-gray-800">{formatCurrency(order.total)}</td>
                        <td className="px-6 py-3"><OrderStatusBadge status={order.status} /></td>
                        <td className="px-6 py-3 text-gray-500">{formatDate(order.createdAt)}</td>
                      </tr>
                    ))}
                    {allOrders.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-8 text-center text-gray-400">No orders yet</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Low stock alerts */}
            {lowStockItems.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-amber-100">
                <div className="px-6 py-4 border-b border-amber-100 flex items-center gap-2">
                  <AlertTriangle size={18} className="text-amber-500" />
                  <h3 className="font-semibold text-gray-800">Low Stock Alerts</h3>
                </div>
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {lowStockItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-100">
                      <div>
                        <p className="font-medium text-gray-800 text-sm">{item.productName}</p>
                        <p className="text-xs text-gray-500">{item.size} / {item.color}</p>
                      </div>
                      <StockBadge stock={item.stock} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── ORDERS ── */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900">Orders Management</h2>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Order ID</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Customer</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Items</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Total</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Date</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {allOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-3 font-mono text-xs text-gray-600">{order.id}</td>
                        <td className="px-6 py-3">
                          <p className="font-medium text-gray-800">{order.userName}</p>
                          <p className="text-xs text-gray-400">{order.userEmail}</p>
                        </td>
                        <td className="px-6 py-3 text-gray-600">{order.items?.length || 0} item(s)</td>
                        <td className="px-6 py-3 font-medium text-gray-800">{formatCurrency(order.total)}</td>
                        <td className="px-6 py-3 text-gray-500">{formatDate(order.createdAt)}</td>
                        <td className="px-6 py-3">
                          <select
                            value={order.status}
                            onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                    {allOrders.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-6 py-10 text-center text-gray-400">No orders found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── INVENTORY ── */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Inventory</h2>
              <button
                onClick={() => setShowAddProduct(true)}
                className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
              >
                <Plus size={16} />
                Add Product
              </button>
            </div>

            <div className="space-y-4">
              {products.map((product) => (
                <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-100">
                  <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      {product.image ? (
                        <img src={product.image} alt={product.name} className="w-12 h-12 rounded-lg object-cover border border-gray-200" />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center">
                          <Package size={20} className="text-gray-400" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-semibold text-gray-800">{product.name}</h3>
                        <p className="text-xs text-gray-500">{product.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        ref={uploadingProductId === product.id ? imageInputRef : null}
                        onChange={(e) => handleImageUpload(e, product.id)}
                      />
                      <button
                        onClick={() => {
                          setUploadingProductId(product.id)
                          setTimeout(() => imageInputRef.current?.click(), 50)
                        }}
                        className="flex items-center gap-1.5 text-xs text-gray-600 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <Upload size={13} />
                        Upload Design
                      </button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="text-left px-6 py-2.5 text-gray-500 font-medium text-xs">Size</th>
                          <th className="text-left px-6 py-2.5 text-gray-500 font-medium text-xs">Color</th>
                          <th className="text-left px-6 py-2.5 text-gray-500 font-medium text-xs">Price</th>
                          <th className="text-left px-6 py-2.5 text-gray-500 font-medium text-xs">Stock</th>
                          <th className="text-left px-6 py-2.5 text-gray-500 font-medium text-xs">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {product.variants.map((variant) => (
                          <tr key={variant.id} className="hover:bg-gray-50">
                            <td className="px-6 py-2.5 font-medium text-gray-700">{variant.size}</td>
                            <td className="px-6 py-2.5 text-gray-600">{variant.color}</td>
                            <td className="px-6 py-2.5 text-gray-600">{formatCurrency(variant.price)}</td>
                            <td className="px-6 py-2.5"><StockBadge stock={variant.stock} /></td>
                            <td className="px-6 py-2.5">
                              <button
                                onClick={() => openEditStock(product.id, variant.id, variant.stock)}
                                className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800"
                              >
                                <Pencil size={12} />
                                Edit Stock
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── FEEDBACK ── */}
        {activeTab === 'feedback' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900">Customer Feedback</h2>
            <div className="space-y-4">
              {feedbacks.map((fb) => (
                <div key={fb.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">
                        {(fb.userName || fb.userId || '?')[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800 text-sm">{fb.userName || fb.userId}</p>
                        <p className="text-xs text-gray-400">{formatDate(fb.createdAt)}</p>
                      </div>
                    </div>
                    <StarRating rating={fb.rating} />
                  </div>
                  {fb.message && (
                    <p className="mt-3 text-sm text-gray-600 leading-relaxed">{fb.message}</p>
                  )}
                </div>
              ))}
              {feedbacks.length === 0 && (
                <div className="bg-white rounded-xl border border-gray-100 p-10 text-center text-gray-400">
                  No feedback submitted yet
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── USERS ── */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900">Registered Users</h2>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">#</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Name</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Email</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Role</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {allUsers.map((u, idx) => (
                      <tr key={u.email} className="hover:bg-gray-50">
                        <td className="px-6 py-3 text-gray-400">{idx + 1}</td>
                        <td className="px-6 py-3 font-medium text-gray-800">{u.name}</td>
                        <td className="px-6 py-3 text-gray-600">{u.email}</td>
                        <td className="px-6 py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                            u.role === 'admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {u.role || 'user'}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-gray-500">{formatDate(u.joinedAt)}</td>
                      </tr>
                    ))}
                    {allUsers.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-10 text-center text-gray-400">No users registered yet</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── REPORTS ── */}
        {activeTab === 'reports' && (
          <div className="space-y-8">
            <h2 className="text-xl font-bold text-gray-900">Branch Reports</h2>

            {/* Branch summary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {branchSummary.map((b) => (
                <div key={b.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin size={16} className="text-indigo-500" />
                    <span className="font-semibold text-gray-800 text-sm">{b.name}</span>
                  </div>
                  <p className="text-xs text-gray-400 mb-2">{b.location}</p>
                  <p className="text-xl font-bold text-gray-900">{formatCurrency(b.totalSales)}</p>
                  <p className="text-xs text-gray-500 mt-1">{b.totalOrders} orders · {b.reportCount} reports</p>
                </div>
              ))}
            </div>

            {/* Consolidated total */}
            <div className="bg-gray-900 rounded-xl p-6 flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Consolidated Total Sales</p>
                <p className="text-3xl font-bold text-white mt-1">{formatCurrency(consolidatedSales)}</p>
              </div>
              <TrendingUp size={40} className="text-indigo-400 opacity-60" />
            </div>

            {/* Payment method breakdown */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                <CreditCard size={18} className="text-indigo-500" />
                <h3 className="font-semibold text-gray-800">Payment Method Breakdown</h3>
              </div>
              <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <p className="text-sm font-medium text-blue-700 mb-1">GCash</p>
                  <p className="text-2xl font-bold text-blue-900">{paymentBreakdown.gcash.count}</p>
                  <p className="text-xs text-blue-600 mt-1">{formatCurrency(paymentBreakdown.gcash.total)}</p>
                </div>
                <div className="p-4 bg-green-50 rounded-xl border border-green-100">
                  <p className="text-sm font-medium text-green-700 mb-1">Cash on Delivery</p>
                  <p className="text-2xl font-bold text-green-900">{paymentBreakdown.cod.count}</p>
                  <p className="text-xs text-green-600 mt-1">{formatCurrency(paymentBreakdown.cod.total)}</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-xl border border-purple-100">
                  <p className="text-sm font-medium text-purple-700 mb-1">Credit Card</p>
                  <p className="text-2xl font-bold text-purple-900">{paymentBreakdown.credit.count}</p>
                  <p className="text-xs text-purple-600 mt-1">{formatCurrency(paymentBreakdown.credit.total)}</p>
                </div>
              </div>
            </div>

            {/* Reports table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-800">All Branch Reports</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Branch</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Period</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Date</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Items Sold</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Total Sales</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Submitted By</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Status</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {branchReports.map((report) => (
                      <tr key={report.id} className="hover:bg-gray-50">
                        <td className="px-6 py-3 font-medium text-gray-800">{report.branchName}</td>
                        <td className="px-6 py-3 text-gray-600">{report.period || '—'}</td>
                        <td className="px-6 py-3 text-gray-500">{formatDate(report.submittedAt)}</td>
                        <td className="px-6 py-3 text-gray-600">{report.totalOrders || 0}</td>
                        <td className="px-6 py-3 font-medium text-gray-800">{formatCurrency(report.totalSales)}</td>
                        <td className="px-6 py-3 text-gray-600">{report.submittedBy || '—'}</td>
                        <td className="px-6 py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                            report.status === 'approved'
                              ? 'bg-green-100 text-green-700'
                              : report.status === 'reviewed'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {report.status}
                          </span>
                        </td>
                        <td className="px-6 py-3">
                          <select
                            value={report.status}
                            onChange={(e) => handleReportStatusChange(report.id, e.target.value)}
                            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300"
                          >
                            {REPORT_STATUSES.map((s) => (
                              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                    {branchReports.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-6 py-10 text-center text-gray-400">No reports submitted yet</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Branch notes */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-800">Branch Notes</h3>
              </div>
              <div className="p-6 space-y-3">
                {branchReports.filter((r) => r.notes).map((r) => (
                  <div key={r.id} className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                    <p className="text-xs font-medium text-gray-500 mb-1">{r.branchName} · {formatDate(r.submittedAt)}</p>
                    <p className="text-sm text-gray-700">{r.notes}</p>
                  </div>
                ))}
                {branchReports.filter((r) => r.notes).length === 0 && (
                  <p className="text-sm text-gray-400">No branch notes available</p>
                )}
              </div>
            </div>
          </div>
        )}

      </main>

      {/* ── Edit Stock Modal ── */}
      {editStock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-gray-900">Edit Stock</h3>
              <button onClick={closeEditStock} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity</label>
                <input
                  type="number"
                  min="0"
                  value={stockValue}
                  onChange={(e) => setStockValue(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  autoFocus
                />
                {(() => {
                  const product = products.find((p) => p.id === editStock.productId)
                  return product ? (
                    <p className="text-xs text-gray-400 mt-1">Max stock: {product.maxStock}</p>
                  ) : null
                })()}
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={closeEditStock}
                  className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={saveStock}
                  className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Save size={14} />
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Add Product Modal ── */}
      {showAddProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-gray-900">Add New Product</h3>
              <button onClick={() => setShowAddProduct(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-5">
              {/* Product info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
                  <input
                    type="text"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Classic Tee"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Stock</label>
                  <input
                    type="number"
                    min="1"
                    value={newProduct.maxStock}
                    onChange={(e) => setNewProduct((p) => ({ ...p, maxStock: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <input
                  type="text"
                  value={newProduct.description}
                  onChange={(e) => setNewProduct((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Short product description"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>

              {/* Variants */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-gray-700">Variants</label>
                  <button
                    onClick={handleAddVariantRow}
                    className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800"
                  >
                    <Plus size={13} />
                    Add Variant
                  </button>
                </div>
                <div className="space-y-2">
                  {newVariants.map((v, idx) => (
                    <div key={idx} className="grid grid-cols-5 gap-2 items-center">
                      <select
                        value={v.size}
                        onChange={(e) => handleVariantChange(idx, 'size', e.target.value)}
                        className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-300"
                      >
                        {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <select
                        value={v.color}
                        onChange={(e) => handleVariantChange(idx, 'color', e.target.value)}
                        className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-300"
                      >
                        {COLORS.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <input
                        type="number"
                        min="0"
                        placeholder="Stock"
                        value={v.stock}
                        onChange={(e) => handleVariantChange(idx, 'stock', e.target.value)}
                        className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-300"
                      />
                      <input
                        type="number"
                        min="0"
                        placeholder="Price"
                        value={v.price}
                        onChange={(e) => handleVariantChange(idx, 'price', e.target.value)}
                        className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-300"
                      />
                      <button
                        onClick={() => handleRemoveVariantRow(idx)}
                        disabled={newVariants.length === 1}
                        className="text-red-400 hover:text-red-600 disabled:opacity-30 flex justify-center"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                  <div className="grid grid-cols-5 gap-2 text-xs text-gray-400 px-1">
                    <span>Size</span>
                    <span>Color</span>
                    <span>Stock</span>
                    <span>Price (₱)</span>
                    <span></span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowAddProduct(false)}
                  className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-lg text-sm hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddProduct}
                  className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                >
                  <CheckCircle size={15} />
                  Add Product
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden file input for image upload */}
      <input
        type="file"
        accept="image/*"
        className="hidden"
        ref={imageInputRef}
        onChange={(e) => uploadingProductId && handleImageUpload(e, uploadingProductId)}
      />
    </div>
  )
}
