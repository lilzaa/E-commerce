import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Search, ShoppingCart, Heart, User, Menu, X, LayoutDashboard, LogOut, Package } from 'lucide-react'
import { useAuthStore, useCartStore, useWishlistStore } from '../store'
import { cn } from '../lib/utils'

export default function Navbar() {
  const navigate = useNavigate()
  const { user, logout, isAdmin } = useAuthStore()
  const cartCount = useCartStore((s) => s.items.reduce((a, i) => a + i.qty, 0))
  const wishCount = useWishlistStore((s) => s.ids.length)
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const submitSearch = (e) => {
    e.preventDefault()
    if (search.trim()) { navigate(`/shop?search=${encodeURIComponent(search.trim())}`); setMobileOpen(false) }
  }

  return (
    <header className={cn('sticky top-0 z-50 transition-all duration-300', scrolled ? 'glass shadow-soft' : 'bg-transparent')}>
      <nav className="container-app flex items-center justify-between h-16 md:h-20">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-lg shadow-glow group-hover:scale-110 transition-transform">
            N
          </div>
          <span className="font-display text-xl font-bold tracking-tight hidden sm:block">Noor</span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/categories">Categories</NavLink>
          {user && <NavLink to="/orders">Orders</NavLink>}
        </div>

        <form onSubmit={submitSearch} className="hidden lg:flex items-center bg-white border border-ink-200 rounded-full px-4 py-2 w-64 focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20 transition-all">
          <Search className="w-4 h-4 text-ink-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="bg-transparent outline-none px-2 text-sm w-full" />
        </form>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link to="/wishlist" className="relative p-2.5 rounded-full hover:bg-ink-100 transition-colors" aria-label="Wishlist">
            <Heart className="w-5 h-5" />
            {wishCount > 0 && <Badge>{wishCount}</Badge>}
          </Link>
          <Link to="/cart" className="relative p-2.5 rounded-full hover:bg-ink-100 transition-colors" aria-label="Cart">
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && <Badge>{cartCount}</Badge>}
          </Link>

          {user ? (
            <div className="relative">
              <button onClick={() => setMenuOpen((v) => !v)} className="flex items-center gap-2 p-1 pr-2 rounded-full hover:bg-ink-100 transition-colors">
                <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full bg-ink-100" />
                <span className="hidden sm:block text-sm font-medium max-w-[100px] truncate">{user.name}</span>
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                      className="absolute right-0 mt-2 w-56 card p-2 z-20"
                    >
                      <Link to="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-ink-50 text-sm">
                        <User className="w-4 h-4" /> Profile
                      </Link>
                      <Link to="/orders" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-ink-50 text-sm">
                        <Package className="w-4 h-4" /> My Orders
                      </Link>
                      {isAdmin() && (
                        <Link to="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-ink-50 text-sm text-primary-600 font-medium">
                          <LayoutDashboard className="w-4 h-4" /> Admin Dashboard
                        </Link>
                      )}
                      <button onClick={() => { logout(); setMenuOpen(false); navigate('/') }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-ink-50 text-sm text-rose-600">
                        <LogOut className="w-4 h-4" /> Logout
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link to="/login" className="btn-primary hidden sm:inline-flex ml-1">Sign In</Link>
          )}

          <button onClick={() => setMobileOpen((v) => !v)} className="md:hidden p-2.5 rounded-full hover:bg-ink-100">
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="md:hidden overflow-hidden glass border-t border-ink-100">
            <div className="container-app py-4 space-y-3">
              <form onSubmit={submitSearch} className="flex items-center bg-white border border-ink-200 rounded-full px-4 py-2.5">
                <Search className="w-4 h-4 text-ink-400" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="bg-transparent outline-none px-2 text-sm w-full" />
              </form>
              <MobileLink to="/" onClick={() => setMobileOpen(false)}>Home</MobileLink>
              <MobileLink to="/shop" onClick={() => setMobileOpen(false)}>Shop</MobileLink>
              <MobileLink to="/categories" onClick={() => setMobileOpen(false)}>Categories</MobileLink>
              {user && <MobileLink to="/orders" onClick={() => setMobileOpen(false)}>Orders</MobileLink>}
              {user && <MobileLink to="/profile" onClick={() => setMobileOpen(false)}>Profile</MobileLink>}
              {isAdmin() && <MobileLink to="/admin" onClick={() => setMobileOpen(false)}>Admin Dashboard</MobileLink>}
              {!user && <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-primary w-full">Sign In</Link>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

function NavLink({ to, children }) {
  return (
    <Link to={to} className="px-4 py-2 rounded-full text-sm font-medium text-ink-600 hover:text-ink-900 hover:bg-ink-100/60 transition-colors link-underline">
      {children}
    </Link>
  )
}
function MobileLink({ to, onClick, children }) {
  return <Link to={to} onClick={onClick} className="block px-3 py-2.5 rounded-xl hover:bg-ink-100 font-medium text-ink-700">{children}</Link>
}
function Badge({ children }) {
  return <span className="absolute -top-0.5 -right-0.5 bg-primary-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center">{children}</span>
}
