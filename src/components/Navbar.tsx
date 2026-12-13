import React, { useEffect, useRef, useState } from 'react';
import {
  Shield,
  Crown,
  Trophy,
  BookOpen,
  Sliders,
  ChevronDown,
  Check,
  ListOrdered,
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
  const [showRolePopover, setShowRolePopover] = useState(false);
  const [showUserPopover, setShowUserPopover] = useState(false);
  const [showMobileDrawer, setShowMobileDrawer] = useState(false);

  const dropdownAreaRef = useRef<HTMLDivElement | null>(null);
  const roleButtonRef = useRef<HTMLButtonElement | null>(null);
  const userButtonRef = useRef<HTMLButtonElement | null>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const drawerCloseButtonRef = useRef<HTMLButtonElement | null>(null);
  const wasDrawerOpenRef = useRef(false);

  useEffect(() => {
    if (!showRolePopover && !showUserPopover) return;
    const handleMouseDown = (e: MouseEvent) => {
      if (dropdownAreaRef.current && !dropdownAreaRef.current.contains(e.target as Node)) {
        setShowRolePopover(false);
        setShowUserPopover(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showRolePopover) {
          setShowRolePopover(false);
          roleButtonRef.current?.focus();
        }
        if (showUserPopover) {
          setShowUserPopover(false);
          userButtonRef.current?.focus();
        }
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showRolePopover, showUserPopover]);

  useEffect(() => {
    if (!showMobileDrawer) {
      if (wasDrawerOpenRef.current) {
        wasDrawerOpenRef.current = false;
        mobileMenuButtonRef.current?.focus();
      }
      return;
    }

    wasDrawerOpenRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      drawerCloseButtonRef.current?.focus();
    }, 0);

    const handleDrawerKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setShowMobileDrawer(false);
        return;
      }
      if (e.key !== 'Tab' || !drawerRef.current) return;

      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleDrawerKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleDrawerKeyDown);
    };
  }, [showMobileDrawer]);

  const hasLiveContest = contests.some((c) => c.status === 'LIVE');
  const myTier = getRatingTier(currentUser.rating);
  const criticalEventsCount = antiCheatEvents.filter(
    (e) => e.severity === 'critical' || e.severity === 'high'
  ).length;

  const isPrivileged = currentUser.role === 'admin' || currentUser.role === 'owner';

  const coreNavItems: NavItemDef[] = [
    {
      id: 'warfare',
      label: 'Warfare',
      activeTabs: ['warfare'],
      icon: <Crosshair size={14} strokeWidth={1.5} aria-hidden="true" />,
    },
    {
      id: 'problems',
      label: 'Problems',
      activeTabs: ['problems', 'problem-workspace'],
      icon: <BookOpen size={14} strokeWidth={1.5} aria-hidden="true" />,
    },
    {
      id: 'contests',
      label: 'Contests',
      activeTabs: ['contests', 'contest-arena'],
      icon: <Trophy size={14} strokeWidth={1.5} aria-hidden="true" />,
      badge: hasLiveContest ? (
        <span className="cr-nav-live-pill">
          <span className="cr-nav-live-indicator" aria-hidden="true" />
          LIVE
        </span>
      ) : undefined,
    },
    {
      id: 'rankings',
      label: 'Rankings',
      activeTabs: ['rankings'],
      icon: <Award size={14} strokeWidth={1.5} aria-hidden="true" />,
    },
    {
      id: 'leaderboard',
      label: 'Standings',
      activeTabs: ['leaderboard'],
      icon: <ListOrdered size={14} strokeWidth={1.5} aria-hidden="true" />,
    },
    {
      id: 'lists',
      label: 'Lists',
      activeTabs: ['lists'],
      icon: <Bookmark size={14} strokeWidth={1.5} aria-hidden="true" />,
    },
    ...(isPrivileged
      ? [
          {
            id: 'sentinel-hub',
            label: 'Sentinel',
            activeTabs: ['sentinel-hub'],
            icon: <Shield size={14} strokeWidth={1.5} aria-hidden="true" />,
            badge:
              criticalEventsCount > 0 ? (
                <span className="cr-nav-alert-count cr-tabular" aria-label={`${criticalEventsCount} critical alerts`}>
                  {criticalEventsCount}
                </span>
              ) : undefined,
          },
        ]
      : []),
  ];

  const managementNavItems: NavItemDef[] = [
    ...(isPrivileged
      ? [
          {
            id: 'admin-studio',
            label: 'Admin Studio',
            activeTabs: ['admin-studio'],
            icon: <Sliders size={14} strokeWidth={1.5} aria-hidden="true" />,
          },
        ]
      : []),
    ...(currentUser.role === 'owner'
      ? [
          {
            id: 'owner-panel',
            label: 'Owner',
            activeTabs: ['owner-panel'],
            icon: <Crown size={14} strokeWidth={1.5} aria-hidden="true" />,
          },
        ]
      : []),
  ];

  const handleNavigate = (tabId: string) => {
    setCurrentTab(tabId);
    setShowMobileDrawer(false);
    setShowRolePopover(false);
    setShowUserPopover(false);
  };

  const roleOptions = [
    { role: 'owner' as const, shortLabel: 'Owner', label: 'Platform Owner', desc: 'Full governance & audit access' },
    { role: 'admin' as const, shortLabel: 'Admin', label: 'Admin / Setter', desc: 'Problems, contests & proctoring' },
    { role: 'consumer' as const, shortLabel: 'Contestant', label: 'Contestant', desc: 'Solve problems & join contests' },
  ];

  const roleLabel =
    currentUser.role === 'owner' ? 'Owner' : currentUser.role === 'admin' ? 'Admin' : 'Contestant';

  return (
    <>
      <header className="cr-navbar">
        {/* Left: Brand & Core Arena Navigation */}
        <div className="cr-navbar-left">
          <button
            type="button"
            className="cr-brand-btn"
            aria-label="CODE ROYALE — Go to Warfare Campaign"
            onClick={() => handleNavigate('warfare')}
          >
            <span className="cr-brand-mark" aria-hidden="true">
              <Crown size={15} strokeWidth={1.5} aria-hidden="true" />
            </span>
            <span className="cr-brand-title">CODE ROYALE</span>
          </button>

          {isAuthenticated && (
            <nav className="cr-nav-desktop" aria-label="Core Arena navigation">
              {coreNavItems.map((item) => {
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
                    <span className="cr-nav-tab-inner">
                      <span className="cr-nav-tab-icon">{item.icon}</span>
                      <span>{item.label}</span>
                      {item.badge}
                    </span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>

        {/* Right: Role-Gated Management Group, Theme, Role/Profile, Mobile Trigger */}
        <div ref={dropdownAreaRef} className="cr-navbar-right">
          {isAuthenticated && managementNavItems.length > 0 && (
            <>
              <nav className="cr-role-nav-group cr-nav-desktop-only" aria-label="Workspace management">
                {managementNavItems.map((item) => {
                  const isActive = item.activeTabs.includes(currentTab);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="cr-role-nav-tab"
                      data-active={isActive}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => handleNavigate(item.id)}
                    >
                      <span className="cr-nav-tab-icon">{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <span className="cr-nav-divider cr-nav-desktop-only" aria-hidden="true" />
            </>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="btn-secondary cr-navbar-utility-btn"
            style={{ width: '32px', height: '32px', padding: 0 }}
          >
            {theme === 'dark' ? (
              <Sun size={14} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Moon size={14} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>

          {isAuthenticated ? (
            <>
              {/* Desktop Role Switcher */}
              <div className="cr-nav-desktop-only" style={{ position: 'relative' }}>
                <button
                  ref={roleButtonRef}
                  type="button"
                  aria-expanded={showRolePopover}
                  aria-controls="cr-role-popover"
                  onClick={() => {
                    setShowRolePopover((v) => !v);
                    setShowUserPopover(false);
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
                  <span style={{ color: 'var(--text-secondary)', fontSize: '11px', fontWeight: 500 }}>Role</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: currentUser.role === 'owner' ? 'var(--accent-amber-text)' : 'var(--text-primary)',
                    }}
                  >
                    {roleLabel}
                  </span>
                  <ChevronDown
                    size={13}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    color="var(--text-secondary)"
                    style={{
                      transform: showRolePopover ? 'rotate(180deg)' : 'none',
                      transition: 'transform var(--ease-fast)',
                    }}
                  />
                </button>

                {showRolePopover && (
                  <div
                    id="cr-role-popover"
                    role="region"
                    aria-label="Switch Active Role"
                    className="cr-popover cr-popover-role cr-dropdown-enter"
                  >
                    <div className="cr-popover-label">Switch Active Role</div>

                    {roleOptions.map((item) => {
                      const active = currentUser.role === item.role;
                      return (
                        <button
                          key={item.role}
                          type="button"
                          aria-pressed={active}
                          data-active={active}
                          onClick={() => {
                            switchRole(item.role);
                            setShowRolePopover(false);
                          }}
                          className="cr-popover-item"
                        >
                          <div>
                            <div
                              style={{
                                fontWeight: 600,
                                fontSize: '12.5px',
                                color: active ? 'var(--accent-amber-text)' : 'var(--text-primary)',
                              }}
                            >
                              {item.label}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{item.desc}</div>
                          </div>
                          {active && <Check size={14} strokeWidth={1.5} color="var(--accent-amber)" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Desktop User Profile Popover */}
              <div className="cr-nav-desktop-only" style={{ position: 'relative' }}>
                <button
                  ref={userButtonRef}
                  type="button"
                  aria-expanded={showUserPopover}
                  aria-controls="cr-user-popover"
                  aria-label={`Account menu for ${currentUser.username}`}
                  onClick={() => {
                    setShowUserPopover((v) => !v);
                    setShowRolePopover(false);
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
                    alt=""
                    width={24}
                    height={24}
                    loading="lazy"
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
                    <span
                      className="cr-mono cr-tabular"
                      style={{ fontSize: '11px', color: myTier.color, fontWeight: 600 }}
                    >
                      {currentUser.rating !== null ? formatRating(currentUser.rating) : 'Unrated'}
                    </span>
                  </span>
                  <ChevronDown
                    size={13}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    color="var(--text-secondary)"
                    style={{
                      transform: showUserPopover ? 'rotate(180deg)' : 'none',
                      transition: 'transform var(--ease-fast)',
                    }}
                  />
                </button>

                {showUserPopover && (
                  <div
                    id="cr-user-popover"
                    role="region"
                    aria-label="Account profile and quick switch"
                    className="cr-popover cr-dropdown-enter"
                    style={{ padding: '8px' }}
                  >
                    <div style={{ padding: '6px 8px 10px', borderBottom: '1px solid var(--border-subtle)' }}>
                      <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                        {currentUser.name}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{currentUser.email}</div>
                      <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                        <span className="badge-easy cr-tabular">Easy {currentUser.solvedCount.easy}</span>
                        <span className="badge-medium cr-tabular">Med {currentUser.solvedCount.medium}</span>
                        <span className="badge-hard cr-tabular">Hard {currentUser.solvedCount.hard}</span>
                      </div>
                    </div>

                    <div
                      style={{
                        padding: '8px 8px 4px',
                        fontSize: '11px',
                        color: 'var(--text-secondary)',
                        fontWeight: 600,
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase',
                      }}
                    >
                      Quick Account Switch
                    </div>

                    <div style={{ maxHeight: '196px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      {users.map((u) => {
                        const isCurrent = u.id === currentUser.id;
                        return (
                          <button
                            key={u.id}
                            type="button"
                            aria-pressed={isCurrent}
                            data-active={isCurrent}
                            onClick={() => {
                              switchUser(u.id);
                              setShowUserPopover(false);
                            }}
                            className="cr-popover-item"
                            style={{ padding: '6px 8px' }}
                          >
                            <span style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
                              <img
                                src={u.avatar}
                                alt=""
                                width={22}
                                height={22}
                                loading="lazy"
                                style={{ width: '22px', height: '22px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0 }}
                              />
                              <span style={{ flex: 1, minWidth: 0 }}>
                                <span
                                  style={{
                                    display: 'block',
                                    fontWeight: 600,
                                    fontSize: '12.5px',
                                    color: 'var(--text-primary)',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {u.username}
                                </span>
                                <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)' }}>
                                  {u.role.toUpperCase()}
                                </span>
                              </span>
                            </span>
                            {isCurrent && <Check size={14} strokeWidth={1.5} color="var(--accent-amber)" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>

                    <div style={{ borderTop: '1px solid var(--border-subtle)', marginTop: '6px', paddingTop: '6px' }}>
                      <button
                        type="button"
                        onClick={async () => {
                          setShowUserPopover(false);
                          await logout();
                          setCurrentTab('login');
                        }}
                        className="btn-danger"
                        style={{ width: '100%', justifyContent: 'flex-start', padding: '7px 10px' }}
                      >
                        <LogOut size={14} strokeWidth={1.5} aria-hidden="true" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile & Tablet Drawer Trigger (<= 1180px) */}
              <button
                ref={mobileMenuButtonRef}
                type="button"
                aria-label="Open navigation menu"
                aria-expanded={showMobileDrawer}
                aria-controls="cr-mobile-drawer"
                onClick={() => setShowMobileDrawer(true)}
                className="btn-secondary cr-nav-mobile-only cr-navbar-utility-btn"
                style={{ height: '32px', padding: '0 10px', gap: '6px' }}
              >
                <img
                  src={currentUser.avatar}
                  alt=""
                  width={20}
                  height={20}
                  loading="lazy"
                  style={{ width: '20px', height: '20px', borderRadius: '5px', objectFit: 'cover' }}
                />
                <Menu size={16} strokeWidth={1.5} aria-hidden="true" />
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
          <div className="cr-drawer-backdrop" aria-hidden="true" onClick={() => setShowMobileDrawer(false)} />
          <aside
            ref={drawerRef}
            id="cr-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="cr-drawer"
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '10px',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <img
                  src={currentUser.avatar}
                  alt=""
                  width={32}
                  height={32}
                  loading="lazy"
                  style={{ width: '32px', height: '32px', borderRadius: '7px', objectFit: 'cover' }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {currentUser.username}
                  </div>
                  <div className="cr-mono cr-tabular" style={{ fontSize: '11.5px', color: myTier.color, fontWeight: 600 }}>
                    {roleLabel} · {currentUser.rating !== null ? formatRating(currentUser.rating) : 'Unrated'}
                  </div>
                </div>
              </div>
              <button
                ref={drawerCloseButtonRef}
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setShowMobileDrawer(false)}
                className="btn-ghost"
                style={{ minWidth: '44px', minHeight: '44px', padding: 0 }}
              >
                <X size={17} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            {/* Core Arena Links */}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }} aria-label="Core Arena sections">
              <div className="cr-drawer-section-label">Core Arena</div>
              {coreNavItems.map((item) => {
                const isActive = item.activeTabs.includes(currentTab);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="cr-drawer-nav-item"
                    data-active={isActive}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNavigate(item.id)}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '9px' }}>
                      <span className="cr-nav-tab-icon">{item.icon}</span>
                      {item.label}
                    </span>
                    {item.badge}
                  </button>
                );
              })}
            </nav>

            {/* Role-Gated Management Links */}
            {managementNavItems.length > 0 && (
              <nav
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '12px',
                }}
                aria-label="Management sections"
              >
                <div className="cr-drawer-section-label">Management</div>
                {managementNavItems.map((item) => {
                  const isActive = item.activeTabs.includes(currentTab);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="cr-drawer-nav-item"
                      data-active={isActive}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => handleNavigate(item.id)}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '9px' }}>
                        <span className="cr-nav-tab-icon">{item.icon}</span>
                        {item.label}
                      </span>
                      {item.badge}
                    </button>
                  );
                })}
              </nav>
            )}

            {/* Role Switcher */}
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
              <div className="cr-drawer-section-label" style={{ paddingLeft: '4px', paddingBottom: '8px' }}>
                Active Role
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                {roleOptions.map((item) => {
                  const active = currentUser.role === item.role;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      className="cr-drawer-role-btn"
                      data-active={active}
                      aria-pressed={active}
                      onClick={() => switchRole(item.role)}
                    >
                      {item.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Account Switch */}
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
              <div className="cr-drawer-section-label" style={{ paddingLeft: '4px', paddingBottom: '6px' }}>
                Switch Account
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '180px', overflowY: 'auto' }}>
                {users.map((u) => {
                  const isCurrent = u.id === currentUser.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      className="cr-drawer-account-btn"
                      data-active={isCurrent}
                      aria-pressed={isCurrent}
                      onClick={() => {
                        switchUser(u.id);
                        setShowMobileDrawer(false);
                      }}
                    >
                      <img
                        src={u.avatar}
                        alt=""
                        width={20}
                        height={20}
                        loading="lazy"
                        style={{ width: '20px', height: '20px', borderRadius: '5px', objectFit: 'cover', flexShrink: 0 }}
                      />
                      <span style={{ flex: 1, fontSize: '12.5px', fontWeight: 600 }}>{u.username}</span>
                      {isCurrent && <Check size={14} strokeWidth={1.5} color="var(--accent-amber)" aria-hidden="true" />}
                    </button>
                  );
                })}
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
                style={{ width: '100%', minHeight: '44px' }}
              >
                <LogOut size={14} strokeWidth={1.5} aria-hidden="true" />
                Sign Out
              </button>
            </div>
          </aside>
        </>
      )}
    </>
  );
};
