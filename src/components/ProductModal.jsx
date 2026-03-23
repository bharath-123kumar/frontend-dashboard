import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../api/axios'

const CATEGORIES = ['Electronics', 'Clothing', 'Footwear', 'Home & Kitchen', 'Home Appliances', 'Gaming', 'Outdoor', 'Books', 'Toys', 'Sports']

export default function ProductModal({ product, onClose, onSave }) {
  const isEdit = !!product
  const [form, setForm] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || '',
    category: product?.category || 'Electronics',
    brand: product?.brand || '',
    stock: product?.stock || '',
    imageUrl: product?.imageUrl || '',
    rating: product?.rating || '',
    reviewCount: product?.reviewCount || 0,
    active: product?.active !== undefined ? product.active : true,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.price) {
      setError('Name and price are required')
      return
    }
    setLoading(true)
    setError('')
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        stock: parseInt(form.stock) || 0,
        rating: parseFloat(form.rating) || 0,
        reviewCount: parseInt(form.reviewCount) || 0,
      }
      let saved
      if (isEdit) {
        const { data } = await api.put(`/products/${product.id}`, payload)
        saved = data
        toast.success('Product updated!')
      } else {
        const { data } = await api.post('/products', payload)
        saved = data
        toast.success('Product added!')
      }
      onSave(saved, !isEdit)
      onClose()
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save product'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{isEdit ? 'Edit Product' : 'Add New Product'}</h2>
          <button className="modal-close" onClick={onClose} id="btn-modal-close">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} id="product-form">
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-group">
            <label className="form-label" htmlFor="prod-name">Product Name *</label>
            <input id="prod-name" name="name" type="text" className="form-input" placeholder="e.g. iPhone 15 Pro" value={form.name} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prod-desc">Description</label>
            <textarea id="prod-desc" name="description" className="form-input" rows={3} style={{ resize: 'vertical' }}
              placeholder="Product description..." value={form.description} onChange={handleChange} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="prod-price">Price ($) *</label>
              <input id="prod-price" name="price" type="number" step="0.01" min="0" className="form-input" placeholder="0.00" value={form.price} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prod-stock">Stock Qty</label>
              <input id="prod-stock" name="stock" type="number" min="0" className="form-input" placeholder="0" value={form.stock} onChange={handleChange} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="prod-brand">Brand</label>
              <input id="prod-brand" name="brand" type="text" className="form-input" placeholder="e.g. Apple" value={form.brand} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prod-category">Category</label>
              <select id="prod-category" name="category" className="form-input filter-select" value={form.category} onChange={handleChange}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prod-image">Image URL</label>
            <input id="prod-image" name="imageUrl" type="url" className="form-input" placeholder="https://..." value={form.imageUrl} onChange={handleChange} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="prod-rating">Rating (0-5)</label>
              <input id="prod-rating" name="rating" type="number" step="0.1" min="0" max="5" className="form-input" placeholder="4.5" value={form.rating} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prod-reviews">Review Count</label>
              <input id="prod-reviews" name="reviewCount" type="number" min="0" className="form-input" placeholder="0" value={form.reviewCount} onChange={handleChange} />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <input type="checkbox" id="prod-active" name="active" checked={form.active} onChange={handleChange}
              style={{ width: 16, height: 16, accentColor: 'var(--primary)', cursor: 'pointer' }} />
            <label htmlFor="prod-active" style={{ fontSize: 14, color: 'var(--text-secondary)', cursor: 'pointer' }}>
              Product is active / visible
            </label>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose} id="btn-modal-cancel">Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} id="btn-modal-save" disabled={loading}>
              {loading ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
