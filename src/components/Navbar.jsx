import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ShoppingCart, Shirt, Package, LogOut, LayoutDashboard, User } from 'lucide-react'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const itemCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.qty, 0))
  const { user, logout } = useAuthStore()

  const navLink = (to, label, Icon) => (
    <Link to={to}
      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors
        ${pathname === to ? 'bg-white/20 text-white' : 'text-white/70 hover:text-white hover:bg-white/10'}`}>
      <Icon size={16} />{label}
    </Link>
  )

  const handleLogout = () => {
    logout()
    toast('Logged out')
    navigate('/login')
  }

  return (
    <nav className="bg-[#1a1a2e] border-b border-white/10 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Shirt className="text-[#e94560]" size={24} />
          <span className="text-white font-bold text-lg tracking-tight">Yangman</span>
        </Link>

        <div className="flex items-center gap-1">
          {navLink('/', 'Home', Shirt)}
          {navLink('/canvas', 'Design', Shirt)}
          {user && navLink('/dashboard', 'Dashboard', LayoutDashboard)}
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="text-white/50 text-xs hidden sm:block">{user.name}</span>
              <button onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm transition-colors">
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <Link to="/login"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm transition-colors">
              <User size={15} /> Login
            </Link>
          )}

          <Link to="/checkout" className="relative flex items-center gap-1.5 px-3 py-2 rounded-lg
            bg-[#e94560] text-white text-sm font-medium hover:bg-[#c73652] transition-colors">
            <ShoppingCart size={16} />
            Cart
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#f5a623] text-[#1a1a2e] text-xs
                font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  )
}
