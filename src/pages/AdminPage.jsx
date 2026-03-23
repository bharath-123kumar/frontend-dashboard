import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../api/axios'

const ShieldIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: 18, height: 18 }}><path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
const BoxIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: 18, height: 18 }}><path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
const UsersIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: 18, height: 18 }}><path strokeLinecap="round" strokeLinejoin="round" d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path strokeLinecap="round" strokeLinejoin="round" d="M23 21v-2a4 4 0 0 0-3-3.87" /><path strokeLinecap="round" strokeLinejoin="round" d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
const TrashIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('overview')
  const [products, setProducts] = useState([])
  const [users, setUsers] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [loadingUsers, setLoadingUsers] = useState(false)

  useEffect(() => {
    if (activeTab === 'products' || activeTab === 'overview') {
      setLoadingProducts(true)
      api.get('/products').then(({ data }) => setProducts(data)).catch(() => toast.error('Failed to load products')).finally(() => setLoadingProducts(false))
    }
  }, [activeTab])

  useEffect(() => {
    if (activeTab === 'users' || activeTab === 'overview') {
      setLoadingUsers(true)
      api.get('/users/all').then(({ data }) => setUsers(data)).catch(() => toast.error('Failed to load users')).finally(() => setLoadingUsers(false))
    }
  }, [activeTab])

  const handleDeleteUser = async (userId, username) => {
    if (!window.confirm(`Delete user "${username}"?`)) return
    try {
      await api.delete(`/users/${userId}`)
      setUsers(u => u.filter(x => x.id !== userId))
      toast.success(`User "${username}" deleted`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user')
    }
  }

  const totalValue = products.reduce((sum, p) => sum + (p.price * (p.stock || 0)), 0)
  const adminUsers = users.filter(u => u.roles?.includes('ROLE_ADMIN'))

  return (
    <div className="container page-wrapper">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg, var(--accent), #f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(245,158,11,0.3)' }}>
          <ShieldIcon />
        </div>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>Admin Panel</h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Manage your store, products, and users</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')} id="tab-overview">
          📊 Overview
        </button>
        <button className={`tab ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')} id="tab-products">
          <BoxIcon /> Products
        </button>
        <button className={`tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')} id="tab-users">
          <UsersIcon /> Users
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <>
          <div className="stats-grid">
            <div className="stat-card primary">
              <div className="stat-icon primary"><BoxIcon /></div>
              <div className="stat-label">Total Products</div>
              <div className="stat-value">{products.length}</div>
              <div className="stat-sub">active listings</div>
            </div>
            <div className="stat-card success">
              <div className="stat-icon success"><UsersIcon /></div>
              <div className="stat-label">Total Users</div>
              <div className="stat-value">{users.length}</div>
              <div className="stat-sub">{adminUsers.length} admin(s)</div>
            </div>
            <div className="stat-card warning">
              <div className="stat-icon warning">
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: 20, height: 20 }}>
                  <line x1="12" y1="1" x2="12" y2="23" /><path strokeLinecap="round" d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </div>
              <div className="stat-label">Inventory Value</div>
              <div className="stat-value">${totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
              <div className="stat-sub">total stock value</div>
            </div>
            <div className="stat-card danger">
              <div className="stat-icon danger">
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: 20, height: 20 }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="stat-label">Low Stock</div>
              <div className="stat-value">{products.filter(p => (p.stock || 0) <= 20 && (p.stock || 0) > 0).length}</div>
              <div className="stat-sub">need restocking</div>
            </div>
          </div>

          {/* Recent Products */}
          <div className="table-wrap">
            <div className="table-header">
              <div className="table-title">Recent Products</div>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Rating</th>
                </tr>
              </thead>
              <tbody>
                {products.slice(0, 6).map(p => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img src={p.imageUrl} alt={p.name} style={{ width: 36, height: 36, borderRadius: 8, objectFit: 'cover', background: 'var(--bg-secondary)' }}
                          onError={e => { e.target.style.display = 'none' }} />
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>{p.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.brand}</div>
                        </div>
                      </div>
                    </td>
                    <td><span style={{ fontSize: 12, padding: '3px 8px', borderRadius: 50, background: 'rgba(99,102,241,0.1)', color: 'var(--primary-light)' }}>{p.category}</span></td>
                    <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>${p.price}</td>
                    <td>
                      <span className={`product-stock ${p.stock > 20 ? 'in-stock' : p.stock > 0 ? 'low-stock' : 'out-of-stock'}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td style={{ color: 'var(--accent)' }}>{'★'.repeat(Math.round(p.rating || 0))} <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{p.rating}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className="table-wrap">
          <div className="table-header">
            <div className="table-title">All Products ({products.length})</div>
          </div>
          {loadingProducts ? (
            <div className="loader-wrap"><div className="spinner" /></div>
          ) : (
            <table>
              <thead>
                <tr><th>ID</th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Rating</th></tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>#{p.id}</td>
                    <td>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.brand}</div>
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>${p.price}</td>
                    <td>{p.stock}</td>
                    <td>
                      <span style={{ fontSize: 12, padding: '3px 8px', borderRadius: 50,
                        background: p.active ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                        color: p.active ? 'var(--success)' : 'var(--danger)' }}>
                        {p.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--accent)' }}>{p.rating?.toFixed(1)} ⭐</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="table-wrap">
          <div className="table-header">
            <div className="table-title">All Users ({users.length})</div>
          </div>
          {loadingUsers ? (
            <div className="loader-wrap"><div className="spinner" /></div>
          ) : (
            <table>
              <thead>
                <tr><th>User</th><th>Email</th><th>Role</th><th>Joined</th><th>Action</th></tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img src={u.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.username}`}
                          alt={u.username} style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid var(--border)' }} />
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>{u.firstName ? `${u.firstName} ${u.lastName}` : u.username}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>@{u.username}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 13 }}>{u.email}</td>
                    <td>
                      <span className={`role-badge ${u.roles?.includes('ROLE_ADMIN') ? 'admin' : 'user'}`}>
                        {u.roles?.includes('ROLE_ADMIN') ? 'Admin' : 'User'}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td>
                      {!u.roles?.includes('ROLE_ADMIN') && (
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteUser(u.id, u.username)}
                          id={`btn-delete-user-${u.id}`}
                          title={`Delete user ${u.username}`}
                        >
                          <TrashIcon />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}
