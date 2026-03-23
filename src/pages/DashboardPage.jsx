import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import ProductCard from '../components/ProductCard'
import ProductModal from '../components/ProductModal'
import ConfirmDialog from '../components/ConfirmDialog'

export default function DashboardPage() {
  const { user, isAdmin } = useAuth()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('')
  const [editProduct, setEditProduct] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchProducts = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (activeCategory) params.set('category', activeCategory)
      const { data } = await api.get(`/products?${params}`)
      setProducts(data)
    } catch {
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }, [search, activeCategory])

  useEffect(() => {
    const t = setTimeout(fetchProducts, 300)
    return () => clearTimeout(t)
  }, [fetchProducts])

  useEffect(() => {
    api.get('/products/categories').then(({ data }) => setCategories(data)).catch(() => {})
  }, [])

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/products/${deleteTarget.id}`)
      toast.success(`"${deleteTarget.name}" deleted`)
      setProducts(p => p.filter(x => x.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch {
      toast.error('Failed to delete product')
    } finally {
      setDeleting(false)
    }
  }

  const handleSave = (savedProduct, isNew) => {
    if (isNew) {
      setProducts(p => [savedProduct, ...p])
    } else {
      setProducts(p => p.map(x => x.id === savedProduct.id ? savedProduct : x))
    }
  }

  const firstName = user?.firstName || user?.username || 'there'
  const timeOfDay = new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'

  return (
    <div className="container page-wrapper">
      {/* Hero Banner */}
      <div className="hero-banner">
        <div className="hero-text">
          <div className="hero-greeting">Good {timeOfDay} 👋</div>
          <h1 className="hero-title">
            Welcome back,<br /><span>{firstName}!</span>
          </h1>
          <p className="hero-desc">
            {isAdmin
              ? 'Manage your product catalog, track inventory, and control your store.'
              : 'Discover our latest collection of premium products curated just for you.'}
          </p>
        </div>
        <div className="hero-emoji">🛍️</div>
      </div>

      {/* Products Header */}
      <div className="products-header">
        <div>
          <h2 className="products-title">
            Product Catalog
            <span className="products-count"> · {products.length} items</span>
          </h2>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)} id="btn-add-product">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
            </svg>
            Add Product
          </button>
        )}
      </div>

      {/* Search & Filters */}
      <div className="filter-bar">
        <div style={{ position: 'relative', flex: '1', maxWidth: 360 }}>
          <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: 'var(--text-muted)' }}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            id="product-search"
            type="text"
            className="form-input"
            style={{ paddingLeft: 40 }}
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="category-chips">
          <button
            className={`category-chip ${activeCategory === '' ? 'active' : ''}`}
            onClick={() => setActiveCategory('')}
            id="filter-all"
          >All</button>
          {categories.map(cat => (
            <button
              key={cat}
              className={`category-chip ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
              id={`filter-${cat.toLowerCase().replace(/\s+/g, '-')}`}
            >{cat}</button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="loader-wrap">
          <div className="spinner" />
          <p className="loader-text">Loading products...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <div className="empty-title">No products found</div>
          <div className="empty-desc">Try adjusting your search or filter</div>
        </div>
      ) : (
        <div className="products-grid" id="products-grid">
          {products.map(p => (
            <ProductCard
              key={p.id}
              product={p}
              isAdmin={isAdmin}
              onEdit={() => setEditProduct(p)}
              onDelete={() => setDeleteTarget(p)}
            />
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {(showAddModal || editProduct) && (
        <ProductModal
          product={editProduct}
          onClose={() => { setShowAddModal(false); setEditProduct(null) }}
          onSave={handleSave}
        />
      )}

      {/* Delete Confirm */}
      {deleteTarget && (
        <div className="modal-overlay">
          <ConfirmDialog
            title="Delete Product"
            message={`Are you sure you want to delete "${deleteTarget.name}"? This action cannot be undone.`}
            icon="🗑️"
            onConfirm={handleDelete}
            onCancel={() => setDeleteTarget(null)}
            loading={deleting}
            confirmText="Delete"
            danger
          />
        </div>
      )}
    </div>
  )
}
