import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ROLE_LIST, ROLE_META } from '../permissions/rbac';
import { MaskLensLogo, EyeIcon, EyeOffIcon, ArrowLeftIcon, KeyIcon } from '../components/Icons';

export default function LoginPage() {
  const { beginSignIn, verifyTwoFactor, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // mode: 'login' | 'forgot' | '2fa'
  const [mode, setMode] = useState('login');
  const [selectedRole, setSelectedRole] = useState('security_admin');
  const [username, setUsername] = useState('priya.nair@bank.com');
  const [password, setPassword] = useState('BankSec@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Forgot password state (A1)
  const [resetEmail, setResetEmail] = useState('priya.nair@bank.com');
  const [resetSent, setResetSent] = useState(false);

  // 2FA state (A2) — empty boxes ready for manual entry; default OTP is 123456
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(24);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/overview', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (mode !== '2fa' || secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [mode, secondsLeft]);

  const handleRoleSelect = (roleId) => {
    setSelectedRole(roleId);
    setUsername(ROLE_META[roleId].email);
    setResetEmail(ROLE_META[roleId].email);
    setErrorMsg('');
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMsg('Enter your bank username or email and password.');
      return;
    }
    setErrorMsg('');
    beginSignIn({ emailOrUser: username, roleId: selectedRole, skipTwoFactor: false });
    setDigits(['', '', '', '', '', '']);
    setSecondsLeft(24);
    setMode('2fa');
    setTimeout(() => document.getElementById('otp-0')?.focus(), 50);
  };

  const handleQuickDemoSignIn = () => {
    beginSignIn({ emailOrUser: username, roleId: selectedRole, skipTwoFactor: true });
    showToast(`Signed in as ${ROLE_META[selectedRole].userName} (${ROLE_META[selectedRole].label})`);
    navigate('/overview');
  };

  const handleDigitChange = (index, val) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    setErrorMsg('');
    if (clean && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleDigitKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      const next = [...digits];
      next[index - 1] = '';
      setDigits(next);
      document.getElementById(`otp-${index - 1}`)?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleDigitPaste = (e) => {
    const pasted = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = Array.from({ length: 6 }, (_, i) => pasted[i] || '');
    setDigits(next);
    setErrorMsg('');
    const focusIdx = Math.min(5, pasted.length);
    document.getElementById(`otp-${focusIdx}`)?.focus();
  };

  const handleVerify2fa = (e) => {
    e.preventDefault();
    const code = digits.join('');
    const res = verifyTwoFactor(code);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    showToast(`Signed in as ${ROLE_META[res.roleId].userName} (${ROLE_META[res.roleId].label})`);
    navigate('/overview');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#F1F4F8',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 16px',
      }}
    >
      <div
        className="bx"
        style={{
          width: '100%',
          maxWidth: 420,
          padding: '32px 32px 28px',
          boxShadow: '0 8px 28px rgba(15, 27, 51, 0.06)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22 }}>
          <MaskLensLogo size={36} />
          <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.4px' }}>MaskLens</span>
        </div>

        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit}>
            <h1 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 700, letterSpacing: '-0.4px' }}>
              Sign in to MaskLens
            </h1>
            <div style={{ fontSize: 13.5, color: '#5F6B7E', marginBottom: 22 }}>
              Use your bank account to continue
            </div>

            {errorMsg && (
              <div className="ml-banner-red" style={{ marginBottom: 16, padding: '10px 12px' }}>
                <span>{errorMsg}</span>
              </div>
            )}

            <div style={{ marginBottom: 14 }}>
              <label className="fl" htmlFor="demo-role">
                Demo role (for testing all 7 banking roles)
              </label>
              <select
                id="demo-role"
                className="in sel-native"
                value={selectedRole}
                onChange={(e) => handleRoleSelect(e.target.value)}
                style={{ width: '100%' }}
              >
                {ROLE_LIST.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label} — {r.userName} ({r.branch})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label className="fl" htmlFor="login-email">
                Username or bank email
              </label>
              <input
                id="login-email"
                className="in"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="name@bank.com"
              />
            </div>

            <div style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label className="fl" htmlFor="login-pass" style={{ marginBottom: 0 }}>
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetSent(false);
                    setErrorMsg('');
                    setMode('forgot');
                  }}
                  style={{
                    border: 0,
                    background: 'transparent',
                    color: '#2457D6',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  Forgot password?
                </button>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-pass"
                  className="in"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingRight: 42 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    border: 0,
                    background: 'transparent',
                    color: '#5F6B7E',
                    cursor: 'pointer',
                    display: 'inline-flex',
                  }}
                >
                  {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                </button>
              </div>
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 13.5,
                color: '#3B475C',
                marginBottom: 20,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{ width: 15, height: 15, accentColor: '#0B1F4B' }}
              />
              <span>Remember me on this device</span>
            </label>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button type="submit" className="btn pri" style={{ width: '100%', height: 42 }}>
                Sign in
              </button>
              <button
                type="button"
                className="btn sec"
                style={{ width: '100%', height: 40 }}
                onClick={handleQuickDemoSignIn}
              >
                Quick demo sign in (skip 2FA)
              </button>
            </div>
          </form>
        )}

        {mode === 'forgot' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!resetEmail.trim() || !resetEmail.includes('@')) {
                setErrorMsg('Enter a valid bank email address.');
                return;
              }
              setErrorMsg('');
              setResetSent(true);
              showToast(`Reset link sent to ${resetEmail}`);
            }}
          >
            <h1 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 700, letterSpacing: '-0.4px' }}>
              Reset your password
            </h1>
            <div style={{ fontSize: 13.5, color: '#5F6B7E', marginBottom: 20, lineHeight: 1.5 }}>
              Enter your bank email and we will send you a link to reset your password.
            </div>

            {errorMsg && (
              <div className="ml-banner-red" style={{ marginBottom: 14, padding: '10px 12px' }}>
                <span>{errorMsg}</span>
              </div>
            )}

            {resetSent && (
              <div className="ml-banner-green" style={{ marginBottom: 16 }}>
                <span>Reset link sent to <b>{resetEmail}</b>. Check your bank inbox.</span>
              </div>
            )}

            <div style={{ marginBottom: 18 }}>
              <label className="fl" htmlFor="reset-email">
                Bank email
              </label>
              <input
                id="reset-email"
                className="in"
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
              />
            </div>

            <button type="submit" className="btn pri" style={{ width: '100%', height: 42, marginBottom: 14 }}>
              Send reset link
            </button>
            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
                setMode('login');
              }}
              style={{
                width: '100%',
                border: 0,
                background: 'transparent',
                color: '#2457D6',
                fontWeight: 600,
                fontSize: 13.5,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <ArrowLeftIcon size={15} />
              <span>Back to sign in</span>
            </button>
          </form>
        )}

        {mode === '2fa' && (
          <form onSubmit={handleVerify2fa}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: '#EAF0FB',
                color: '#0B1F4B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 14,
              }}
            >
              <KeyIcon size={18} />
            </div>
            <h1 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 700, letterSpacing: '-0.4px' }}>
              Enter your code
            </h1>
            <div style={{ fontSize: 13.5, color: '#5F6B7E', marginBottom: 18, lineHeight: 1.5 }}>
              Enter the 6-digit code from your bank authenticator app for <b>{username}</b>.
            </div>

            {errorMsg && (
              <div className="ml-banner-red" style={{ marginBottom: 14, padding: '10px 12px' }}>
                <span>{errorMsg}</span>
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              {digits.map((d, idx) => (
                <input
                  key={idx}
                  id={`otp-${idx}`}
                  value={d}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                  onPaste={handleDigitPaste}
                  inputMode="numeric"
                  maxLength={1}
                  aria-label={`Digit ${idx + 1}`}
                  className="in m"
                  style={{
                    width: 48,
                    height: 50,
                    textAlign: 'center',
                    fontSize: 20,
                    fontWeight: 600,
                    padding: 0,
                  }}
                />
              ))}
            </div>

            <div style={{ fontSize: 12.5, color: '#5F6B7E', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Code expires in 0:{String(secondsLeft).padStart(2, '0')}</span>
              <button
                type="button"
                onClick={() => {
                  setSecondsLeft(30);
                  setDigits(['', '', '', '', '', '']);
                  setErrorMsg('');
                  document.getElementById('otp-0')?.focus();
                  showToast('Verification code resent (default OTP: 123456)');
                }}
                style={{
                  border: 0,
                  background: 'transparent',
                  color: '#2457D6',
                  fontWeight: 600,
                  fontSize: 12.5,
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                Resend code
              </button>
            </div>

            <button type="submit" className="btn pri" style={{ width: '100%', height: 42, marginBottom: 12 }}>
              Verify and sign in
            </button>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <button
                type="button"
                onClick={() => {
                  setSecondsLeft(30);
                  setErrorMsg('');
                  document.getElementById('otp-0')?.focus();
                  showToast('SMS backup OTP sent (default OTP: 123456)');
                }}
                style={{ border: 0, background: 'transparent', color: '#2457D6', fontWeight: 600, cursor: 'pointer', padding: 0 }}
              >
                Use another method
              </button>
              <button
                type="button"
                onClick={() => setMode('login')}
                style={{ border: 0, background: 'transparent', color: '#5F6B7E', fontWeight: 600, cursor: 'pointer', padding: 0 }}
              >
                Back to sign in
              </button>
            </div>
          </form>
        )}
      </div>

      <div style={{ marginTop: 22, fontSize: 12.5, color: '#5F6B7E', display: 'flex', gap: 12 }}>
        <span>© 2026 MaskLens</span>
        <span>|</span>
        <button
          type="button"
          onClick={() => showToast('First National Bank Privacy Standard v2.4')}
          style={{ border: 0, background: 'transparent', color: '#5F6B7E', cursor: 'pointer', padding: 0, fontSize: 12.5 }}
        >
          Privacy
        </button>
        <span>|</span>
        <button
          type="button"
          onClick={() => showToast('Bank Internal Security Policy applies')}
          style={{ border: 0, background: 'transparent', color: '#5F6B7E', cursor: 'pointer', padding: 0, fontSize: 12.5 }}
        >
          Terms
        </button>
        <span>|</span>
        <button
          type="button"
          onClick={() => showToast('IT Security Desk: ext. 4400')}
          style={{ border: 0, background: 'transparent', color: '#5F6B7E', cursor: 'pointer', padding: 0, fontSize: 12.5 }}
        >
          Help
        </button>
      </div>
    </div>
  );
}

