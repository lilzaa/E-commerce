import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { SlidersHorizontal, X, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { useState } from 'react'
import { api } from '../api/client'
import ProductCard from '../components/ProductCard'
import Spinner from '../components/Spinner'
import Breadcrumbs from '../components/Breadcrumbs'
import { EmptyState } from '../components/Spinner'
import { PackageSearch } from 'lucide-react'

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)

  const queryParams = {
    search: params.get('search') || '',
    category: params.get('category') || '',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || '',
    inStock: params.get('inStock') || '',
    featured: params.get('featured') || '',
    sort: params.get('sort') || 'popular',
    page: params.get('page') || 1,
    limit: 9,
  }

  const { data, isLoading } = useQuery({ queryKey: ['products', queryParams], queryFn: () => api.getProducts(queryParams) })
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: api.getCategories })

  const update = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value); else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  const activeFilters = ['category', 'minPrice', 'maxPrice', 'inStock', 'featured', 'search'].filter((k) => params.get(k))

  return (
    <div className="container-app py-8">
      <Breadcrumbs items={[{ label: 'Shop' }]} />

      <div className="flex items-end justify-between mb-6">
        <div>
          <h1 className="section-title">Shop all products</h1>
          <p className="text-ink-500 mt-1">{data?.total || 0} products available</p>
        </div>
        <button onClick={() => setShowFilters(true)} className="btn-ghost lg:hidden">
          <SlidersHorizontal className="w-4 h-4" /> Filters
        </button>
      </div>

      <div className="flex gap-8">
        {/* Sidebar filters */}
        <aside className={`${showFilters ? 'fixed inset-0 z-50 bg-black/40 lg:bg-transparent lg:static lg:z-auto' : 'hidden'} lg:block w-full lg:w-64 shrink-0`}>
          <div className={`bg-white lg:bg-transparent h-full lg:h-auto overflow-y-auto p-6 lg:p-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="flex items-center justify-between lg:hidden mb-4">
              <h3 className="font-bold">Filters</h3>
              <button onClick={() => setShowFilters(false)}><X className="w-5 h-5" /></button>
            </div>

            <FilterGroup title="Category">
              <button onClick={() => update('category', '')} className={!params.get('category') ? 'text-primary-600 font-semibold' : 'text-ink-600 hover:text-ink-900'}>All categories</button>
              {categories?.map((c) => (
                <button key={c._id} onClick={() => update('category', c._id)} className={params.get('category') === c._id ? 'text-primary-600 font-semibold' : 'text-ink-600 hover:text-ink-900'}>
                  {c.name}
                </button>
              ))}
            </FilterGroup>

            <FilterGroup title="Price range">
              <div className="flex items-center gap-2">
                <input type="number" placeholder="Min" value={params.get('minPrice') || ''} onChange={(e) => update('minPrice', e.target.value)} className="input py-2 text-xs" />
                <span className="text-ink-400">—</span>
                <input type="number" placeholder="Max" value={params.get('maxPrice') || ''} onChange={(e) => update('maxPrice', e.target.value)} className="input py-2 text-xs" />
              </div>
            </FilterGroup>

            <FilterGroup title="Availability">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={params.get('inStock') === 'true'} onChange={(e) => update('inStock', e.target.checked ? 'true' : '')} className="rounded text-primary-500 focus:ring-primary-500" />
                <span className="text-sm text-ink-600">In stock only</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={params.get('featured') === 'true'} onChange={(e) => update('featured', e.target.checked ? 'true' : '')} className="rounded text-primary-500 focus:ring-primary-500" />
                <span className="text-sm text-ink-600">Featured only</span>
              </label>
            </FilterGroup>

            {activeFilters.length > 0 && (
              <button onClick={() => setParams(new URLSearchParams())} className="btn-ghost w-full mt-4 text-sm">
                Clear all filters
              </button>
            )}
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 min-w-0">
          {/* Sort bar */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 flex-wrap">
              {activeFilters.map((k) => (
                <span key={k} className="badge bg-ink-100 text-ink-700">
                  {k}: {params.get(k)}
                  <button onClick={() => update(k, '')} className="ml-1 hover:text-rose-600"><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-ink-500 hidden sm:block">Sort by</label>
              <select value={params.get('sort') || 'popular'} onChange={(e) => update('sort', e.target.value)} className="rounded-full border border-ink-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none">
                <option value="popular">Most popular</option>
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top rated</option>
              </select>
            </div>
          </div>

          {isLoading ? <Spinner /> : data?.data?.length === 0 ? (
            <EmptyState icon={PackageSearch} title="No products found" message="Try adjusting your filters or search terms." actionLabel="Clear filters" actionTo="/shop" />
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                {data?.data?.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
              </div>

              {/* Pagination */}
              {data?.pages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button disabled={data.page === 1} onClick={() => update('page', data.page - 1)} className="btn-ghost px-4 py-2 disabled:opacity-40">
                    <ChevronLeft className="w-4 h-4" /> Prev
                  </button>
                  {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => (
                    <button key={p} onClick={() => update('page', p)} className={`w-10 h-10 rounded-full text-sm font-medium transition-colors ${data.page === p ? 'bg-primary-500 text-white' : 'bg-white border border-ink-200 hover:bg-ink-50'}`}>
                      {p}
                    </button>
                  ))}
                  <button disabled={data.page === data.pages} onClick={() => update('page', data.page + 1)} className="btn-ghost px-4 py-2 disabled:opacity-40">
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function FilterGroup({ title, children }) {
  return (
    <div className="mb-6">
      <h3 className="font-semibold text-sm text-ink-900 mb-3">{title}</h3>
      <div className="flex flex-col gap-2 text-sm">{children}</div>
    </div>
  )
}
