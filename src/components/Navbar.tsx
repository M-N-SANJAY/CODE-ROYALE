import React, { useEffect, useRef, useState } from 'react';
import {
  Shield,
  Crown,
  Trophy,
  BookOpen,
  Sliders,
  ChevronDown,
  Check,
  Zap,
  Award,
  LogOut,
  Sun,
  Moon,
  Bookmark,
  Crosshair,
  Menu,
  X,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { useTheme } from '../context/ThemeContext';
import { formatRating, getRatingTier } from '../utils/ratingTiers';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

interface NavItemDef {
  id: string;
  label: string;
  activeTabs: string[];
  icon: React.ReactNode;
  badge?: React.ReactNode;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab }) => {
  const { currentUser, switchRole, switchUser, users, contests, antiCheatEvents, logout, isAuthenticated } =
    useCodeRoyale();
  const { theme, toggleTheme } = useTheme();
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showMobileDrawer, setShowMobileDrawer] = useState(false);
  const dropdownAreaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showRoleDropdown && !showUserDropdown && !showMobileDrawer) return;
    const handleMouseDown = (e: MouseEvent) => {
      if (dropdownAreaRef.current && !dropdownAreaRef.current.contains(e.target as Node)) {
        setShowRoleDropdown(false);
        setShowUserDropdown(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowRoleDropdown(false);
        setShowUserDropdown(false);
        setShowMobileDrawer(false);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showRoleDropdown, showUserDropdown, showMobileDrawer]);

  const hasLiveContest = contests.some((c) => c.status === 'LIVE');
  const myTier = getRatingTier(currentUser.rating);
  const criticalEventsCount = antiCheatEvents.filter(
    (e) => e.severity === 'critical' || e.severity === 'high'
  ).length;

  const isPrivileged = currentUser.role === 'admin' || currentUser.role === 'owner';

  const navItems: NavItemDef[] = [
    {
      id: 'warfare',
      label: 'Warfare',
      activeTabs: ['warfare'],
      icon: <Crosshair size={14} />,
    },
    {
      id: 'problems',
      label: 'Problems',
      activeTabs: ['problems', 'problem-workspace'],
      icon: <BookOpen size={14} />,
    },
    {
      id: 'contests',
      label: 'Contests',
      activeTabs: ['contests', 'contest-arena'],
      icon: <Trophy size={14} />,
      badge: hasLiveContest ? (
        <span
          className="cr-pill"
          style={{
            fontSize: '9.5px',
            background: 'var(--verdict-ac-bg)',
            color: 'var(--verdict-ac)',
            border: '1px solid var(--verdict-ac-border)',
            padding: '0 5px',
          }}
        >
          <span className="cr-live-dot" />
          LIVE
        </span>
      ) : undefined,
    },
    {
      id: 'rankings',
      label: 'Rankings',
      activeTabs: ['rankings'],
      icon: <Award size={14} />,
    },
    {
      id: 'leaderboard',
      label: 'Standings',
      activeTabs: ['leaderboard'],
      icon: <Zap size={14} />,
    },
    {
      id: 'lists',
      label: 'Lists',
      activeTabs: ['lists'],
      icon: <Bookmark size={14} />,
    },
    ...(isPrivileged
      ? [
          {
            id: 'sentinel-hub',
            label: 'Sentinel',
            activeTabs: ['sentinel-hub'],
            icon: <Shield size={14} />,
            badge:
              criticalEventsCount > 0 ? (
                <span
                  className="cr-tabular"
                  style={{
                    background: 'var(--verdict-wa)',
                    color: '#fff',
                    fontSize: '10px',
                    fontWeight: 700,
                    padding: '0 5px',
                    borderRadius: '999px',
                    lineHeight: '16px',
                  }}
                >
                  {criticalEventsCount}
                </span>
              ) : undefined,
          },
          {
            id: 'admin-studio',
            label: 'Admin Studio',
            activeTabs: ['admin-studio'],
            icon: <Sliders size={14} />,
          },
        ]
      : []),
    ...(currentUser.role === 'owner'
      ? [
          {
            id: 'owner-panel',
            label: 'Owner',
            activeTabs: ['owner-panel'],
            icon: <Crown size={14} color="var(--accent-amber)" />,
          },
        ]
      : []),
  ];

  const handleNavigate = (tabId: string) => {
    setCurrentTab(tabId);
    setShowMobileDrawer(false);
    setShowRoleDropdown(false);
    setShowUserDropdown(false);
  };

  const roleOptions = [
    { role: 'owner' as const, label: 'Platform Owner', desc: 'Full governance & audit access' },
    { role: 'admin' as const, label: 'Admin / Setter', desc: 'Problems, contests & proctoring' },
    { role: 'consumer' as const, label: 'Contestant', desc: 'Solve problems & join contests' },
  ];

  const roleLabel =
    currentUser.role === 'owner' ? 'Owner' : currentUser.role === 'admin' ? 'Admin' : 'Contestant';

  return (
    <>
      <header className="cr-navbar">
        {/* Left: Brand & Desktop Primary Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0 }}>
          <button
            type="button"
            onClick={() => handleNavigate('warfare')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '9px',
              background: 'transparent',
              border: 'none',
              padding: '2px 4px',
              borderRadius: '8px',
              cursor: 'pointer',
              flexShrink: 0,
              whiteSpace: 'nowrap',
            }}
          >
            <span
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '7px',
                background: 'var(--accent-amber)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Crown size={16} color="#09090b" strokeWidth={2.4} />
            </span>
            <span
              style={{
                fontWeight: 800,
                fontSize: '15px',
                letterSpacing: '-0.03em',
                color: 'var(--text-primary)',
                whiteSpace: 'nowrap',
              }}
            >
              CODE ROYALE
            </span>
            <span className="cr-brand-tag">ARENA</span>
          </button>

          {isAuthenticated && (
            <nav className="cr-nav-desktop" aria-label="Primary navigation">
              {navItems.map((item) => {
                const isActive = item.activeTabs.includes(currentTab);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="cr-nav-tab"
                    data-active={isActive}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNavigate(item.id)}
                  >
                    <span style={{ display: 'inline-flex', color: isActive ? 'var(--accent-amber)' : 'currentColor' }}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                    {item.badge}
                  </button>
                );
              })}
            </nav>
          )}
        </div>

        {/* Right: Theme, Desktop Role/Profile, Mobile Drawer Toggle */}
        <div ref={dropdownAreaRef} style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="btn-secondary"
            style={{ width: '32px', height: '32px', padding: 0 }}
          >
            {theme === 'dark' ? <Sun size={14} color="var(--accent-amber)" /> : <Moon size={14} />}
          </button>

          {isAuthenticated ? (
            <>
              {/* Desktop Role Switcher */}
              <div className="cr-nav-desktop-only" style={{ position: 'relative' }}>
                <button
                  type="button"
                  aria-expanded={showRoleDropdown}
                  aria-haspopup="menu"
                  onClick={() => {
                    setShowRoleDropdown((v) => !v);
                    setShowUserDropdown(false);
                  }}
                  className="btn-secondary"
                  style={{
                    height: '32px',
                    padding: '0 10px',
                    fontSize: '12px',
                    gap: '5px',
                    borderColor:
                      currentUser.role === 'owner' ? 'var(--accent-amber-border)' : 'var(--border-medium)',
                  }}
                >
                  <span style={{ color: 'var(--text-muted)', fontSize: '10.5px', fontWeight: 600 }}>Role</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: currentUser.role === 'owner' ? 'var(--accent-amber)' : 'var(--text-primary)',
                    }}
                  >
                    {roleLabel}
                  </span>
                  <ChevronDown
                    size={13}
                    color="var(--text-muted)"
                    style={{
                      transform: showRoleDropdown ? 'rotate(180deg)' : 'none',
                      transition: 'transform var(--ease-fast)',
                    }}
                  />
                </button>

                {showRoleDropdown && (
                  <div
                    role="menu"
                    className="cr-dropdown-enter"
                    style={{
                      position: 'absolute',
                      top: '38px',
                      right: 0,
                      width: '240px',
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-medium)',
                      borderRadius: '10px',
                      boxShadow: 'var(--shadow-lg)',
                      padding: '6px',
                      zIndex: 1010,
                    }}
                  >
                    <div
                      style={{
                        padding: '6px 8px',
                        fontSize: '10.5px',
                        color: 'var(--text-muted)',
                        fontWeight: 600,
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase',
                        borderBottom: '1px solid var(--border-subtle)',
                        marginBottom: '4px',
                      }}
                    >
                      Switch Active Role
                    </div>

                    {roleOptions.map((item) => {
                      const active = currentUser.role === item.role;
                      return (
                        <button
                          key={item.role}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            switchRole(item.role);
                            setShowRoleDropdown(false);
                          }}
                          className="cr-row-hover"
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            padding: '8px',
                            borderRadius: '7px',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            background: active ? 'var(--bg-tertiary)' : 'transparent',
                            color: active ? 'var(--accent-amber)' : 'var(--text-primary)',
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '12.5px' }}>{item.label}</div>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.desc}</div>
                          </div>
                          {active && <Check size={14} color="var(--accent-amber)" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Desktop User Profile Menu */}
              <div className="cr-nav-desktop-only" style={{ position: 'relative' }}>
                <button
                  type="button"
                  aria-expanded={showUserDropdown}
                  aria-haspopup="menu"
                  onClick={() => {
                    setShowUserDropdown((v) => !v);
                    setShowRoleDropdown(false);
                  }}
                  className="btn-secondary"
                  style={{
                    height: '32px',
                    padding: '2px 9px 2px 4px',
                    gap: '7px',
                  }}
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '6px',
                      objectFit: 'cover',
                    }}
                  />
                  <span style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        maxWidth: '92px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {currentUser.username}
                    </span>
                    <span className="cr-tabular" style={{ fontSize: '10px', color: myTier.color, fontWeight: 600 }}>
                      {currentUser.rating !== null ? formatRating(currentUser.rating) : 'Unrated'}
                    </span>
                  </span>
                  <ChevronDown
                    size={13}
                    color="var(--text-muted)"
                    style={{
                      transform: showUserDropdown ? 'rotate(180deg)' : 'none',
                      transition: 'transform var(--ease-fast)',
                    }}
                  />
                </button>

                {showUserDropdown && (
                  <div
                    role="menu"
                    className="cr-dropdown-enter"
                    style={{
                      position: 'absolute',
                      top: '38px',
                      right: 0,
                      width: '268px',
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-medium)',
                      borderRadius: '10px',
                      boxShadow: 'var(--shadow-lg)',
                      padding: '8px',
                      zIndex: 1010,
                    }}
                  >
                    <div style={{ padding: '6px 8px 10px', borderBottom: '1px solid var(--border-subtle)' }}>
                      <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                        {currentUser.name}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{currentUser.email}</div>
                      <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                        <span className="badge-easy cr-tabular">Easy {currentUser.solvedCount.easy}</span>
                        <span className="badge-medium cr-tabular">Med {currentUser.solvedCount.medium}</span>
                        <span className="badge-hard cr-tabular">Hard {currentUser.solvedCount.hard}</span>
                      </div>
                    </div>

                    <div
                      style={{
                        padding: '8px 8px 4px',
                        fontSize: '10.5px',
                        color: 'var(--text-muted)',
                        fontWeight: 600,
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase',
                      }}
                    >
                      Quick Account Switch
                    </div>

                    <div style={{ maxHeight: '196px', overflowY: 'auto' }}>
                      {users.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            switchUser(u.id);
                            setShowUserDropdown(false);
                          }}
                          className="cr-row-hover"
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            padding: '6px 8px',
                            borderRadius: '7px',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            background: u.id === currentUser.id ? 'var(--bg-tertiary)' : 'transparent',
                          }}
                        >
                          <img
                            src={u.avatar}
                            alt={u.username}
                            style={{ width: '22px', height: '22px', borderRadius: '6px', objectFit: 'cover' }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                fontWeight: 600,
                                fontSize: '12.5px',
                                color: 'var(--text-primary)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {u.username}
                            </div>
                            <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>
                              {u.role.toUpperCase()}
                            </div>
                          </div>
                          {u.id === currentUser.id && <Check size={14} color="var(--accent-amber)" />}
                        </button>
                      ))}
                    </div>

                    <div style={{ borderTop: '1px solid var(--border-subtle)', marginTop: '6px', paddingTop: '6px' }}>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={async () => {
                          setShowUserDropdown(false);
                          await logout();
                          setCurrentTab('login');
                        }}
                        className="btn-danger"
                        style={{ width: '100%', justifyContent: 'flex-start', padding: '7px 10px' }}
                      >
                        <LogOut size={14} />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile Menu Drawer Trigger (<= 1220px) */}
              <button
                type="button"
                aria-label="Open navigation menu"
                aria-expanded={showMobileDrawer}
                onClick={() => setShowMobileDrawer(true)}
                className="btn-secondary cr-nav-mobile-only"
                style={{ height: '32px', padding: '0 10px', gap: '6px' }}
              >
                <img
                  src={currentUser.avatar}
                  alt=""
                  style={{ width: '20px', height: '20px', borderRadius: '5px', objectFit: 'cover' }}
                />
                <Menu size={16} />
              </button>
            </>
          ) : (
            <button type="button" onClick={() => handleNavigate('login')} className="btn-primary">
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Accessible Mobile & Tablet Slide-Over Navigation Drawer */}
      {isAuthenticated && showMobileDrawer && (
        <>
          <div className="cr-drawer-backdrop" onClick={() => setShowMobileDrawer(false)} />
          <aside className="cr-drawer" aria-label="Mobile navigation">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  style={{ width: '32px', height: '32px', borderRadius: '7px', objectFit: 'cover' }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {currentUser.username}
                  </div>
                  <div className="cr-tabular" style={{ fontSize: '11px', color: myTier.color, fontWeight: 600 }}>
                    {roleLabel} · {currentUser.rating !== null ? formatRating(currentUser.rating) : 'Unrated'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setShowMobileDrawer(false)}
                className="btn-ghost"
                style={{ width: '32px', height: '32px', padding: 0 }}
              >
                <X size={17} />
              </button>
            </div>

            {/* Navigation Links */}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }} aria-label="Mobile sections">
              <div style={{ fontSize: '10.5px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase', padding: '0 8px 4px' }}>
                Navigation
              </div>
              {navItems.map((item) => {
                const isActive = item.activeTabs.includes(currentTab);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '9px 10px',
                      borderRadius: '8px',
                      border: `1px solid ${isActive ? 'var(--border-medium)' : 'transparent'}`,
                      background: isActive ? 'var(--bg-tertiary)' : 'transparent',
                      color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                      fontSize: '13.5px',
                      fontWeight: isActive ? 600 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '9px' }}>
                      <span style={{ color: isActive ? 'var(--accent-amber)' : 'currentColor', display: 'inline-flex' }}>
                        {item.icon}
                      </span>
                      {item.label}
                    </span>
                    {item.badge}
                  </button>
                );
              })}
            </nav>

            {/* Role Switcher */}
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase', padding: '0 4px 8px' }}>
                Active Role
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                {roleOptions.map((item) => {
                  const active = currentUser.role === item.role;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => switchRole(item.role)}
                      style={{
                        padding: '7px 6px',
                        borderRadius: '7px',
                        border: `1px solid ${active ? 'var(--accent-amber-border)' : 'var(--border-subtle)'}`,
                        background: active ? 'var(--accent-amber-bg)' : 'var(--bg-primary)',
                        color: active ? 'var(--accent-amber)' : 'var(--text-secondary)',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {item.role === 'owner' ? 'Owner' : item.role === 'admin' ? 'Admin' : 'User'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Account Switch */}
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase', padding: '0 4px 6px' }}>
                Switch Account
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', maxHeight: '160px', overflowY: 'auto' }}>
                {users.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      switchUser(u.id);
                      setShowMobileDrawer(false);
                    }}
                    style={{
                      width: '100%',
                      padding: '6px 8px',
                      borderRadius: '7px',
                      border: 'none',
                      background: u.id === currentUser.id ? 'var(--bg-tertiary)' : 'transparent',
                      color: 'var(--text-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <img
                      src={u.avatar}
                      alt={u.username}
                      style={{ width: '20px', height: '20px', borderRadius: '5px', objectFit: 'cover' }}
                    />
                    <span style={{ flex: 1, fontSize: '12.5px', fontWeight: 600 }}>{u.username}</span>
                    {u.id === currentUser.id && <Check size={13} color="var(--accent-amber)" />}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
              <button
                type="button"
                onClick={async () => {
                  setShowMobileDrawer(false);
                  await logout();
                  setCurrentTab('login');
                }}
                className="btn-danger"
                style={{ width: '100%' }}
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          </aside>
        </>
      )}
    </>
  );
};
