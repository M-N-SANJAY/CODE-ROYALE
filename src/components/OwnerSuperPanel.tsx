import React, { useState } from 'react';
import {
  Crown,
  ShieldCheck,
  UserMinus,
  UserCheck,
  Ban,
  FileText,
  Search,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { formatRating, getRatingTier } from '../utils/ratingTiers';

export const OwnerSuperPanel: React.FC = () => {
  const {
    currentUser,
    users,
    promoteToAdmin,
    demoteAdmin,
    banUser,
    unbanUser,
    auditLogs,
    problems,
  } = useCodeRoyale();

  const [activeTab, setActiveTab] = useState<'admin-mgmt' | 'audit-logs'>('admin-mgmt');
  const [searchTerm, setSearchTerm] = useState('');

  if (currentUser.role !== 'owner') {
    return (
      <div style={{ maxWidth: '640px', margin: '60px auto', textAlign: 'center', padding: '40px', background: 'var(--bg-secondary)', borderRadius: '16px', border: '1px solid var(--border-subtle)' }}>
        <Crown size={44} color="var(--verdict-wa)" style={{ margin: '0 auto 14px' }} />
        <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)' }}>Owner Access Required</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '6px', fontSize: '14px' }}>
          This governance panel is reserved for the Platform Owner role.
        </p>
      </div>
    );
  }

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '28px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'var(--accent-amber-bg)', border: '1px solid var(--accent-amber-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Crown size={20} color="var(--accent-amber)" />
          </div>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)' }}>
              CODE ROYALE Owner Governance
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px' }}>
              Manage Admin permissions, supervise user accounts, and inspect system audit logs.
            </p>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px', marginBottom: '24px' }}>
        <div className="royale-card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Platform Admins</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-purple)', marginTop: '4px' }}>
            {users.filter((u) => u.role === 'admin').length}
          </div>
        </div>

        <div className="royale-card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Contestants</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>
            {users.filter((u) => u.role === 'consumer').length}
          </div>
        </div>

        <div className="royale-card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Hosted Problems</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-amber)', marginTop: '4px' }}>
            {problems.length}
          </div>
        </div>

        <div className="royale-card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Audit Logs</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--verdict-ac)', marginTop: '4px' }}>
            {auditLogs.length}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '6px', borderBottom: '1px solid var(--border-subtle)', marginBottom: '20px' }}>
        <button
          onClick={() => setActiveTab('admin-mgmt')}
          style={{
            background: activeTab === 'admin-mgmt' ? 'var(--bg-secondary)' : 'transparent',
            color: activeTab === 'admin-mgmt' ? 'var(--accent-amber)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: activeTab === 'admin-mgmt' ? '2px solid var(--accent-amber)' : '2px solid transparent',
            padding: '10px 18px',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '13.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
          }}
        >
          <ShieldCheck size={15} /> Admin &amp; User Management
        </button>

        <button
          onClick={() => setActiveTab('audit-logs')}
          style={{
            background: activeTab === 'audit-logs' ? 'var(--bg-secondary)' : 'transparent',
            color: activeTab === 'audit-logs' ? 'var(--accent-amber)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: activeTab === 'audit-logs' ? '2px solid var(--accent-amber)' : '2px solid transparent',
            padding: '10px 18px',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '13.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
          }}
        >
          <FileText size={15} /> Audit Trail ({auditLogs.length})
        </button>
      </div>

      {activeTab === 'admin-mgmt' && (
        <div className="royale-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Assign Roles &amp; Supervise Accounts
            </h3>
            <div style={{ position: 'relative', width: '280px' }}>
              <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '11px', top: '10px' }} />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '100%', paddingLeft: '34px', height: '36px' }}
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)', fontSize: '11.5px', fontWeight: 700, textTransform: 'uppercase' }}>
                  <th style={{ padding: '11px 14px' }}>User</th>
                  <th style={{ padding: '11px 14px' }}>Role</th>
                  <th style={{ padding: '11px 14px' }}>Rating</th>
                  <th style={{ padding: '11px 14px' }}>Status</th>
                  <th style={{ padding: '11px 14px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const isSelf = u.id === currentUser.id;
                  return (
                    <tr key={u.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img src={u.avatar} alt={u.username} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                              {u.name} {isSelf && <span style={{ color: 'var(--accent-amber)', fontSize: '11px' }}>(You)</span>}
                            </div>
                            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                              @{u.username} • {u.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        <span
                          style={{
                            padding: '2px 9px',
                            borderRadius: '999px',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            background: u.role === 'owner' ? 'var(--accent-amber-bg)' : u.role === 'admin' ? 'var(--accent-purple-bg)' : 'var(--bg-tertiary)',
                            color: u.role === 'owner' ? 'var(--accent-amber)' : u.role === 'admin' ? 'var(--accent-purple)' : 'var(--text-secondary)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          {u.role.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: '13px', color: getRatingTier(u.rating).color, fontWeight: 700 }}>
                        {u.rating !== null ? `★ ${formatRating(u.rating)}` : 'Unrated'}
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: '12.5px', fontWeight: 600, color: u.isBanned ? 'var(--verdict-wa)' : 'var(--verdict-ac)' }}>
                        {u.isBanned ? 'Banned' : 'Active'}
                      </td>
                      <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                        {!isSelf && (
                          <div style={{ display: 'inline-flex', gap: '8px' }}>
                            {u.role === 'consumer' && (
                              <button onClick={() => promoteToAdmin(u.id)} className="btn-secondary" style={{ fontSize: '12px', padding: '4px 10px', color: 'var(--accent-purple)' }}>
                                <UserCheck size={13} /> Promote Admin
                              </button>
                            )}
                            {u.role === 'admin' && (
                              <button onClick={() => demoteAdmin(u.id)} className="btn-secondary" style={{ fontSize: '12px', padding: '4px 10px' }}>
                                <UserMinus size={13} /> Demote
                              </button>
                            )}
                            {u.isBanned ? (
                              <button onClick={() => unbanUser(u.id)} className="btn-success" style={{ fontSize: '12px', padding: '4px 10px' }}>
                                Unban
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  const reason = prompt(`Ban reason for @${u.username}:`, 'Integrity violation');
                                  if (reason) banUser(u.id, reason);
                                }}
                                className="btn-danger"
                                style={{ fontSize: '12px', padding: '4px 10px' }}
                              >
                                <Ban size={13} /> Ban
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'audit-logs' && (
        <div className="royale-card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '14px' }}>
            System Audit Trail
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {auditLogs.map((log) => (
              <div
                key={log.id}
                style={{
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '14px',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                    <span
                      style={{
                        background: log.actorRole === 'owner' ? 'var(--accent-amber-bg)' : 'var(--accent-purple-bg)',
                        color: log.actorRole === 'owner' ? 'var(--accent-amber)' : 'var(--accent-purple)',
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '1px 6px',
                        borderRadius: '4px',
                      }}
                    >
                      {log.action}
                    </span>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      by @{log.actorUsername} ({log.actorRole})
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{log.details}</div>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  {new Date(log.timestamp).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
