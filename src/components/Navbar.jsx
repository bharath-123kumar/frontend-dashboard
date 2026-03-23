import { useState, useRef, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const SearchIcon = () => (
  <svg className="search-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
  </svg>
)
const HomeIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
)
const ShieldIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
)
const UserIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
)
const LogoutIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
  </svg>
)
const SettingsIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <circle cx="12" cy="12" r="3" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
)

export default function Navbar({ onSearch }) {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [search, setSearch] = useState('')
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleSearch = (e) => {
    setSearch(e.target.value)
    onSearch?.(e.target.value)
  }

  const initials = user
    ? `${user.firstName?.[0] || user.username?.[0] || '?'}${user.lastName?.[0] || ''}`.toUpperCase()
    : '?'

  return (
    <nav className="navbar" role="navigation">
      <div className="navbar-inner">
        {/* Brand */}
        <NavLink to="/dashboard" className="navbar-brand">
          <div className="brand-logo">S</div>
          <span className="brand-name">ShopHub</span>
        </NavLink>

        {/* Search */}
        <div className="navbar-search">
          <SearchIcon />
          <input
            type="text"
            id="navbar-search"
            placeholder="Search products..."
            value={search}
            onChange={handleSearch}
            aria-label="Search products"
          />
        </div>

        {/* Nav Items */}
        <nav className="navbar-nav">
          <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} id="nav-dashboard">
            <HomeIcon /> Dashboard
          </NavLink>

          {isAdmin && (
            <>
              <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} id="nav-admin">
                <ShieldIcon /> Admin
              </NavLink>
              <NavLink to="/admin/add-product" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} id="nav-add-product">
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: 20, height: 20 }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg> Add Product
              </NavLink>
            </>
          )}

          {/* User Menu */}
          <div className="user-menu" ref={dropdownRef}>
            <div onClick={() => setDropdownOpen(!dropdownOpen)} id="user-menu-btn" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.username} className="user-avatar" />
              ) : (
                <div className="user-avatar-placeholder">{initials}</div>
              )}
              <span className={`role-badge ${isAdmin ? 'admin' : 'user'}`}>
                {isAdmin ? 'Admin' : 'User'}
              </span>
            </div>

            {dropdownOpen && (
              <div className="user-dropdown" id="user-dropdown">
                <div className="dropdown-header">
                  <div className="dropdown-username">{user?.firstName ? `${user.firstName} ${user.lastName || ''}` : user?.username}</div>
                  <div className="dropdown-email">{user?.email}</div>
                </div>

                <NavLink to="/profile" className="dropdown-item" onClick={() => setDropdownOpen(false)} id="nav-profile">
                  <UserIcon /> My Profile
                </NavLink>

                {isAdmin && (
                  <NavLink to="/admin" className="dropdown-item" onClick={() => setDropdownOpen(false)} id="nav-admin-dropdown">
                    <ShieldIcon /> Admin Panel
                  </NavLink>
                )}

                <NavLink to="/profile?tab=settings" className="dropdown-item" onClick={() => setDropdownOpen(false)} id="nav-settings">
                  <SettingsIcon /> Settings
                </NavLink>

                <div className="dropdown-divider" />

                <button className="dropdown-item danger" onClick={handleLogout} id="btn-logout">
                  <LogoutIcon /> Sign Out
                </button>
              </div>
            )}
          </div>
        </nav>
      </div>
    </nav>
  )
}
