import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { AuthModalMode, useStore } from '../context/StoreContext';
import { api } from '../utils/api';

const FacebookIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1365.3 1365.3" height="24" width="24" aria-hidden="true">
    <path
      d="M1365.3 682.7A682.7 682.7 0 10576 1357V880H402.7V682.7H576V532.3c0-171.1 102-265.6 257.9-265.6 74.6 0 152.8 13.3 152.8 13.3v168h-86.1c-84.8 0-111.3 52.6-111.3 106.6v128h189.4L948.4 880h-159v477a682.8 682.8 0 00576-674.3"
      fill="#fff"
    />
  </svg>
);

const GoogleIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M20.64 12.2045c0-.6381-.0573-1.2518-.1636-1.8409H12v3.4814h4.8436c-.2086 1.125-.8427 2.0782-1.7959 2.7164v2.2581h2.9087c1.7018-1.5668 2.6836-3.874 2.6836-6.615z"
    />
    <path
      fill="#34A853"
      d="M12 21c2.43 0 4.4673-.806 5.9564-2.1805l-2.9087-2.2581c-.8059.54-1.8368.859-3.0477.859-2.344 0-4.3282-1.5831-5.036-3.7104H3.9574v2.3318C5.4382 18.9832 8.4818 21 12 21z"
    />
    <path
      fill="#FBBC05"
      d="M6.964 13.71c-.18-.54-.2822-1.1168-.2822-1.71s.1023-1.17.2823-1.71V7.9582H3.9573A8.9965 8.9965 0 0 0 3 12c0 1.4523.3477 2.8268.9573 4.0418L6.964 13.71z"
    />
    <path
      fill="#EA4335"
      d="M12 6.5795c1.3214 0 2.5077.4541 3.4405 1.346l2.5813-2.5814C16.4632 3.8918 14.426 3 12 3 8.4818 3 5.4382 5.0168 3.9573 7.9582L6.964 10.29C7.6718 8.1627 9.6559 6.5795 12 6.5795z"
    />
  </svg>
);

interface AuthCardProps {
  mode: Exclude<AuthModalMode, null>;
  onSwitchMode: (m: Exclude<AuthModalMode, null>) => void;
  onClose?: () => void;
  idPrefix: string;
}

