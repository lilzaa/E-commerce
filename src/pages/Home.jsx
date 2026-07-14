import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Truck, ShieldCheck, RefreshCw, Headphones, Star, Sparkles, TrendingUp } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../api/client'
import ProductCard from '../components/ProductCard'
import Spinner from '../components/Spinner'
import { formatPrice } from '../lib/utils'

export default function Home() {
  const navigate = useNavigate()
  const { data: featured, isLoading } = useQuery({
    queryKey: ['products', { featured: 'true', limit: 8 }],
    queryFn: () => api.getProducts({ featured: 'true', limit: 8, sort: 'popular' }),
  })
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: api.getCategories })
  const { data: trending } = useQuery({
    queryKey: ['products', { sort: 'popular', limit: 4 }],
    queryFn: () => api.getProducts({ sort: 'popular', limit: 4 }),
  })

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-300/30 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent-300/30 rounded-full blur-3xl animate-pulse-slow" />
        </div>
        <div className="container-app pt-12 pb-16 md:pt-20 md:pb-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <span className="badge bg-primary-100 text-primary-700 mb-5">
                <Sparkles className="w-3.5 h-3.5" /> New season drop
              </span>
              <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-balance leading-[1.05]">
                Tech that <span className="gradient-text">moves</span> with you.
              </h1>
              <p className="mt-6 text-lg text-ink-500 max-w-md text-balance">
                Premium audio, wearables, cameras & gaming gear — curated for the generation that demands more.
              </p>
              <div className="flex flex-wrap gap-3 mt-8">
                <button onClick={() => navigate('/shop')} className="btn-primary text-base px-7 py-3.5">
                  Shop now <ArrowRight className="w-4 h-4" />
                </button>
                <button onClick={() => navigate('/categories')} className="btn-ghost text-base px-7 py-3.5">
                  Browse categories
                </button>
              </div>
              <div className="flex items-center gap-6 mt-10 text-sm text-ink-500">
                <div className="flex items-center gap-1.5"><div className="flex -space-x-2">
                  {['a', 'b', 'c', 'd'].map((s) => <img key={s} src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${s}`} alt="" className="w-7 h-7 rounded-full ring-2 ring-white" />)}
                </div><span className="font-medium text-ink-700">12k+ happy shoppers</span></div>
                <div className="flex items-center gap-1"><Star className="w-4 h-4 fill-amber-400 text-amber-400" /><span className="font-medium text-ink-700">4.8 rating</span></div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.15 }} className="relative">
              <div className="relative aspect-[4/5] sm:aspect-square rounded-[2.5rem] overflow-hidden shadow-glow">
                <img src="https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=900" alt="Featured" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-900/40 via-transparent to-transparent" />
              </div>
              <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -bottom-4 -left-4 sm:-left-8 card p-4 w-48 shadow-glow">
                <div className="flex items-center gap-2 text-emerald-600 mb-1"><TrendingUp className="w-4 h-4" /><span className="text-xs font-semibold">Trending now</span></div>
                <p className="text-sm font-bold text-ink-900">Aura Pro Headphones</p>
                <p className="text-primary-600 font-bold">{formatPrice(349)}</p>
              </motion.div>
              <motion.div animate={{ y: [0, 12, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-4 -right-4 sm:-right-8 card p-4 shadow-glow">
                <div className="flex items-center gap-1 text-amber-500"><Star className="w-4 h-4 fill-amber-400" /><Star className="w-4 h-4 fill-amber-400" /><Star className="w-4 h-4 fill-amber-400" /><Star className="w-4 h-4 fill-amber-400" /><Star className="w-4 h-4 fill-amber-400" /></div>
                <p className="text-xs text-ink-500 mt-1">Rated 4.8 / 5</p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="border-y border-ink-100 bg-white">
        <div className="container-app py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: Truck, title: 'Free shipping', desc: 'On orders over $500' },
            { icon: ShieldCheck, title: '2-year warranty', desc: 'On all electronics' },
            { icon: RefreshCw, title: '30-day returns', desc: 'No questions asked' },
            { icon: Headphones, title: '24/7 support', desc: 'Always here for you' },
          ].map((f) => (
            <div key={f.title} className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                <f.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-sm text-ink-900">{f.title}</p>
                <p className="text-xs text-ink-500">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-app py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="section-title">Shop by category</h2>
            <p className="text-ink-500 mt-2">Find exactly what you are looking for.</p>
          </div>
          <Link to="/categories" className="text-sm font-semibold text-primary-600 hover:text-primary-700 hidden sm:flex items-center gap-1">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories?.map((c, i) => (
            <motion.div key={c._id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
              <Link to={`/shop?category=${c._id}`} className="group card p-6 text-center hover:shadow-glow hover:-translate-y-1 transition-all duration-300 block">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-primary-100 to-accent-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <span className="text-2xl font-bold gradient-text">{c.name[0]}</span>
                </div>
                <p className="font-semibold text-sm text-ink-900">{c.name}</p>
                <p className="text-xs text-ink-400 mt-0.5">{c.description.split(' ').slice(0, 2).join(' ')}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="container-app pb-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="section-title">Featured products</h2>
            <p className="text-ink-500 mt-2">Handpicked favorites our customers love.</p>
          </div>
          <Link to="/shop?featured=true" className="text-sm font-semibold text-primary-600 hover:text-primary-700 hidden sm:flex items-center gap-1">
            Shop all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {isLoading ? <Spinner /> : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {featured?.data?.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
          </div>
        )}
      </section>

      {/* Promo banner */}
      <section className="container-app pb-16">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink-900 text-white">
          <div className="absolute inset-0 -z-0 opacity-30">
            <div className="absolute top-0 right-0 w-80 h-80 bg-primary-500 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent-500 rounded-full blur-3xl" />
          </div>
          <div className="relative z-10 p-10 md:p-16 text-center">
            <span className="badge bg-white/10 text-white mb-4">Limited time</span>
            <h2 className="font-display text-3xl md:text-5xl font-bold text-balance">Up to 40% off premium audio</h2>
            <p className="text-ink-300 mt-3 max-w-lg mx-auto">Upgrade your sound with our biggest audio sale of the season. Ends soon.</p>
            <Link to="/shop?category=cat_audio" className="btn-primary mt-8">Shop the sale</Link>
          </div>
        </div>
      </section>

      {/* Trending */}
      <section className="container-app pb-20">
        <h2 className="section-title mb-8">Trending now</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {trending?.data?.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
        </div>
      </section>
    </div>
  )
}
