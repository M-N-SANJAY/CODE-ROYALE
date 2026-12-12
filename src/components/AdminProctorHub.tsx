import React, { useEffect, useState } from 'react';
import {
  Shield,
  AlertTriangle,
  UserX,
  GitCompare,
  Radio,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { AntiCheatEvent, PlagiarismReport } from '../types';
import { EmptyState } from './ui/EmptyState';

export const AdminProctorHub: React.FC = () => {
  const {
    antiCheatEvents,
    plagiarismReports,
    disqualifyParticipant,
    pardonParticipant,
    updatePlagiarismStatus,
    contests,
    getContestStandings,
    fetchStandings,
  } = useCodeRoyale();

  const [activeTab, setActiveTab] = useState<'live-telemetry' | 'plagiarism-detector' | 'risk-matrix'>('live-telemetry');
  const [selectedContestId, setSelectedContestId] = useState<string>(contests[0]?.id || '');
  const [selectedPlagiarism, setSelectedPlagiarism] = useState<PlagiarismReport | null>(plagiarismReports[0] || null);
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');

  useEffect(() => {
    if (!selectedContestId && contests.length > 0) {
      setSelectedContestId(contests[0].id);
    }
  }, [contests, selectedContestId]);

  useEffect(() => {
    if (selectedContestId) {
      fetchStandings(selectedContestId).catch(() => {});
    }
  }, [selectedContestId, fetchStandings]);

  const standings = getContestStandings(selectedContestId);
  const suspiciousParticipants = standings.filter((s) => s.cheatRiskScore >= 30 || s.isDisqualified);

  const filteredEvents = antiCheatEvents.filter((e) => {
    if (severityFilter === 'ALL') return true;
    return e.severity.toUpperCase() === severityFilter;
  });

  const getSeverityBadge = (sev: AntiCheatEvent['severity']) => {
    switch (sev) {
      case 'critical':
        return <span style={{ background: 'var(--verdict-wa-bg)', color: 'var(--verdict-wa)', border: '1px solid var(--verdict-wa-border)', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 800 }}>CRITICAL</span>;
      case 'high':
        return <span style={{ background: 'var(--verdict-re-bg)', color: 'var(--verdict-re)', border: '1px solid var(--verdict-re-border)', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 700 }}>HIGH</span>;
      case 'medium':
        return <span style={{ background: 'var(--verdict-tle-bg)', color: 'var(--verdict-tle)', border: '1px solid var(--verdict-tle-border)', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>MEDIUM</span>;
      case 'low':
      default:
        return <span style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)', padding: '2px 8px', borderRadius: '4px', fontSize: '11px' }}>LOW</span>;
    }
  };

  return (
    <div className="cr-container">
      <div className="cr-page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '9px', background: 'var(--accent-amber-bg)', border: '1px solid var(--accent-amber-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Shield size={19} color="var(--accent-amber)" />
          </div>
          <div>
            <h1 className="cr-page-title">CODE ROYALE Sentinel Proctor Hub</h1>
            <p className="cr-page-subtitle">
              Real-time anti-cheat telemetry, code similarity review, and contestant moderation.
            </p>
          </div>
        </div>

        <select
          aria-label="Select contest to monitor"
          value={selectedContestId}
          onChange={(e) => setSelectedContestId(e.target.value)}
          style={{ height: '36px', fontWeight: 600, maxWidth: '100%', minWidth: '200px' }}
        >
          {contests.length === 0 ? (
            <option value="">No contests yet</option>
          ) : (
            contests.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))
          )}
        </select>
      </div>

      {/* KPIs */}
      <div className="cr-grid-4 cr-stagger" style={{ marginBottom: '20px' }}>
        <div className="cr-surface" style={{ padding: '16px 18px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Telemetry Events</div>
          <div className="cr-tabular" style={{ fontSize: '24px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', marginTop: '4px' }}>{antiCheatEvents.length}</div>
        </div>

        <div className="cr-surface" style={{ padding: '16px 18px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Flagged Participants</div>
          <div className="cr-tabular" style={{ fontSize: '24px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--verdict-tle)', marginTop: '4px' }}>{suspiciousParticipants.length}</div>
        </div>

        <div className="cr-surface" style={{ padding: '16px 18px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Similarity Alerts</div>
          <div className="cr-tabular" style={{ fontSize: '24px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--verdict-wa)', marginTop: '4px' }}>{plagiarismReports.length}</div>
        </div>

        <div className="cr-surface" style={{ padding: '16px 18px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Disqualified</div>
          <div className="cr-tabular" style={{ fontSize: '24px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--verdict-wa)', marginTop: '4px' }}>
            {standings.filter((s) => s.isDisqualified).length}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', borderBottom: '1px solid var(--border-subtle)', marginBottom: '18px', overflowX: 'auto' }}>
        <button
          type="button"
          onClick={() => setActiveTab('live-telemetry')}
          style={{
            background: activeTab === 'live-telemetry' ? 'var(--bg-secondary)' : 'transparent',
            color: activeTab === 'live-telemetry' ? 'var(--accent-amber)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: activeTab === 'live-telemetry' ? '2px solid var(--accent-amber)' : '2px solid transparent',
            padding: '10px 16px',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '13.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
            whiteSpace: 'nowrap',
          }}
        >
          <Radio size={14} /> Event Stream ({antiCheatEvents.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('risk-matrix')}
          style={{
            background: activeTab === 'risk-matrix' ? 'var(--bg-secondary)' : 'transparent',
            color: activeTab === 'risk-matrix' ? 'var(--accent-amber)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: activeTab === 'risk-matrix' ? '2px solid var(--accent-amber)' : '2px solid transparent',
            padding: '10px 16px',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '13.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
            whiteSpace: 'nowrap',
          }}
        >
          <AlertTriangle size={14} /> Risk Matrix ({suspiciousParticipants.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('plagiarism-detector')}
          style={{
            background: activeTab === 'plagiarism-detector' ? 'var(--bg-secondary)' : 'transparent',
            color: activeTab === 'plagiarism-detector' ? 'var(--accent-amber)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: activeTab === 'plagiarism-detector' ? '2px solid var(--accent-amber)' : '2px solid transparent',
            padding: '10px 16px',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '13.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
            whiteSpace: 'nowrap',
          }}
        >
          <GitCompare size={14} /> Similarity Reports ({plagiarismReports.length})
        </button>
      </div>

      {activeTab === 'live-telemetry' && (
        <div className="cr-surface" style={{ padding: '18px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Intercepted Events</h3>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((sev) => (
                <button
                  type="button"
                  key={sev}
                  onClick={() => setSeverityFilter(sev)}
                  className="btn-secondary"
                  style={{
                    fontSize: '11.5px',
                    padding: '4px 10px',
                    background: severityFilter === sev ? 'var(--accent-amber-bg)' : undefined,
                    color: severityFilter === sev ? 'var(--accent-amber)' : 'var(--text-secondary)',
                    borderColor: severityFilter === sev ? 'var(--accent-amber-border)' : 'var(--border-subtle)',
                  }}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {filteredEvents.length === 0 ? (
              <EmptyState
                icon={<Radio size={18} />}
                title="No telemetry events logged"
                description="Proctoring violations such as tab switches, fullscreen exits, or large pastes will appear here in real time."
              />
            ) : (
              filteredEvents.map((evt) => (
                <div
                  key={evt.id}
                  style={{
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '14px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                    {getSeverityBadge(evt.severity)}
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                        @{evt.username} <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>— {evt.type.replace(/_/g, ' ')}</span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{evt.details}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span className="cr-tabular" style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {new Date(evt.timestamp).toLocaleTimeString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const reason = prompt('Disqualification reason:', `Proctoring: Flagged for ${evt.details}`);
                        if (reason) disqualifyParticipant(evt.contestId, evt.userId, reason);
                      }}
                      className="btn-danger"
                      style={{ fontSize: '11.5px', padding: '4px 10px' }}
                    >
                      Disqualify
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'risk-matrix' && (
        <div className="cr-surface" style={{ padding: '18px 20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 14px' }}>
            Contestant Risk Matrix
          </h3>
          {suspiciousParticipants.length === 0 ? (
            <EmptyState
              icon={<Shield size={18} />}
              title="All clear — no elevated risk"
              description="No contestants have been flagged with elevated proctoring risk in this contest."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {suspiciousParticipants.map((sp) => (
                <div
                  key={sp.userId}
                  style={{
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img src={sp.avatar} alt={sp.username} style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover' }} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '13.5px', color: sp.isDisqualified ? 'var(--verdict-wa)' : 'var(--text-primary)' }}>
                        @{sp.username} ({sp.country})
                      </div>
                      <div className="cr-tabular" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Violations: {sp.violationsCount} · Score: {sp.totalScore} pts
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span className="cr-tabular" style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', color: sp.cheatRiskScore >= 80 ? 'var(--verdict-wa)' : 'var(--verdict-tle)' }}>
                      {sp.cheatRiskScore}% RISK
                    </span>
                    {sp.isDisqualified ? (
                      <button type="button" onClick={() => pardonParticipant(selectedContestId, sp.userId)} className="btn-success" style={{ fontSize: '12px', padding: '5px 10px' }}>
                        Pardon
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          const reason = prompt(
                            'Disqualification reason:',
                            `Proctoring: Flagged by CODE ROYALE Sentinel (${sp.cheatRiskScore}% risk)`
                          );
                          if (reason) disqualifyParticipant(selectedContestId, sp.userId, reason);
                        }}
                        className="btn-danger"
                        style={{ fontSize: '12px', padding: '5px 10px' }}
                      >
                        <UserX size={13} /> Disqualify
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'plagiarism-detector' && (
        <div>
          {plagiarismReports.length === 0 ? (
            <EmptyState
              icon={<GitCompare size={18} />}
              title="No code similarity reports"
              description="Automated token similarity matches between contestant submissions will be listed here for side-by-side review."
            />
          ) : (
            <div className="cr-split-sidebar">
              <div className="cr-surface" style={{ padding: '14px' }}>
                <h4 style={{ fontSize: '13.5px', fontWeight: 700, margin: '0 0 10px', color: 'var(--text-primary)' }}>
                  Flagged Pairs
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {plagiarismReports.map((rep) => (
                    <div
                      key={rep.id}
                      onClick={() => setSelectedPlagiarism(rep)}
                      style={{
                        background: selectedPlagiarism?.id === rep.id ? 'var(--accent-amber-bg)' : 'var(--bg-primary)',
                        border: selectedPlagiarism?.id === rep.id ? '1px solid var(--accent-amber-border)' : '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        padding: '10px',
                        cursor: 'pointer',
                      }}
                    >
                      <div className="cr-tabular" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: '3px' }}>
                        <span style={{ fontWeight: 700, color: 'var(--verdict-wa)' }}>{rep.similarityPercentage}% MATCH</span>
                        <span style={{ color: 'var(--text-muted)' }}>{rep.status}</span>
                      </div>
                      <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        @{rep.user1.username} &amp; @{rep.user2.username}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{rep.problemTitle}</div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedPlagiarism && (
                <div className="cr-surface" style={{ padding: '18px 20px', minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                        @{selectedPlagiarism.user1.username} vs @{selectedPlagiarism.user2.username}
                      </h3>
                      <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        {selectedPlagiarism.problemTitle} · Shared Tokens: {selectedPlagiarism.sharedTokenCount}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={async () => {
                          await disqualifyParticipant(selectedPlagiarism.contestId, selectedPlagiarism.user1.userId, 'Code Collusion');
                          await disqualifyParticipant(selectedPlagiarism.contestId, selectedPlagiarism.user2.userId, 'Code Collusion');
                          await updatePlagiarismStatus(selectedPlagiarism.id, 'CONFIRMED_COLLUSION');
                        }}
                        className="btn-danger"
                        style={{ fontSize: '12px' }}
                      >
                        Confirm &amp; DQ Both
                      </button>
                      <button
                        type="button"
                        onClick={() => updatePlagiarismStatus(selectedPlagiarism.id, 'CLEARED')}
                        className="btn-secondary"
                        style={{ fontSize: '12px' }}
                      >
                        Mark Cleared
                      </button>
                    </div>
                  </div>

                  <div className="cr-grid-2">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-amber)', marginBottom: '6px' }}>
                        @{selectedPlagiarism.user1.username}
                      </div>
                      <pre style={{ background: 'var(--bg-code)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-primary)', overflowX: 'auto' }}>
                        {selectedPlagiarism.user1.code}
                      </pre>
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-cyan)', marginBottom: '6px' }}>
                        @{selectedPlagiarism.user2.username}
                      </div>
                      <pre style={{ background: 'var(--bg-code)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-primary)', overflowX: 'auto' }}>
                        {selectedPlagiarism.user2.code}
                      </pre>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
