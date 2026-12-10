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
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';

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

  return (
    <div
      className="tactical-grid-bg"
      style={{
        minHeight: 'calc(100vh - 58px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        backgroundColor: 'var(--bg-app)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Ambient spotlights */}
      <div
        style={{
          position: 'absolute',
          width: '440px',
          height: '440px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(245, 158, 11, 0.14), transparent 70%)',
          top: '-120px',
          left: '12%',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.12), transparent 70%)',
          bottom: '-120px',
          right: '10%',
          pointerEvents: 'none',
        }}
      />

      <div
        className="cr-modal-panel"
        style={{
          width: '100%',
          maxWidth: '500px',
          background: 'var(--bg-glass-strong)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid var(--border-medium)',
          borderRadius: '18px',
          padding: '32px',
          boxShadow: 'var(--shadow-lg), 0 0 40px rgba(245, 158, 11, 0.08)',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '26px' }}>
          <div
            className="cr-float"
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #f59e0b, #8b5cf6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px',
              boxShadow: '0 8px 24px rgba(245, 158, 11, 0.36)',
            }}
          >
            <Crown size={28} color="#090a0f" strokeWidth={2.5} />
          </div>

          <h2 style={{ fontSize: '23px', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            CODE ROYALE
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>
            Competitive coding arena &amp; proctored contest platform
          </p>
        </div>

        {/* Mode Switcher */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '6px',
            background: 'var(--bg-tertiary)',
            padding: '4px',
            borderRadius: '10px',
            marginBottom: '22px',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMessage('');
            }}
            style={{
              background: mode === 'login' ? 'var(--bg-secondary)' : 'transparent',
              color: mode === 'login' ? 'var(--text-primary)' : 'var(--text-secondary)',
              border: mode === 'login' ? '1px solid var(--border-medium)' : '1px solid transparent',
              padding: '8px',
              borderRadius: '7px',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '13px',
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMessage('');
            }}
            style={{
              background: mode === 'register' ? 'var(--bg-secondary)' : 'transparent',
              color: mode === 'register' ? 'var(--text-primary)' : 'var(--text-secondary)',
              border: mode === 'register' ? '1px solid var(--border-medium)' : '1px solid transparent',
              padding: '8px',
              borderRadius: '7px',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '13px',
            }}
          >
            Create Account
          </button>
        </div>

        {errorMessage && (
          <div
            style={{
              background: 'var(--verdict-wa-bg)',
              border: '1px solid var(--verdict-wa-border)',
              color: 'var(--verdict-wa)',
              padding: '10px 14px',
              borderRadius: '8px',
              marginBottom: '16px',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <AlertCircle size={16} />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div
            style={{
              background: 'var(--verdict-ac-bg)',
              border: '1px solid var(--verdict-ac-border)',
              color: 'var(--verdict-ac)',
              padding: '10px 14px',
              borderRadius: '8px',
              marginBottom: '16px',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <CheckCircle2 size={16} />
            <span>{successMessage}</span>
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '6px' }}>
                EMAIL OR USERNAME
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                <input
                  type="text"
                  placeholder="e.g. owner@coderoyale.dev"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  style={{ width: '100%', paddingLeft: '38px', height: '40px' }}
                  required
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '6px' }}>
                PASSWORD
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ width: '100%', paddingLeft: '38px', paddingRight: '38px', height: '40px' }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '10px',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary"
              style={{ width: '100%', height: '42px', justifyContent: 'center', fontSize: '14px', marginTop: '6px' }}
            >
              {isLoading ? 'Authenticating...' : 'Sign In to CODE ROYALE'}
              <ArrowRight size={16} />
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                  FULL NAME *
                </label>
                <input
                  type="text"
                  placeholder="Alex Rivera"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  style={{ width: '100%', height: '38px' }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                  USERNAME *
                </label>
                <input
                  type="text"
                  placeholder="alex_coder"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  style={{ width: '100%', height: '38px' }}
                  required
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                EMAIL ADDRESS *
              </label>
              <input
                type="email"
                placeholder="alex@gmail.com"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                style={{ width: '100%', height: '38px' }}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                  PASSWORD *
                </label>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  style={{ width: '100%', height: '38px' }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                  COUNTRY
                </label>
                <select
                  value={regCountry}
                  onChange={(e) => setRegCountry(e.target.value)}
                  style={{ width: '100%', height: '38px' }}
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
              style={{ width: '100%', height: '42px', justifyContent: 'center', fontSize: '14px', marginTop: '6px' }}
            >
              {isLoading ? 'Creating Account...' : 'Complete Registration'}
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        {/* Quick 1-Click Demo Logins */}
        <div style={{ marginTop: '24px', paddingTop: '18px', borderTop: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px', textAlign: 'center' }}>
            Quick 1-Click Demo Accounts
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div
              className="cr-card-interactive"
              onClick={() => handleQuickLogin('owner@coderoyale.dev', 'royale@owner2026')}
              style={{
                background: 'var(--accent-amber-bg)',
                border: '1px solid var(--accent-amber-border)',
                borderRadius: '8px',
                padding: '8px 10px',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-amber)', fontWeight: 700, fontSize: '12px' }}>
                <Crown size={13} /> Owner
              </div>
              <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                owner@coderoyale.dev<br />royale@owner2026
              </div>
            </div>

            <div
              className="cr-card-interactive"
              onClick={() => handleQuickLogin('admin@coderoyale.dev', 'admin@royale2026')}
              style={{
                background: 'var(--accent-purple-bg)',
                border: '1px solid var(--accent-purple-border)',
                borderRadius: '8px',
                padding: '8px 10px',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-purple)', fontWeight: 700, fontSize: '12px' }}>
                <Shield size={13} /> Admin
              </div>
              <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                admin@coderoyale.dev<br />admin@royale2026
              </div>
            </div>

            <div
              className="cr-card-interactive"
              onClick={() => handleQuickLogin('alex@gmail.com', 'alex@pass123')}
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '8px 10px',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-primary)', fontWeight: 700, fontSize: '12px' }}>
                <UserIcon size={13} /> Alex (User)
              </div>
              <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                alex@gmail.com<br />alex@pass123
              </div>
            </div>

            <div
              className="cr-card-interactive"
              onClick={() => handleQuickLogin('sophia.chen@tech.io', 'sophia@pass123')}
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '8px 10px',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-primary)', fontWeight: 700, fontSize: '12px' }}>
                <UserIcon size={13} /> Sophia (User)
              </div>
              <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                sophia.chen@tech.io<br />sophia@pass123
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
