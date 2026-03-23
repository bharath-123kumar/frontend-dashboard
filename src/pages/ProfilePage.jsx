import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

const UserIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: 18, height: 18 }}><path strokeLinecap="round" strokeLinejoin="round" d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
const LockIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: 18, height: 18 }}><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
const PhoneIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: 14, height: 14 }}><path strokeLinecap="round" strokeLinejoin="round" d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 .84h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 8.83a16 16 0 006.29 6.29l1.15-1.15a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" /></svg>
const MapIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: 14, height: 14 }}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>

export default function ProfilePage() {
  const { user, updateUser, isAdmin } = useAuth()
  const [searchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') === 'settings' ? 'security' : 'profile')
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [profileForm, setProfileForm] = useState({
    firstName: '', lastName: '', email: '', phone: '', address: '', avatarUrl: ''
  })
  const [securityForm, setSecurityForm] = useState({
    currentPassword: '', newPassword: '', confirmPassword: ''
  })

  useEffect(() => {
    api.get('/users/me').then(({ data }) => {
      setProfile(data)
      setProfileForm({
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        email: data.email || '',
        phone: data.phone || '',
        address: data.address || '',
        avatarUrl: data.avatarUrl || '',
      })
    }).catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false))
  }, [])

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data } = await api.put('/users/me', profileForm)
      setProfile(data)
      updateUser({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        avatarUrl: data.avatarUrl,
      })
      toast.success('Profile updated successfully!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordSave = async (e) => {
    e.preventDefault()
    if (securityForm.newPassword !== securityForm.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }
    if (securityForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }
    setSaving(true)
    try {
      await api.put('/users/me', {
        currentPassword: securityForm.currentPassword,
        newPassword: securityForm.newPassword,
      })
      toast.success('Password changed successfully!')
      setSecurityForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="loader-wrap"><div className="spinner" /><p className="loader-text">Loading profile...</p></div>

  const initials = `${profile?.firstName?.[0] || profile?.username?.[0] || '?'}${profile?.lastName?.[0] || ''}`.toUpperCase()

  return (
    <div className="container page-wrapper">
      <div className="profile-page">

        {/* Profile Hero */}
        <div className="profile-hero">
          <div className="profile-avatar-wrap">
            {profile?.avatarUrl ? (
              <img src={profile.avatarUrl} alt={profile.username} className="profile-avatar" />
            ) : (
              <div className="profile-avatar-placeholder">{initials}</div>
            )}
          </div>
          <div className="profile-info">
            <h1 className="profile-name">
              {profile?.firstName ? `${profile.firstName} ${profile.lastName || ''}` : profile?.username}
            </h1>
            <p className="profile-email">@{profile?.username} · {profile?.email}</p>
            <div className="profile-meta">
              <span className={`role-badge ${isAdmin ? 'admin' : 'user'}`}>
                {isAdmin ? '🛡️ Administrator' : '👤 User'}
              </span>
              {profile?.phone && (
                <span style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <PhoneIcon /> {profile.phone}
                </span>
              )}
              {profile?.address && (
                <span style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapIcon /> {profile.address}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button className={`tab ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')} id="tab-profile">
            <UserIcon /> Profile Info
          </button>
          <button className={`tab ${activeTab === 'security' ? 'active' : ''}`} onClick={() => setActiveTab('security')} id="tab-security">
            <LockIcon /> Security
          </button>
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="profile-section">
            <h2 className="profile-section-title"><UserIcon /> Personal Information</h2>
            <form onSubmit={handleProfileSave} id="profile-form">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="prof-fname">First Name</label>
                  <input id="prof-fname" type="text" className="form-input" value={profileForm.firstName}
                    onChange={e => setProfileForm(f => ({ ...f, firstName: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="prof-lname">Last Name</label>
                  <input id="prof-lname" type="text" className="form-input" value={profileForm.lastName}
                    onChange={e => setProfileForm(f => ({ ...f, lastName: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-email">Email Address</label>
                <input id="prof-email" type="email" className="form-input" value={profileForm.email}
                  onChange={e => setProfileForm(f => ({ ...f, email: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-phone">Phone Number</label>
                <input id="prof-phone" type="tel" className="form-input" placeholder="+1-555-0100" value={profileForm.phone}
                  onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-address">Address</label>
                <input id="prof-address" type="text" className="form-input" placeholder="123 Main St, City, State" value={profileForm.address}
                  onChange={e => setProfileForm(f => ({ ...f, address: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-avatar">Avatar URL</label>
                <input id="prof-avatar" type="url" className="form-input" placeholder="https://..." value={profileForm.avatarUrl}
                  onChange={e => setProfileForm(f => ({ ...f, avatarUrl: e.target.value }))} />
              </div>
              <button type="submit" className="btn btn-primary" id="btn-save-profile" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="profile-section">
            <h2 className="profile-section-title"><LockIcon /> Change Password</h2>
            {profile?.provider && profile.provider !== 'local' ? (
              <div className="alert alert-success">
                You signed in with <strong>{profile.provider}</strong> (SSO). Password management is handled by your identity provider.
              </div>
            ) : (
              <form onSubmit={handlePasswordSave} id="password-form">
                <div className="form-group">
                  <label className="form-label" htmlFor="current-pwd">Current Password</label>
                  <input id="current-pwd" type="password" className="form-input" value={securityForm.currentPassword}
                    onChange={e => setSecurityForm(f => ({ ...f, currentPassword: e.target.value }))} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="new-pwd">New Password</label>
                    <input id="new-pwd" type="password" className="form-input" placeholder="Min 6 chars" value={securityForm.newPassword}
                      onChange={e => setSecurityForm(f => ({ ...f, newPassword: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="confirm-pwd">Confirm New Password</label>
                    <input id="confirm-pwd" type="password" className="form-input" placeholder="Repeat new password" value={securityForm.confirmPassword}
                      onChange={e => setSecurityForm(f => ({ ...f, confirmPassword: e.target.value }))} required />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" id="btn-change-password" disabled={saving}>
                  {saving ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            )}

            {/* Account Info */}
            <div style={{ marginTop: 32, padding: '20px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>Account Details</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Username</span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{profile?.username}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Role</span>
                  <span className={`role-badge ${isAdmin ? 'admin' : 'user'}`}>{isAdmin ? 'Admin' : 'User'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Auth Provider</span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600, textTransform: 'capitalize' }}>{profile?.provider || 'Local'}</span>
                </div>
                {profile?.createdAt && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Member Since</span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                      {new Date(profile.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