const AuthSplitCard: React.FC<AuthCardProps> = ({ mode, onSwitchMode, onClose, idPrefix }) => {
  const { login, register, showToast } = useStore();
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  const switchMode = (next: Exclude<AuthModalMode, null>) => {
    setError('');
    setForgotSent(false);
    onSwitchMode(next);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await login(loginEmail, loginPassword);
    if (!res.ok) setError(res.message || 'Login failed');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (regPassword !== regConfirm) {
      setError('Passwords do not match.');
      return;
    }
    const res = await register(firstName, lastName, regEmail, regPassword);
    if (!res.ok) setError(res.message || 'Registration failed');
  };

  const handleSocial = async (provider: string) => {
    await login('demo@scanavenger.com', 'Demo123!');
    showToast(`Signed in with ${provider}`);
  };

  return (
    <div
      className={onClose ? 'sa-auth-modal' : 'sa-auth-modal sa-auth-inline-card'}
      onClick={onClose ? (e) => e.stopPropagation() : undefined}
      role={onClose ? 'dialog' : undefined}
      aria-modal={onClose ? true : undefined}
      aria-labelledby={onClose ? `${idPrefix}-auth-heading` : undefined}
    >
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
        {onClose && (
          <button type="button" className="sa-modal-close" aria-label="Close" onClick={onClose}>
            X
          </button>
        )}

        {mode === 'login' && (
          <>
            <h2 id={`${idPrefix}-auth-heading`} className="sa-auth-title">Login</h2>
            {error && <div className="sa-auth-error">{error}</div>}
            <form onSubmit={handleLogin}>
              <div className="sa-auth-field">
                <label className="sa-auth-label" htmlFor={`${idPrefix}-login-email`}>
                  Username or Email Address *
                </label>
                <input
                  id={`${idPrefix}-login-email`}
                  type="text"
                  required
                  className="sa-auth-input"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="Enter your email"
                />
              </div>
              <div className="sa-auth-field">
                <label className="sa-auth-label" htmlFor={`${idPrefix}-login-pass`}>
                  Password *
                </label>
                <div className="sa-auth-input-wrap">
                  <input
                    id={`${idPrefix}-login-pass`}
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
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#fff',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    fontSize: 13.5,
                  }}
                  onClick={() => switchMode('forgot')}
                >
                  Forgot Password
                </button>
              </div>
              <button type="submit" className="sa-auth-submit">
                Login
              </button>
            </form>

            <div className="sa-auth-divider">Or continue with</div>
            <div className="sa-nsl-buttons">
              <button
                type="button"
                className="sa-nsl-btn sa-nsl-facebook"
                onClick={() => handleSocial('Facebook')}
              >
                <span className="sa-nsl-svg">
                  <FacebookIcon />
                </span>
                <span className="sa-nsl-label">
                  Continue with <b>Facebook</b>
                </span>
              </button>
              <button
                type="button"
                className="sa-nsl-btn sa-nsl-google"
                onClick={() => handleSocial('Google')}
              >
                <span className="sa-nsl-svg">
                  <GoogleIcon />
                </span>
                <span className="sa-nsl-label">
                  Continue with <b>Google</b>
                </span>
              </button>
            </div>
            <div className="sa-auth-switch">
              Don&apos;t have an account?
              <button type="button" onClick={() => switchMode('register')}>
                Create account
              </button>
            </div>
          </>
        )}

        {mode === 'register' && (
          <>
            <h2 id={`${idPrefix}-auth-heading`} className="sa-auth-title">Register</h2>
            {error && <div className="sa-auth-error">{error}</div>}
            <form onSubmit={handleRegister}>
              <div className="sa-auth-grid-2">
                <div className="sa-auth-field">
                  <label className="sa-auth-label" htmlFor={`${idPrefix}-reg-fn`}>
                    First Name *
                  </label>
                  <input
                    id={`${idPrefix}-reg-fn`}
                    type="text"
                    required
                    className="sa-auth-input"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
                <div className="sa-auth-field">
                  <label className="sa-auth-label" htmlFor={`${idPrefix}-reg-ln`}>
                    Last Name *
                  </label>
                  <input
                    id={`${idPrefix}-reg-ln`}
                    type="text"
                    required
                    className="sa-auth-input"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>
              <div className="sa-auth-field">
                <label className="sa-auth-label" htmlFor={`${idPrefix}-reg-email`}>
                  Email address *
                </label>
                <input
                  id={`${idPrefix}-reg-email`}
                  type="email"
                  required
                  className="sa-auth-input"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                />
              </div>
              <div className="sa-auth-field">
                <label className="sa-auth-label" htmlFor={`${idPrefix}-reg-pass`}>
                  Password *
                </label>
                <div className="sa-auth-input-wrap">
                  <input
                    id={`${idPrefix}-reg-pass`}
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
                <label className="sa-auth-label" htmlFor={`${idPrefix}-reg-confirm`}>
                  Password Confirmation *
                </label>
                <input
                  id={`${idPrefix}-reg-confirm`}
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
            <div className="sa-nsl-buttons">
              <button
                type="button"
                className="sa-nsl-btn sa-nsl-facebook"
                onClick={() => handleSocial('Facebook')}
              >
                <span className="sa-nsl-svg">
                  <FacebookIcon />
                </span>
                <span className="sa-nsl-label">
                  Continue with <b>Facebook</b>
                </span>
              </button>
              <button
                type="button"
                className="sa-nsl-btn sa-nsl-google"
                onClick={() => handleSocial('Google')}
              >
                <span className="sa-nsl-svg">
                  <GoogleIcon />
                </span>
                <span className="sa-nsl-label">
                  Continue with <b>Google</b>
                </span>
              </button>
            </div>
            <div className="sa-auth-switch">
              Already have an account?
              <button type="button" onClick={() => switchMode('login')}>
                Login
              </button>
            </div>
          </>
        )}

        {mode === 'forgot' && (
          <>
            <h2 id={`${idPrefix}-auth-heading`} className="sa-auth-title">Reset Password</h2>
            {forgotSent ? (
              <div
                style={{
                  background: 'rgba(46,164,79,0.2)',
                  border: '1px solid #4ade80',
                  borderRadius: 10,
                  padding: 16,
                  marginBottom: 20,
                }}
              >
                Password reset link sent! Please check your email inbox.
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.forgotPassword(loginEmail).catch(() => {});
                  setForgotSent(true);
                }}
              >
                <p style={{ color: '#d0d4e1', fontSize: 14.5, marginBottom: 18 }}>
                  Enter your username or email address and we will send you a link to reset your
                  password.
                </p>
                <div className="sa-auth-field">
                  <label className="sa-auth-label" htmlFor={`${idPrefix}-forgot-email`}>
                    Username or Email *
                  </label>
                  <input
                    id={`${idPrefix}-forgot-email`}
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
              <button type="button" onClick={() => switchMode('login')}>
                Back to Login
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export const AuthModals: React.FC = () => {
  const { authModal, setAuthModal } = useStore();

  useEffect(() => {
    if (!authModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAuthModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authModal, setAuthModal]);

  if (!authModal) return null;

  return (
    <div className="sa-modal-backdrop" onClick={() => setAuthModal(null)}>
      <AuthSplitCard
        mode={authModal}
        onSwitchMode={(next) => setAuthModal(next)}
        onClose={() => setAuthModal(null)}
        idPrefix="sa-modal"
      />
    </div>
  );
};

export const InlineAuthSection: React.FC<{
  showShopLink?: boolean;
}> = ({ showShopLink = false }) => {
  const [mode, setMode] = useState<Exclude<AuthModalMode, null>>('login');

  return (
    <section id="section-67-34" className="sa-inline-auth-sec">
      <div className="sa-container sa-inline-auth-wrap">
        <AuthSplitCard
          mode={mode}
          onSwitchMode={setMode}
          idPrefix="sa-inline"
        />
        {showShopLink && (
          <div style={{ marginTop: 24, textAlign: 'center' }}>
            <Link to="/barcode-scanners/" className="sa-wishlist-shop-link">
              Browse Barcode Scanners
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};
