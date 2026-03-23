import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function OAuth2Redirect() {
  const [searchParams] = useSearchParams()
  const { login } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const token = searchParams.get('token')
    if (!token) {
      toast.error('OAuth2 login failed')
      navigate('/login')
      return
    }

    // Store token temporarily to fetch user info
    localStorage.setItem('token', token)

    api.get('/users/me')
      .then(({ data }) => {
        const userData = {
          id: data.id,
          username: data.username,
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
          avatarUrl: data.avatarUrl,
          roles: data.roles,
          token,
        }
        login(userData, token)
        toast.success(`Welcome, ${data.firstName || data.username}! 🎉`)
        navigate('/dashboard')
      })
      .catch(() => {
        localStorage.removeItem('token')
        toast.error('Failed to fetch user info')
        navigate('/login')
      })
  }, [])

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: 16 }}>
      <div className="spinner" />
      <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>Completing sign in...</p>
    </div>
  )
}
