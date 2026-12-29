import React, { useEffect, useState } from 'react'
import { ArrowRight, Eye, EyeOff, LogOut, ShieldCheck, X } from 'lucide-react'

export default function AuthModal({
  user,
  ownedCount,
  orderCount,
  notice,
  onClose,
  onAuthSuccess,
  onLogout,
}) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    setError('')
  }, [mode])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const cleanUsername = username.trim().toLowerCase()
    if (!/^[a-z0-9._-]{3,30}$/.test(cleanUsername)) {
      setError('Username must be 3–30 characters (letters, numbers, dots, hyphens, or underscores).')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register'
      const body = mode === 'login'
        ? { username: cleanUsername, password }
        : {
            username: cleanUsername,
            name: name.trim(),
            email: email.trim(),
            password,
          }

      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await resp.json().catch(() => ({}))
      if (!resp.ok) {
        setError(data.error || 'Could not complete sign in. Please try again.')
        return
      }
      onAuthSuccess(data, mode === 'login' ? 'Signed in successfully' : 'Account created — welcome to Litgrid!')
    } catch {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="account-modal auth-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="modal-close icon-btn" onClick={onClose} aria-label="Close account modal">
          <X size={18} />
        </button>

        {!user ? (
          <>
            <div className="avatar modal-avatar">L</div>
            <span className="eyebrow">LITGRID ACCOUNT</span>
            <h2>{mode === 'login' ? 'Sign in to Litgrid' : 'Create your account'}</h2>
            <p className="muted">
              {notice || (mode === 'login'
                ? 'Use your username and password to access your books and orders.'
                : 'Choose a username and password to buy books and track reading progress.')}
            </p>

            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={mode === 'login' ? 'selected' : ''}
                onClick={() => setMode('login')}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={mode === 'register' ? 'selected' : ''}
                onClick={() => setMode('register')}
              >
                Create account
              </button>
            </div>

            {error && <div className="form-error" role="alert">{error}</div>}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              {mode === 'register' && (
                <label className="field">
                  <span>Full name <small>(optional)</small></span>
                  <input
                    name="name"
                    type="text"
                    placeholder="e.g. Ananya Rao"
                    autoComplete="name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    maxLength={60}
                  />
                </label>
              )}

              <label className="field">
                <span>Username</span>
                <input
                  name="username"
                  type="text"
                  placeholder="e.g. ananya.reads"
                  autoComplete="username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                  minLength={3}
                  maxLength={30}
                />
              </label>

              {mode === 'register' && (
                <label className="field">
                  <span>Email <small>(optional, for receipts)</small></span>
                  <input
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    maxLength={120}
                  />
                </label>
              )}

              <label className="field">
                <span>Password</span>
                <div className="password-wrap">
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    minLength={8}
                    maxLength={128}
                  />
                  <button
                    type="button"
                    className="pw-toggle"
                    onClick={() => setShowPassword(s => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </label>

              {mode === 'register' && (
                <label className="field">
                  <span>Confirm password</span>
                  <input
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                    minLength={8}
                    maxLength={128}
                  />
                </label>
              )}

              <button className="primary-btn auth-submit" type="submit" disabled={submitting}>
                {submitting
                  ? 'Please wait...'
                  : mode === 'login' ? 'Sign in' : 'Create account'}
                {!submitting && <ArrowRight size={15} />}
              </button>
            </form>

            <div className="auth-footnote">
              <ShieldCheck size={14} />
              <span>Passwords are salted and hashed on the server. Session tokens stay in memory.</span>
            </div>
          </>
        ) : (
          <>
            <div className="avatar modal-avatar">{(user.name || user.username || 'U')[0].toUpperCase()}</div>
            <span className="eyebrow">SIGNED IN</span>
            <h2>{user.name || user.username}</h2>
            <p className="muted">@{user.username}</p>

            <div className="account-details">
              {user.email && <div className="account-email">{user.email}</div>}
              <div className="account-stats">
                <div><b>{ownedCount}</b><span>Books owned</span></div>
                <div><b>{orderCount}</b><span>Paid orders</span></div>
              </div>
            </div>

            <button className="outline-btn logout-btn" onClick={onLogout}>
              <LogOut size={15} /> Sign out
            </button>
          </>
        )}
      </div>
    </div>
  )
}
