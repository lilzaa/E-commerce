import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Heart } from 'lucide-react'
import { api } from '../api/client'
import ProductCard from '../components/ProductCard'
import Spinner, { EmptyState } from '../components/Spinner'
import Breadcrumbs from '../components/Breadcrumbs'

export default function Wishlist() {
  const qc = useQueryClient()
  const { data: wishlistIds, isLoading: wLoading } = useQuery({ queryKey: ['wishlist'], queryFn: api.getWishlist })
  const { data: productsData, isLoading: pLoading } = useQuery({ queryKey: ['products', { limit: 100 }], queryFn: () => api.getProducts({ limit: 100 }) })

  const products = (wishlistIds || []).map((id) => productsData?.data?.find((p) => p._id === id)).filter(Boolean)

  return (
    <div className="container-app py-8">
      <Breadcrumbs items={[{ label: 'Wishlist' }]} />
      <h1 className="section-title mb-6">My wishlist</h1>

      {wLoading || pLoading ? <Spinner /> : products.length === 0 ? (
        <EmptyState icon={Heart} title="Your wishlist is empty" message="Tap the heart on any product to save it for later." actionLabel="Discover products" actionTo="/shop" />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {products.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
        </div>
      )}
    </div>
  )
}
