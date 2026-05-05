import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Shirt, Package, LogOut, ArrowRight, Star, Send,
  CheckCircle, Zap, Shield, Truck, Palette,
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useOrdersStore } from '../store/ordersStore'
import { useFeedbackStore } from '../store/feedbackStore'
import OrderStatusBadge from '../components/OrderStatusBadge'
import toast from 'react-hot-toast'

const FEATURES = [
  { icon: Palette, title: 'Design Your Own',   desc: 'Add your number, name, and style to any garment.' },
  { icon: Zap,     title: 'Instant Preview',   desc: 'See exactly how your shirt looks before ordering.' },
  { icon: Shield,  title: 'Real-Time Stock',   desc: 'Only order what\'s actually available.' },
  { icon: Truck,   title: 'Fast Fulfillment',  desc: 'Orders before 12PM ship same day.' },
]

export default function UserDashboard() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const getMyOrders = useOrdersStore((s) => s.getMyOrders)
  const submitFeedback = useFeedbackStore((s) => s.submit)

  const myOrders = getMyOrders(user?.email)

  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleLogout = () => {
    logout()
    toast('Logged out')
    navigate('/login')
  }

  const handleFeedback = (e) => {
    e.preventDefault()
    if (!rating) { toast.error('Please select a rating'); return }
    if (!message.trim()) { toast.error('Please write a message'); return }
    submitFeedback(user, rating, message)
    toast.success('Feedback submitted!')
    setSubmitted(true)
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Hero / Landing Banner ─────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] text-white">
        <div className="max-w-5xl mx-auto px-6 py-14 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex-1">
            <p className="text-[#f5a623] text-sm font-semibold uppercase tracking-widest mb-2">
              Welcome back 👋
            </p>
            <h1 className="text-4xl font-bold leading-tight mb-3">
              Hey, {user?.name?.split(' ')[0]}!<br />
              <span className="text-[#e94560]">Ready to design?</span>
            </h1>
            <p className="text-white/60 text-base mb-6 max-w-md">
              Personalise your T-Shirt, Jersey, or Polo — add your number and name,
              pick your color, and place your order in minutes.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/canvas"
                className="inline-flex items-center gap-2 bg-[#e94560] hover:bg-[#c73652] text-white font-semibold px-6 py-3 rounded-xl transition-colors">
                <Shirt size={18} /> Start Designing <ArrowRight size={16} />
              </Link>
              <button onClick={handleLogout}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-5 py-3 rounded-xl text-sm transition-colors">
                <LogOut size={15} /> Logout
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-4 flex-shrink-0">
            <div className="bg-white/10 rounded-2xl px-6 py-5 text-center">
              <p className="text-3xl font-bold">{myOrders.length}</p>
              <p className="text-white/50 text-xs mt-1">Orders</p>
            </div>
            <div className="bg-white/10 rounded-2xl px-6 py-5 text-center">
              <p className="text-3xl font-bold">
                {myOrders.filter(o => o.status === 'pending' || o.status === 'confirmed' || o.status === 'printing').length}
              </p>
              <p className="text-white/50 text-xs mt-1">In Progress</p>
            </div>
          </div>
        </div>

        {/* Feature strip */}
        <div className="border-t border-white/10">
          <div className="max-w-5xl mx-auto px-6 py-5 grid grid-cols-2 md:grid-cols-4 gap-4">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Icon size={15} className="text-[#f5a623]" />
                </div>
                <div>
                  <p className="text-white text-xs font-semibold">{title}</p>
                  <p className="text-white/40 text-xs leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Dashboard Content ─────────────────────────────────────────── */}
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">

        {/* Quick action */}
        <Link to="/canvas"
          className="flex items-center justify-between px-6 py-4 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow group">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#e94560]/10 flex items-center justify-center">
              <Shirt size={20} className="text-[#e94560]" />
            </div>
            <div>
              <p className="font-semibold text-gray-800">Design a new shirt</p>
              <p className="text-xs text-gray-400">T-Shirt, Jersey, or Polo — personalise it your way</p>
            </div>
          </div>
          <ArrowRight size={18} className="text-gray-300 group-hover:text-[#e94560] transition-colors" />
        </Link>

        {/* My Orders */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">My Orders</h2>
            <span className="text-xs text-gray-400">{myOrders.length} total</span>
          </div>
          {myOrders.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <Package size={32} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No orders yet.</p>
              <Link to="/canvas" className="mt-3 inline-block text-[#e94560] text-sm font-medium hover:underline">
                Start designing →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {myOrders.map((order) => (
                <div key={order.id} className="px-6 py-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{order.id}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(order.createdAt).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-gray-700">₱{order.total.toLocaleString()}</span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    {order.items.map((item) => (
                      <p key={item.cartId} className="text-xs text-gray-400">
                        {item.garmentType || 'Shirt'} · {item.size} · {item.color}
                        {item.number ? ` · #${item.number}` : ''}
                        {item.name ? ` · ${item.name}` : ''}
                        {' '}· x{item.qty} · ₱{item.unitPrice.toLocaleString()}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Feedback */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Leave Feedback</h2>
          {submitted ? (
            <div className="flex flex-col items-center py-6 text-center">
              <CheckCircle size={36} className="text-green-500 mb-3" />
              <p className="font-medium text-gray-800">Thank you for your feedback!</p>
              <p className="text-sm text-gray-400 mt-1">We appreciate you taking the time.</p>
              <button onClick={() => { setSubmitted(false); setRating(0); setMessage('') }}
                className="mt-4 text-sm text-[#e94560] hover:underline">Submit another</button>
            </div>
          ) : (
            <form onSubmit={handleFeedback} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button key={s} type="button"
                      onMouseEnter={() => setHoverRating(s)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(s)}>
                      <Star size={28}
                        className={'transition-colors ' + (s <= (hoverRating || rating) ? 'text-[#f5a623] fill-[#f5a623]' : 'text-gray-200')} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Message</label>
                <textarea value={message} onChange={(e) => setMessage(e.target.value)}
                  rows={3} placeholder="Tell us about your experience..."
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#e94560]/30 focus:border-[#e94560]" />
              </div>
              <button type="submit"
                className="flex items-center gap-2 px-5 py-2.5 bg-[#e94560] hover:bg-[#c73652] text-white text-sm font-medium rounded-xl transition-colors">
                <Send size={14} /> Submit Feedback
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
