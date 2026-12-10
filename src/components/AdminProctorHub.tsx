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
    <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '28px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'var(--accent-purple-bg)', border: '1px solid var(--accent-purple-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={20} color="var(--accent-purple)" />
          </div>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)' }}>
              CODE ROYALE Sentinel Proctor Hub
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px' }}>
              Real-time anti-cheat telemetry, code similarity review, and contestant moderation.
            </p>
          </div>
        </div>

        <select
          value={selectedContestId}
          onChange={(e) => setSelectedContestId(e.target.value)}
          style={{ height: '38px', fontWeight: 600, minWidth: '220px' }}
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
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px', marginBottom: '24px' }}>
        <div className="royale-card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Telemetry Events</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>{antiCheatEvents.length}</div>
        </div>

        <div className="royale-card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Flagged Participants</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--verdict-tle)', marginTop: '4px' }}>{suspiciousParticipants.length}</div>
        </div>

        <div className="royale-card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Similarity Alerts</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--verdict-wa)', marginTop: '4px' }}>{plagiarismReports.length}</div>
        </div>

        <div className="royale-card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Disqualified</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--verdict-wa)', marginTop: '4px' }}>
            {standings.filter((s) => s.isDisqualified).length}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '6px', borderBottom: '1px solid var(--border-subtle)', marginBottom: '20px' }}>
        <button
          onClick={() => setActiveTab('live-telemetry')}
          style={{
            background: activeTab === 'live-telemetry' ? 'var(--bg-secondary)' : 'transparent',
            color: activeTab === 'live-telemetry' ? 'var(--accent-purple)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: activeTab === 'live-telemetry' ? '2px solid var(--accent-purple)' : '2px solid transparent',
            padding: '10px 18px',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '13.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
          }}
        >
          <Radio size={15} /> Event Stream ({antiCheatEvents.length})
        </button>

        <button
          onClick={() => setActiveTab('risk-matrix')}
          style={{
            background: activeTab === 'risk-matrix' ? 'var(--bg-secondary)' : 'transparent',
            color: activeTab === 'risk-matrix' ? 'var(--accent-purple)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: activeTab === 'risk-matrix' ? '2px solid var(--accent-purple)' : '2px solid transparent',
            padding: '10px 18px',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '13.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
          }}
        >
          <AlertTriangle size={15} /> Risk Matrix ({suspiciousParticipants.length})
        </button>

        <button
          onClick={() => setActiveTab('plagiarism-detector')}
          style={{
            background: activeTab === 'plagiarism-detector' ? 'var(--bg-secondary)' : 'transparent',
            color: activeTab === 'plagiarism-detector' ? 'var(--accent-purple)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: activeTab === 'plagiarism-detector' ? '2px solid var(--accent-purple)' : '2px solid transparent',
            padding: '10px 18px',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '13.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
          }}
        >
          <GitCompare size={15} /> Similarity Reports ({plagiarismReports.length})
        </button>
      </div>

      {activeTab === 'live-telemetry' && (
        <div className="royale-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
            <h3 style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--text-primary)' }}>Intercepted Events</h3>
            <div style={{ display: 'flex', gap: '6px' }}>
              {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((sev) => (
                <button
                  key={sev}
                  onClick={() => setSeverityFilter(sev)}
                  className="btn-secondary"
                  style={{
                    fontSize: '11.5px',
                    padding: '4px 10px',
                    color: severityFilter === sev ? 'var(--accent-purple)' : 'var(--text-secondary)',
                    borderColor: severityFilter === sev ? 'var(--accent-purple-border)' : 'var(--border-subtle)',
                  }}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {filteredEvents.length === 0 ? (
              <div style={{ padding: '28px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                No telemetry events logged for this filter.
              </div>
            ) : (
              filteredEvents.map((evt) => (
                <div
                  key={evt.id}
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {getSeverityBadge(evt.severity)}
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                        @{evt.username} <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>— {evt.type.replace(/_/g, ' ')}</span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{evt.details}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {new Date(evt.timestamp).toLocaleTimeString()}
                    </span>
                    <button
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
        <div className="royale-card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '14px' }}>
            Contestant Risk Matrix
          </h3>
          {suspiciousParticipants.length === 0 ? (
            <div style={{ padding: '28px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
              No contestants flagged with elevated risk in this contest.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {suspiciousParticipants.map((sp) => (
                <div
                  key={sp.userId}
                  style={{
                    background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    padding: '14px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '14px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img src={sp.avatar} alt={sp.username} style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover' }} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '13.5px', color: sp.isDisqualified ? 'var(--verdict-wa)' : 'var(--text-primary)' }}>
                        @{sp.username} ({sp.country})
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Violations: {sp.violationsCount} • Score: {sp.totalScore} pts
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontWeight: 800, color: sp.cheatRiskScore >= 80 ? 'var(--verdict-wa)' : 'var(--verdict-tle)' }}>
                      {sp.cheatRiskScore}% RISK
                    </span>
                    {sp.isDisqualified ? (
                      <button onClick={() => pardonParticipant(selectedContestId, sp.userId)} className="btn-success" style={{ fontSize: '12px', padding: '5px 10px' }}>
                        Pardon
                      </button>
                    ) : (
                      <button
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
            <div className="royale-card" style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No code similarity reports found.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '18px' }}>
              <div className="royale-card" style={{ padding: '14px' }}>
                <h4 style={{ fontSize: '13.5px', fontWeight: 700, marginBottom: '10px', color: 'var(--text-primary)' }}>
                  Flagged Pairs
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {plagiarismReports.map((rep) => (
                    <div
                      key={rep.id}
                      onClick={() => setSelectedPlagiarism(rep)}
                      style={{
                        background: selectedPlagiarism?.id === rep.id ? 'var(--bg-tertiary)' : 'transparent',
                        border: selectedPlagiarism?.id === rep.id ? '1px solid var(--accent-purple)' : '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        padding: '10px',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: '3px' }}>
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
                <div className="royale-card" style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <h3 style={{ fontSize: '16.5px', fontWeight: 800, color: 'var(--text-primary)' }}>
                        @{selectedPlagiarism.user1.username} vs @{selectedPlagiarism.user2.username}
                      </h3>
                      <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                        {selectedPlagiarism.problemTitle} • Shared Tokens: {selectedPlagiarism.sharedTokenCount}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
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
                        onClick={() => updatePlagiarismStatus(selectedPlagiarism.id, 'CLEARED')}
                        className="btn-secondary"
                        style={{ fontSize: '12px' }}
                      >
                        Mark Cleared
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-amber)', marginBottom: '6px' }}>
                        @{selectedPlagiarism.user1.username}
                      </div>
                      <pre style={{ background: 'var(--bg-code)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-primary)', overflowX: 'auto' }}>
                        {selectedPlagiarism.user1.code}
                      </pre>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-purple)', marginBottom: '6px' }}>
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
