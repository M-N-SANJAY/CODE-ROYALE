import React, { useState } from 'react';
import {
  Crown,
  Lock,
  Mail,
  User as UserIcon,
  Eye,
  EyeOff,
  Shield,
  ArrowRight,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { InlineNotice } from './ui/InlineNotice';

interface LoginPageProps {
  onSuccess?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess }) => {
  const { login, register } = useCodeRoyale();

  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login Form
  const [identifier, setIdentifier] = useState('owner@coderoyale.dev');
  const [password, setPassword] = useState('royale@owner2026');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Register Form
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regCountry, setRegCountry] = useState('US');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);
    const res = await login(identifier, password);
    setIsLoading(false);
    if (res.success) {
      setSuccessMessage(res.message);
      if (onSuccess) onSuccess();
    } else {
      setErrorMessage(res.message);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!regName.trim() || !regUsername.trim() || !regEmail.trim() || !regPassword) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    setIsLoading(true);
    const res = await register({
      name: regName,
      username: regUsername,
      email: regEmail,
      password: regPassword,
      country: regCountry,
    });
    setIsLoading(false);
    if (res.success) {
      setSuccessMessage(res.message);
      if (onSuccess) onSuccess();
    } else {
      setErrorMessage(res.message);
    }
  };

  const handleQuickLogin = async (id: string, pass: string) => {
    setIdentifier(id);
    setPassword(pass);
    setErrorMessage('');
    setIsLoading(true);
    const res = await login(id, pass);
    setIsLoading(false);
    if (res.success) {
      setSuccessMessage(res.message);
      if (onSuccess) onSuccess();
    } else {
      setErrorMessage(res.message);
    }
  };

  const demoAccounts = [
    {
      label: 'Owner',
      email: 'owner@coderoyale.dev',
      pass: 'royale@owner2026',
      icon: <Crown size={13} strokeWidth={1.5} color="var(--accent-amber-text)" aria-hidden="true" />,
    },
    {
      label: 'Admin',
      email: 'admin@coderoyale.dev',
      pass: 'admin@royale2026',
      icon: <Shield size={13} strokeWidth={1.5} color="var(--text-secondary)" aria-hidden="true" />,
    },
    {
      label: 'Alex (User)',
      email: 'alex@gmail.com',
      pass: 'alex@pass123',
      icon: <UserIcon size={13} strokeWidth={1.5} color="var(--text-secondary)" aria-hidden="true" />,
    },
    {
      label: 'Sophia (User)',
      email: 'sophia.chen@tech.io',
      pass: 'sophia@pass123',
      icon: <UserIcon size={13} strokeWidth={1.5} color="var(--text-secondary)" aria-hidden="true" />,
    },
  ];

  return (
    <div className="cr-auth-shell">
      <div className="cr-surface cr-panel-fade cr-auth-card">
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <div className="cr-auth-brand" aria-hidden="true">
            <Crown size={20} color="var(--text-on-accent)" strokeWidth={1.5} aria-hidden="true" />
          </div>

          <h1 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>
            {mode === 'login' ? 'Sign in to CODE ROYALE' : 'Create your account'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>
            Competitive coding arena &amp; proctored contest platform
          </p>
        </div>

        {/* Mode Switcher */}
        <div role="tablist" aria-label="Authentication mode" className="cr-auth-tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => {
              setMode('login');
              setErrorMessage('');
              setSuccessMessage('');
            }}
            className="cr-auth-tab"
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => {
              setMode('register');
              setErrorMessage('');
              setSuccessMessage('');
            }}
            className="cr-auth-tab"
          >
            Create Account
          </button>
        </div>

        {errorMessage && (
          <InlineNotice variant="error" onDismiss={() => setErrorMessage('')} style={{ marginBottom: '14px' }}>
            {errorMessage}
          </InlineNotice>
        )}

        {successMessage && (
          <InlineNotice variant="success" style={{ marginBottom: '14px' }}>
            {successMessage}
          </InlineNotice>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label
                htmlFor="cr-login-identifier"
                style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '6px' }}
              >
                Email or username
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={15}
                  strokeWidth={1.5}
                  color="var(--text-muted)"
                  aria-hidden="true"
                  style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                />
                <input
                  id="cr-login-identifier"
                  type="text"
                  autoComplete="username"
                  placeholder="owner@coderoyale.dev"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  style={{ width: '100%', paddingLeft: '34px', height: '38px' }}
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="cr-login-password"
                style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '6px' }}
              >
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={15}
                  strokeWidth={1.5}
                  color="var(--text-muted)"
                  aria-hidden="true"
                  style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                />
                <input
                  id="cr-login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ width: '100%', paddingLeft: '34px', paddingRight: '38px', height: '38px' }}
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="cr-auth-pwd-toggle"
                >
                  {showPassword ? (
                    <EyeOff size={15} strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <Eye size={15} strokeWidth={1.5} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary"
              style={{ width: '100%', height: '38px', marginTop: '4px', fontSize: '13.5px' }}
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
              <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="cr-auth-grid-2">
              <div>
                <label
                  htmlFor="cr-reg-name"
                  style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '5px' }}
                >
                  Full name
                </label>
                <input
                  id="cr-reg-name"
                  type="text"
                  placeholder="Alex Rivera"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  style={{ width: '100%', height: '36px' }}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="cr-reg-username"
                  style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '5px' }}
                >
                  Username
                </label>
                <input
                  id="cr-reg-username"
                  type="text"
                  placeholder="alex_coder"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  style={{ width: '100%', height: '36px' }}
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="cr-reg-email"
                style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '5px' }}
              >
                Email address
              </label>
              <input
                id="cr-reg-email"
                type="email"
                placeholder="alex@gmail.com"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                style={{ width: '100%', height: '36px' }}
                required
              />
            </div>

            <div className="cr-auth-grid-2">
              <div>
                <label
                  htmlFor="cr-reg-password"
                  style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '5px' }}
                >
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="cr-reg-password"
                    type={showRegPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="••••••••••••"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    style={{ width: '100%', paddingRight: '38px', height: '36px' }}
                    required
                  />
                  <button
                    type="button"
                    aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowRegPassword((v) => !v)}
                    className="cr-auth-pwd-toggle"
                  >
                    {showRegPassword ? (
                      <EyeOff size={15} strokeWidth={1.5} aria-hidden="true" />
                    ) : (
                      <Eye size={15} strokeWidth={1.5} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="cr-reg-country"
                  style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '5px' }}
                >
                  Country
                </label>
                <select
                  id="cr-reg-country"
                  value={regCountry}
                  onChange={(e) => setRegCountry(e.target.value)}
                  style={{ width: '100%', height: '36px' }}
                >
                  <option value="US">US</option>
                  <option value="IN">IN</option>
                  <option value="CA">CA</option>
                  <option value="SG">SG</option>
                  <option value="DE">DE</option>
                  <option value="JP">JP</option>
                  <option value="GB">GB</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary"
              style={{ width: '100%', height: '38px', marginTop: '4px', fontSize: '13.5px' }}
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
              <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </form>
        )}

        {/* Quick 1-Click Demo Logins */}
        <div style={{ marginTop: '22px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
          <div
            style={{
              fontSize: '11px',
              color: 'var(--text-muted)',
              fontWeight: 600,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              marginBottom: '10px',
            }}
          >
            Quick Demo Access
          </div>

          <div className="cr-auth-grid-2">
            {demoAccounts.map((acc) => (
              <button
                key={acc.email}
                type="button"
                disabled={isLoading}
                onClick={() => handleQuickLogin(acc.email, acc.pass)}
                className="cr-card-interactive cr-auth-demo-card"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-primary)', fontWeight: 600, fontSize: '12px' }}>
                  {acc.icon}
                  <span>{acc.label}</span>
                </div>
                <div className="cr-auth-demo-email">{acc.email}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
