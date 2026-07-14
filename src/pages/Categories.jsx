import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { api } from '../api/client'
import Breadcrumbs from '../components/Breadcrumbs'
import Spinner from '../components/Spinner'

export default function Categories() {
  const { data: categories, isLoading } = useQuery({ queryKey: ['categories'], queryFn: api.getCategories })
  const { data: allProducts } = useQuery({ queryKey: ['products', { limit: 100 }], queryFn: () => api.getProducts({ limit: 100 }) })

  return (
    <div className="container-app py-8">
      <Breadcrumbs items={[{ label: 'Categories' }]} />
      <div className="mb-8">
        <h1 className="section-title">Browse categories</h1>
        <p className="text-ink-500 mt-2">Explore our curated collections across every tech category.</p>
      </div>

      {isLoading ? <Spinner /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories?.map((c, i) => {
            const count = allProducts?.data?.filter((p) => p.category === c._id).length || 0
            const sample = allProducts?.data?.find((p) => p.category === c._id)
            return (
              <motion.div key={c._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link to={`/shop?category=${c._id}`} className="group relative card overflow-hidden block h-64">
                  {sample && <img src={sample.images[0]} alt={c.name} className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-30 group-hover:scale-105 transition-all duration-500" />}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-ink-900/20 to-transparent" />
                  <div className="relative h-full p-6 flex flex-col justify-end text-white">
                    <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center mb-3">
                      <span className="text-xl font-bold">{c.name[0]}</span>
                    </div>
                    <h3 className="font-display text-2xl font-bold">{c.name}</h3>
                    <p className="text-sm text-white/80 mt-1">{c.description}</p>
                    <div className="flex items-center justify-between mt-4">
                      <span className="text-sm text-white/70">{count} products</span>
                      <span className="flex items-center gap-1 text-sm font-semibold group-hover:gap-2 transition-all">Explore <ArrowRight className="w-4 h-4" /></span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
