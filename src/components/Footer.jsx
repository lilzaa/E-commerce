import { Link } from 'react-router-dom'
import { Instagram, Twitter, Github, Mail } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-ink-900 text-ink-300 mt-20">
      <div className="container-app py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-lg">N</div>
              <span className="font-display text-xl font-bold text-white">Noor</span>
            </div>
            <p className="text-sm text-ink-400 max-w-xs">Premium tech products, delivered with care. Built for the next generation of shoppers.</p>
            <div className="flex gap-3 mt-4">
              {[Instagram, Twitter, Github, Mail].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-full bg-ink-800 hover:bg-primary-500 flex items-center justify-center transition-colors">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/shop" className="hover:text-white transition-colors">All Products</Link></li>
              <li><Link to="/categories" className="hover:text-white transition-colors">Categories</Link></li>
              <li><Link to="/shop?featured=true" className="hover:text-white transition-colors">Featured</Link></li>
              <li><Link to="/shop?inStock=true" className="hover:text-white transition-colors">In Stock</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">Account</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/profile" className="hover:text-white transition-colors">Profile</Link></li>
              <li><Link to="/orders" className="hover:text-white transition-colors">Orders</Link></li>
              <li><Link to="/wishlist" className="hover:text-white transition-colors">Wishlist</Link></li>
              <li><Link to="/cart" className="hover:text-white transition-colors">Cart</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">Support</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Returns</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-ink-800 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center gap-3 text-sm text-ink-400">
          <p>© 2026 Noor. Built for the Axorvian Internship Program.</p>
          <p>MERN Stack · React · Express · MongoDB</p>
        </div>
      </div>
    </footer>
  )
}
