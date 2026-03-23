import api from './axios'

export const productService = {
  // Create a new product (Admin Only)
  createProduct: async (productData) => {
    const response = await api.post('/products', productData)
    return response.data
  },
  
  // Get all products
  getAllProducts: async (search = '', category = '') => {
    const params = new URLSearchParams()
    if (search) params.append('search', search)
    if (category) params.append('category', category)
    const response = await api.get(`/products?${params.toString()}`)
    return response.data
  },
}
