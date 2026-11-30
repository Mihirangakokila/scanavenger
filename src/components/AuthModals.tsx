import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const AuthModals: React.FC = () => {
  const { authModal, setAuthModal, login, register, showToast } = useStore();
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // Register state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  if (!authModal) return null;

  const close = () => {
    setError('');
    setForgotSent(false);
    setAuthModal(null);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = login(loginEmail, loginPassword);
    if (!res.ok) setError(res.message || 'Login failed');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (regPassword !== regConfirm) {
      setError('Passwords do not match.');
      return;
    }
    const res = register(firstName, lastName, regEmail, regPassword);
    if (!res.ok) setError(res.message || 'Registration failed');
  };

  const handleSocial = (provider: string) => {
    login(`demo@${provider.toLowerCase()}.com`, 'social123');
    showToast(`Signed in with ${provider}`);
  };

  return (
    <div className="sa-modal-backdrop" onClick={close}>
      <div className="sa-auth-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="sa-auth-left">
          <img
            src="/media/us/2023/09/Group-1000005754.svg"
            alt=""
            className="sa-auth-shape-tr"
          />
          <img
            src="/media/us/2023/09/Group-1000005840.svg"
            alt=""
            className="sa-auth-shape-bl"
          />
          <img
            src="/media/us/2023/09/Blue-on-white-ScanAvenger-Logo-1-1-1.png"
            alt="ScanAvenger"
            className="sa-auth-logo"
          />
        </div>

        <div className="sa-auth-right">
          <button type="button" className="sa-modal-close" aria-label="Close" onClick={close}>
            X
          </button>

          {authModal === 'login' && (
            <>
              <h2 className="sa-auth-title">Login</h2>
              {error && <div className="sa-auth-error">{error}</div>}
              <form onSubmit={handleLogin}>
                <div className="sa-auth-field">
                  <label className="sa-auth-label" htmlFor="sa-login-email">
                    Username or Email Address *
                  </label>
                  <input
                    id="sa-login-email"
                    type="text"
                    required
                    className="sa-auth-input"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="Enter your email"
                  />
                </div>
                <div className="sa-auth-field">
                  <label className="sa-auth-label" htmlFor="sa-login-pass">
                    Password *
                  </label>
                  <div className="sa-auth-input-wrap">
                    <input
                      id="sa-login-pass"
                      type={showPass ? 'text' : 'password'}
                      required
                      className="sa-auth-input"
                      style={{ paddingRight: 42 }}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      className="sa-auth-eye"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label="Toggle password visibility"
                    >
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <div className="sa-auth-row">
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span>Remember Me</span>
                  </label>
                  <button
                    type="button"
                    style={{ background: 'none', border: 'none', color: '#fff', textDecoration: 'underline', cursor: 'pointer', fontSize: 13.5 }}
                    onClick={() => {
                      setError('');
                      setAuthModal('forgot');
                    }}
                  >
                    Forgot Password
                  </button>
                </div>
                <button type="submit" className="sa-auth-submit">
                  Login
                </button>
              </form>

              <div className="sa-auth-divider">Or continue with</div>
              <div className="sa-social-btns">
                <button type="button" className="sa-social-btn" onClick={() => handleSocial('Facebook')}>
                  Continue with Facebook
                </button>
                <button type="button" className="sa-social-btn" onClick={() => handleSocial('Google')}>
                  Continue with Google
                </button>
              </div>
              <div className="sa-auth-switch">
                Don&apos;t have an account?
                <button type="button" onClick={() => { setError(''); setAuthModal('register'); }}>
                  Create account
                </button>
              </div>
            </>
          )}

          {authModal === 'register' && (
            <>
              <h2 className="sa-auth-title">Register</h2>
              {error && <div className="sa-auth-error">{error}</div>}
              <form onSubmit={handleRegister}>
                <div className="sa-auth-grid-2">
                  <div className="sa-auth-field">
                    <label className="sa-auth-label" htmlFor="sa-reg-fn">
                      First Name *
                    </label>
                    <input
                      id="sa-reg-fn"
                      type="text"
                      required
                      className="sa-auth-input"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>
                  <div className="sa-auth-field">
                    <label className="sa-auth-label" htmlFor="sa-reg-ln">
                      Last Name *
                    </label>
                    <input
                      id="sa-reg-ln"
                      type="text"
                      required
                      className="sa-auth-input"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="sa-auth-field">
                  <label className="sa-auth-label" htmlFor="sa-reg-email">
                    Email address *
                  </label>
                  <input
                    id="sa-reg-email"
                    type="email"
                    required
                    className="sa-auth-input"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                  />
                </div>
                <div className="sa-auth-field">
                  <label className="sa-auth-label" htmlFor="sa-reg-pass">
                    Password *
                  </label>
                  <div className="sa-auth-input-wrap">
                    <input
                      id="sa-reg-pass"
                      type={showPass ? 'text' : 'password'}
                      required
                      minLength={6}
                      className="sa-auth-input"
                      style={{ paddingRight: 42 }}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="sa-auth-eye"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label="Toggle password visibility"
                    >
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <div className="sa-auth-field">
                  <label className="sa-auth-label" htmlFor="sa-reg-confirm">
                    Password Confirmation *
                  </label>
                  <input
                    id="sa-reg-confirm"
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    className="sa-auth-input"
                    value={regConfirm}
                    onChange={(e) => setRegConfirm(e.target.value)}
                  />
                </div>
                <button type="submit" className="sa-auth-submit">
                  Register
                </button>
              </form>

              <div className="sa-auth-divider">Or continue with</div>
              <div className="sa-social-btns">
                <button type="button" className="sa-social-btn" onClick={() => handleSocial('Facebook')}>
                  Continue with Facebook
                </button>
                <button type="button" className="sa-social-btn" onClick={() => handleSocial('Google')}>
                  Continue with Google
                </button>
              </div>
              <div className="sa-auth-switch">
                Already have an account?
                <button type="button" onClick={() => { setError(''); setAuthModal('login'); }}>
                  Login
                </button>
              </div>
            </>
          )}

          {authModal === 'forgot' && (
            <>
              <h2 className="sa-auth-title">Reset Password</h2>
              {forgotSent ? (
                <div style={{ background: 'rgba(46,164,79,0.2)', border: '1px solid #4ade80', borderRadius: 10, padding: 16, marginBottom: 20 }}>
                  Password reset link sent! Please check your email inbox.
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setForgotSent(true);
                  }}
                >
                  <p style={{ color: '#d0d4e1', fontSize: 14.5, marginBottom: 18 }}>
                    Enter your username or email address and we will send you a link to reset your password.
                  </p>
                  <div className="sa-auth-field">
                    <label className="sa-auth-label" htmlFor="sa-forgot-email">
                      Username or Email *
                    </label>
                    <input
                      id="sa-forgot-email"
                      type="email"
                      required
                      className="sa-auth-input"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="sa-auth-submit">
                    Send Reset Link
                  </button>
                </form>
              )}
              <div className="sa-auth-switch" style={{ marginTop: 20 }}>
                <button type="button" onClick={() => setAuthModal('login')}>
                  Back to Login
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
