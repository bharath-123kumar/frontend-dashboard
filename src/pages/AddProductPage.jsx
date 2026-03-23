import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { productService } from '../api/product'

export default function AddProductPage() {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const validateForm = () => {
    if (!formData.name.trim()) return 'Product name is required'
    if (!formData.description.trim()) return 'Description is required'
    if (!formData.price || isNaN(formData.price) || Number(formData.price) <= 0) {
      return 'Please enter a valid price greater than 0'
    }
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setLoading(true)

    try {
      await productService.createProduct({
        ...formData,
        price: parseFloat(formData.price)
      })
      setSuccess('Product added successfully!')
      setTimeout(() => {
        navigate('/admin') // Redirect to admin panel after success
      }, 1500)
    } catch (err) {
      setError(err.response?.data?.message || 'Error occurred while adding the product')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container page-wrapper" style={{ maxWidth: '600px', margin: '0 auto', paddingTop: '40px' }}>
      <div style={{ background: 'var(--bg-secondary)', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <h2 style={{ marginBottom: '20px', color: 'var(--text-primary)' }}>Add New Product</h2>
        
        {error && <div className="error-message" style={{ color: '#ef4444', background: 'rgba(239,68,68,0.1)', padding: '10px', borderRadius: '6px', marginBottom: '20px' }}>{error}</div>}
        {success && <div className="success-message" style={{ color: '#10b981', background: 'rgba(16,185,129,0.1)', padding: '10px', borderRadius: '6px', marginBottom: '20px' }}>{success}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label htmlFor="name" style={{ fontWeight: '500', color: 'var(--text-primary)' }}>Product Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter product name"
              style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
            />
          </div>

          <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label htmlFor="description" style={{ fontWeight: '500', color: 'var(--text-primary)' }}>Description *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              placeholder="Enter product description"
              style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)', resize: 'vertical' }}
            />
          </div>

          <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label htmlFor="price" style={{ fontWeight: '500', color: 'var(--text-primary)' }}>Price ($) *</label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleChange}
              step="0.01"
              min="0.01"
              placeholder="0.00"
              style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn btn-primary"
            style={{ 
              padding: '12px', 
              marginTop: '10px',
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Adding Product...' : 'Add Product'}
          </button>
        </form>
      </div>
    </div>
  )
}
