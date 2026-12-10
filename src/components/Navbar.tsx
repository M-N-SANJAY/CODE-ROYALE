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
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { useTheme } from '../context/ThemeContext';
import { formatRating, getRatingTier } from '../utils/ratingTiers';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab }) => {
  const { currentUser, switchRole, switchUser, users, contests, antiCheatEvents, logout, isAuthenticated } = useCodeRoyale();
  const { theme, toggleTheme } = useTheme();
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const dropdownAreaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showRoleDropdown && !showUserDropdown) return;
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
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showRoleDropdown, showUserDropdown]);

  const hasLiveContest = contests.some((c) => c.status === 'LIVE');
  const myTier = getRatingTier(currentUser.rating);

  const criticalEventsCount = antiCheatEvents.filter(
    (e) => e.severity === 'critical' || e.severity === 'high'
  ).length;

  return (
    <header
      style={{
        backgroundColor: 'var(--bg-glass)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        borderBottom: '1px solid var(--border-subtle)',
        height: '58px',
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
      }}
    >
      {/* Left: Brand Logo & Navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
        <div
          onClick={() => setCurrentTab('problems')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            cursor: 'pointer',
            userSelect: 'none',
          }}
        >
          <div
            className="cr-card-interactive"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '9px',
              background: 'linear-gradient(135deg, #f59e0b, #8b5cf6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 12px rgba(245, 158, 11, 0.35)',
            }}
          >
            <Crown size={18} color="#090a0f" strokeWidth={2.5} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontWeight: 900,
                fontSize: '17px',
                letterSpacing: '-0.5px',
                color: 'var(--text-primary)',
              }}
            >
              CODE ROYALE
            </span>
            <span
              style={{
                fontSize: '10px',
                background: 'var(--accent-amber-bg)',
                color: 'var(--accent-amber)',
                padding: '2px 7px',
                borderRadius: '6px',
                border: '1px solid var(--accent-amber-border)',
                fontWeight: 800,
                letterSpacing: '0.4px',
              }}
            >
              ARENA
            </span>
          </div>
        </div>

        {isAuthenticated && (
          <nav style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <button
              className="cr-nav-tab"
              data-active={currentTab === 'problems' || currentTab === 'problem-workspace'}
              onClick={() => setCurrentTab('problems')}
              style={{
                background:
                  currentTab === 'problems' || currentTab === 'problem-workspace'
                    ? 'var(--bg-tertiary)'
                    : 'transparent',
                color:
                  currentTab === 'problems' || currentTab === 'problem-workspace'
                    ? 'var(--accent-amber)'
                    : 'var(--text-secondary)',
                border:
                  currentTab === 'problems' || currentTab === 'problem-workspace'
                    ? '1px solid var(--border-medium)'
                    : '1px solid transparent',
                padding: '6px 12px',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                fontSize: '13px',
                fontWeight:
                  currentTab === 'problems' || currentTab === 'problem-workspace' ? 700 : 500,
              }}
            >
              <BookOpen size={15} />
              Problems
            </button>

            <button
              className="cr-nav-tab"
              data-active={currentTab === 'warfare'}
              onClick={() => setCurrentTab('warfare')}
              style={{
                background: currentTab === 'warfare' ? 'var(--bg-tertiary)' : 'transparent',
                color: currentTab === 'warfare' ? 'var(--accent-amber)' : 'var(--text-secondary)',
                border:
                  currentTab === 'warfare'
                    ? '1px solid var(--border-medium)'
                    : '1px solid transparent',
                padding: '6px 12px',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                fontSize: '13px',
                fontWeight: currentTab === 'warfare' ? 700 : 500,
              }}
            >
              <Crosshair size={15} />
              Warfare
            </button>

            <button
              className="cr-nav-tab"
              data-active={currentTab === 'lists'}
              onClick={() => setCurrentTab('lists')}
              style={{
                background: currentTab === 'lists' ? 'var(--bg-tertiary)' : 'transparent',
                color: currentTab === 'lists' ? 'var(--accent-amber)' : 'var(--text-secondary)',
                border:
                  currentTab === 'lists'
                    ? '1px solid var(--border-medium)'
                    : '1px solid transparent',
                padding: '6px 12px',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                fontSize: '13px',
                fontWeight: currentTab === 'lists' ? 700 : 500,
              }}
            >
              <Bookmark size={15} />
              Lists
            </button>

            <button
              className="cr-nav-tab"
              data-active={currentTab === 'contests' || currentTab === 'contest-arena'}
              onClick={() => setCurrentTab('contests')}
              style={{
                background:
                  currentTab === 'contests' || currentTab === 'contest-arena'
                    ? 'var(--bg-tertiary)'
                    : 'transparent',
                color:
                  currentTab === 'contests' || currentTab === 'contest-arena'
                    ? 'var(--accent-amber)'
                    : 'var(--text-secondary)',
                border:
                  currentTab === 'contests' || currentTab === 'contest-arena'
                    ? '1px solid var(--border-medium)'
                    : '1px solid transparent',
                padding: '6px 12px',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                fontSize: '13px',
                fontWeight:
                  currentTab === 'contests' || currentTab === 'contest-arena' ? 700 : 500,
              }}
            >
              <Trophy size={15} />
              Contests
              {hasLiveContest && (
                <span
                  style={{
                    fontSize: '9.5px',
                    background: 'var(--verdict-ac-bg)',
                    color: 'var(--verdict-ac)',
                    border: '1px solid var(--verdict-ac-border)',
                    fontWeight: 800,
                    padding: '1px 6px',
                    borderRadius: '999px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <span className="cr-live-dot" />
                  LIVE
                </span>
              )}
            </button>

            <button
              className="cr-nav-tab"
              data-active={currentTab === 'rankings'}
              onClick={() => setCurrentTab('rankings')}
              style={{
                background: currentTab === 'rankings' ? 'var(--bg-tertiary)' : 'transparent',
                color: currentTab === 'rankings' ? 'var(--accent-amber)' : 'var(--text-secondary)',
                border:
                  currentTab === 'rankings'
                    ? '1px solid var(--border-medium)'
                    : '1px solid transparent',
                padding: '6px 12px',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                fontSize: '13px',
                fontWeight: currentTab === 'rankings' ? 700 : 500,
              }}
            >
              <Award size={15} />
              Rankings
            </button>

            <button
              className="cr-nav-tab"
              data-active={currentTab === 'leaderboard'}
              onClick={() => setCurrentTab('leaderboard')}
              style={{
                background: currentTab === 'leaderboard' ? 'var(--bg-tertiary)' : 'transparent',
                color: currentTab === 'leaderboard' ? 'var(--accent-amber)' : 'var(--text-secondary)',
                border:
                  currentTab === 'leaderboard'
                    ? '1px solid var(--border-medium)'
                    : '1px solid transparent',
                padding: '6px 12px',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                fontSize: '13px',
                fontWeight: currentTab === 'leaderboard' ? 700 : 500,
              }}
            >
              <Zap size={15} />
              Standings
            </button>

            {(currentUser.role === 'admin' || currentUser.role === 'owner') && (
              <button
                className="cr-nav-tab"
                data-active={currentTab === 'admin-studio'}
                onClick={() => setCurrentTab('admin-studio')}
                style={{
                  background: currentTab === 'admin-studio' ? 'var(--bg-tertiary)' : 'transparent',
                  color:
                    currentTab === 'admin-studio' ? 'var(--accent-amber)' : 'var(--text-secondary)',
                  border:
                    currentTab === 'admin-studio'
                      ? '1px solid var(--border-medium)'
                      : '1px solid transparent',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  fontSize: '13px',
                  fontWeight: currentTab === 'admin-studio' ? 700 : 500,
                }}
              >
                <Sliders size={15} />
                Admin Studio
              </button>
            )}

            {(currentUser.role === 'admin' || currentUser.role === 'owner') && (
              <button
                className="cr-nav-tab"
                data-active={currentTab === 'sentinel-hub'}
                onClick={() => setCurrentTab('sentinel-hub')}
                style={{
                  background:
                    currentTab === 'sentinel-hub' ? 'var(--accent-purple-bg)' : 'transparent',
                  color:
                    currentTab === 'sentinel-hub' ? 'var(--accent-purple)' : 'var(--text-secondary)',
                  border:
                    currentTab === 'sentinel-hub'
                      ? '1px solid var(--accent-purple-border)'
                      : '1px solid transparent',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  fontSize: '13px',
                  fontWeight: currentTab === 'sentinel-hub' ? 700 : 500,
                }}
              >
                <Shield size={15} color="var(--accent-purple)" />
                Sentinel
                {criticalEventsCount > 0 && (
                  <span
                    style={{
                      background: 'var(--verdict-wa)',
                      color: '#fff',
                      fontSize: '10px',
                      fontWeight: 800,
                      padding: '1px 6px',
                      borderRadius: '999px',
                    }}
                  >
                    {criticalEventsCount}
                  </span>
                )}
              </button>
            )}

            {currentUser.role === 'owner' && (
              <button
                className="cr-nav-tab"
                data-active={currentTab === 'owner-panel'}
                onClick={() => setCurrentTab('owner-panel')}
                style={{
                  background:
                    currentTab === 'owner-panel' ? 'var(--accent-amber-bg)' : 'transparent',
                  color:
                    currentTab === 'owner-panel' ? 'var(--accent-amber)' : 'var(--text-secondary)',
                  border:
                    currentTab === 'owner-panel'
                      ? '1px solid var(--accent-amber-border)'
                      : '1px solid transparent',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  fontSize: '13px',
                  fontWeight: 700,
                }}
              >
                <Crown size={15} color="var(--accent-amber)" />
                Owner Panel
              </button>
            )}
          </nav>
        )}
      </div>

      {/* Right Controls: Theme Toggle, Role Switcher & User Profile */}
      <div ref={dropdownAreaRef} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="btn-secondary"
          style={{ padding: '6px 10px', height: '34px', borderRadius: '8px' }}
        >
          {theme === 'dark' ? <Sun size={15} color="var(--accent-amber)" /> : <Moon size={15} />}
        </button>

        {isAuthenticated ? (
          <>
            {/* Quick Role Switcher */}
            <div style={{ position: 'relative' }}>
              <div
                onClick={() => {
                  setShowRoleDropdown(!showRoleDropdown);
                  setShowUserDropdown(false);
                }}
                style={{
                  background:
                    currentUser.role === 'owner'
                      ? 'var(--accent-amber-bg)'
                      : currentUser.role === 'admin'
                        ? 'var(--accent-purple-bg)'
                        : 'var(--bg-tertiary)',
                  border:
                    currentUser.role === 'owner'
                      ? '1px solid var(--accent-amber-border)'
                      : currentUser.role === 'admin'
                        ? '1px solid var(--accent-purple-border)'
                        : '1px solid var(--border-medium)',
                  padding: '5px 11px',
                  borderRadius: '999px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                }}
              >
                <span style={{ color: 'var(--text-muted)', fontSize: '10.5px', fontWeight: 700 }}>
                  ROLE:
                </span>
                <span
                  style={{
                    fontWeight: 800,
                    color:
                      currentUser.role === 'owner'
                        ? 'var(--accent-amber)'
                        : currentUser.role === 'admin'
                          ? 'var(--accent-purple)'
                          : 'var(--text-primary)',
                  }}
                >
                  {currentUser.role === 'owner'
                    ? 'Owner'
                    : currentUser.role === 'admin'
                      ? 'Admin'
                      : 'Contestant'}
                </span>
                <ChevronDown
                  size={13}
                  color="var(--text-secondary)"
                  style={{
                    transform: showRoleDropdown ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              </div>

              {showRoleDropdown && (
                <div
                  className="cr-dropdown-enter"
                  style={{
                    position: 'absolute',
                    top: '42px',
                    right: 0,
                    width: '250px',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-medium)',
                    borderRadius: '12px',
                    boxShadow: 'var(--shadow-lg)',
                    padding: '8px',
                    zIndex: 1010,
                  }}
                >
                  <div
                    style={{
                      padding: '6px 10px',
                      fontSize: '10.5px',
                      color: 'var(--text-muted)',
                      fontWeight: 700,
                      borderBottom: '1px solid var(--border-subtle)',
                    }}
                  >
                    SWITCH ACTIVE ROLE
                  </div>

                  {(
                    [
                      { role: 'owner', label: 'Platform Owner', desc: 'Full governance & audit access', color: 'var(--accent-amber)' },
                      { role: 'admin', label: 'Admin / Setter', desc: 'Problems, contests & proctoring', color: 'var(--accent-purple)' },
                      { role: 'consumer', label: 'Contestant / User', desc: 'Solve problems & join contests', color: 'var(--text-primary)' },
                    ] as const
                  ).map((item) => (
                    <div
                      key={item.role}
                      className="cr-row-hover"
                      onClick={() => {
                        switchRole(item.role);
                        setShowRoleDropdown(false);
                      }}
                      style={{
                        padding: '9px 10px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background:
                          currentUser.role === item.role ? 'var(--bg-tertiary)' : 'transparent',
                        color: item.color,
                        marginTop: '4px',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '13px' }}>{item.label}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          {item.desc}
                        </div>
                      </div>
                      {currentUser.role === item.role && <Check size={15} />}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* User Profile Capsule */}
            <div style={{ position: 'relative' }}>
              <div
                onClick={() => {
                  setShowUserDropdown(!showUserDropdown);
                  setShowRoleDropdown(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  padding: '3px 10px 3px 5px',
                  borderRadius: '999px',
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-medium)',
                }}
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                  }}
                />
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '12.5px', fontWeight: 700, lineHeight: 1.15, color: 'var(--text-primary)' }}>
                    {currentUser.username}
                  </div>
                  <div style={{ fontSize: '10.5px', color: myTier.color, fontWeight: 700 }}>
                    {currentUser.rating !== null ? `★ ${formatRating(currentUser.rating)}` : 'Unrated'}
                  </div>
                </div>
                <ChevronDown
                  size={13}
                  color="var(--text-muted)"
                  style={{
                    transform: showUserDropdown ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              </div>

              {showUserDropdown && (
                <div
                  className="cr-dropdown-enter"
                  style={{
                    position: 'absolute',
                    top: '42px',
                    right: 0,
                    width: '275px',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-medium)',
                    borderRadius: '12px',
                    boxShadow: 'var(--shadow-lg)',
                    padding: '10px',
                    zIndex: 1010,
                  }}
                >
                  <div style={{ padding: '8px', borderBottom: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontWeight: 800, fontSize: '14px', color: 'var(--text-primary)' }}>
                      {currentUser.name}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {currentUser.email}
                    </div>
                    <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                      <span className="badge-easy">Easy: {currentUser.solvedCount.easy}</span>
                      <span className="badge-medium">Med: {currentUser.solvedCount.medium}</span>
                      <span className="badge-hard">Hard: {currentUser.solvedCount.hard}</span>
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '8px 8px 4px',
                      fontSize: '10.5px',
                      color: 'var(--text-muted)',
                      fontWeight: 700,
                    }}
                  >
                    QUICK ACCOUNT SWITCH
                  </div>

                  <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                    {users.map((u) => (
                      <div
                        key={u.id}
                        className="cr-row-hover"
                        onClick={() => {
                          switchUser(u.id);
                          setShowUserDropdown(false);
                        }}
                        style={{
                          padding: '7px 8px',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '9px',
                          background: u.id === currentUser.id ? 'var(--bg-tertiary)' : 'transparent',
                        }}
                      >
                        <img
                          src={u.avatar}
                          alt={u.username}
                          style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div style={{ flex: 1, fontSize: '12.5px' }}>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                            {u.username}
                          </div>
                          <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>
                            {u.role.toUpperCase()}
                          </div>
                        </div>
                        {u.id === currentUser.id && <Check size={14} color="var(--accent-amber)" />}
                      </div>
                    ))}
                  </div>

                  <div style={{ borderTop: '1px solid var(--border-subtle)', marginTop: '8px', paddingTop: '8px' }}>
                    <div
                      onClick={async () => {
                        setShowUserDropdown(false);
                        await logout();
                        setCurrentTab('login');
                      }}
                      style={{
                        padding: '8px 10px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        color: 'var(--verdict-wa)',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        background: 'var(--verdict-wa-bg)',
                      }}
                    >
                      <LogOut size={14} />
                      Sign Out
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <button onClick={() => setCurrentTab('login')} className="btn-primary">
            Sign In
          </button>
        )}
      </div>
    </header>
  );
};
