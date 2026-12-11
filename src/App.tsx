import React, { useState } from 'react';
import { Crown } from 'lucide-react';
import { CodeRoyaleProvider, useCodeRoyale } from './context/CodeRoyaleContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { ProblemList } from './components/ProblemList';
import { ProblemListsPage } from './components/ProblemListsPage';
import { ProblemWorkspace } from './components/ProblemWorkspace';
import { WarfareCampaign } from './components/WarfareCampaign';
import { ContestList } from './components/ContestList';
import { ContestArena } from './components/ContestArena';
import { ContestLeaderboard } from './components/ContestLeaderboard';
import { GlobalRankings } from './components/GlobalRankings';
import { AdminStudio } from './components/AdminStudio';
import { AdminProctorHub } from './components/AdminProctorHub';
import { OwnerSuperPanel } from './components/OwnerSuperPanel';
import { LoginPage } from './components/LoginPage';
import { Problem, Contest } from './types';

const MainApp: React.FC = () => {
  const { isAuthenticated, isLoading, problems, contests, refreshProblems } = useCodeRoyale();
  const [currentTab, setCurrentTab] = useState<string>('warfare');
  const [workspaceReturnTab, setWorkspaceReturnTab] = useState<string>('problems');
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);
  const [activeCampaignSectorId, setActiveCampaignSectorId] = useState<string | null>(null);
  const [selectedContestId, setSelectedContestId] = useState<string | null>(null);
  const [activeLeaderboardContestId, setActiveLeaderboardContestId] = useState<string>('');
  const [adminStudioAction, setAdminStudioAction] = useState<'create-contest' | 'create-problem' | null>(null);

  const selectedProblem = problems.find((p) => p.id === selectedProblemId) || null;
  const selectedContest = contests.find((c) => c.id === selectedContestId) || null;

  const handleSelectProblem = (problem: Problem, returnTab: string = 'problems', sectorId: string | null = null) => {
    setSelectedProblemId(problem.id);
    setWorkspaceReturnTab(returnTab);
    setActiveCampaignSectorId(sectorId);
    setCurrentTab('problem-workspace');
  };

  const handleSelectCampaignProblemById = (problemId: string) => {
    setSelectedProblemId(problemId);
    if (!problems.some((p) => p.id === problemId)) {
      refreshProblems().catch(() => {});
    }
  };

  const handleSelectContest = (contest: Contest) => {
    setSelectedContestId(contest.id);
    setCurrentTab('contest-arena');
  };

  const handleOpenLeaderboard = (contestId: string) => {
    setActiveLeaderboardContestId(contestId);
    setCurrentTab('leaderboard');
  };

  if (isLoading) {
    return (
      <div
        className="tactical-grid-bg"
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '18px',
          backgroundColor: 'var(--bg-app)',
          color: 'var(--text-secondary)',
        }}
      >
        <div
          className="animate-pulse-slow"
          style={{
            width: '68px',
            height: '68px',
            borderRadius: '18px',
            background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(139, 92, 246, 0.2))',
            border: '1px solid var(--accent-amber-border)',
            boxShadow: 'var(--glow-amber)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Crown size={30} color="var(--accent-amber)" strokeWidth={2.4} />
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 900, fontSize: '15px', letterSpacing: '0.16em', color: 'var(--text-primary)' }}>
            CODE ROYALE COMMAND
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11.5px', color: 'var(--accent-amber)', marginTop: '4px' }}>
            INITIALIZING ARENA TELEMETRY...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)' }}>
      <Navbar currentTab={currentTab} setCurrentTab={setCurrentTab} />

      <main>
        {(!isAuthenticated || currentTab === 'login') && (
          <LoginPage onSuccess={() => setCurrentTab('warfare')} />
        )}

        {isAuthenticated && currentTab === 'problems' && (
          <div key="tab-problems" className="cr-page-enter">
            <ProblemList onSelectProblem={(prob) => handleSelectProblem(prob, 'problems')} />
          </div>
        )}

        {isAuthenticated && currentTab === 'lists' && (
          <div key="tab-lists" className="cr-page-enter">
            <ProblemListsPage onSelectProblem={(prob) => handleSelectProblem(prob, 'lists')} />
          </div>
        )}

        {isAuthenticated && currentTab === 'warfare' && (
          <div key="tab-warfare" className="cr-page-enter">
            <WarfareCampaign
              initialSectorId={activeCampaignSectorId}
              onActiveSectorChange={(id) => setActiveCampaignSectorId(id)}
              onSelectProblem={(prob, sectorId) => handleSelectProblem(prob, 'warfare', sectorId || null)}
            />
          </div>
        )}

        {isAuthenticated && currentTab === 'problem-workspace' && selectedProblem && (
          <ProblemWorkspace
            problem={selectedProblem}
            campaignSectorId={workspaceReturnTab === 'warfare' ? activeCampaignSectorId : null}
            onSelectCampaignProblem={handleSelectCampaignProblemById}
            onBack={() => setCurrentTab(workspaceReturnTab || 'problems')}
          />
        )}

        {isAuthenticated && currentTab === 'contests' && (
          <div key="tab-contests" className="cr-page-enter">
            <ContestList
              onSelectContest={handleSelectContest}
              onOpenCreateContest={() => {
                setAdminStudioAction('create-contest');
                setCurrentTab('admin-studio');
              }}
              onOpenLeaderboard={handleOpenLeaderboard}
            />
          </div>
        )}

        {isAuthenticated && currentTab === 'contest-arena' && selectedContest && (
          <ContestArena
            contest={selectedContest}
            onExit={() => setCurrentTab('contests')}
            onOpenLeaderboard={() => handleOpenLeaderboard(selectedContest.id)}
          />
        )}

        {isAuthenticated && currentTab === 'rankings' && (
          <div key="tab-rankings" className="cr-page-enter">
            <GlobalRankings />
          </div>
        )}

        {isAuthenticated && currentTab === 'leaderboard' && (
          <div key="tab-leaderboard" className="cr-page-enter">
            <ContestLeaderboard
              contestId={activeLeaderboardContestId || contests[0]?.id}
              onBack={() => setCurrentTab('contests')}
            />
          </div>
        )}

        {isAuthenticated && currentTab === 'admin-studio' && (
          <div key="tab-admin-studio" className="cr-page-enter">
            <AdminStudio
              initialAction={adminStudioAction}
              onActionHandled={() => setAdminStudioAction(null)}
            />
          </div>
        )}

        {isAuthenticated && currentTab === 'sentinel-hub' && (
          <div key="tab-sentinel" className="cr-page-enter">
            <AdminProctorHub />
          </div>
        )}

        {isAuthenticated && currentTab === 'owner-panel' && (
          <div key="tab-owner" className="cr-page-enter">
            <OwnerSuperPanel />
          </div>
        )}
      </main>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <CodeRoyaleProvider>
        <MainApp />
      </CodeRoyaleProvider>
    </ThemeProvider>
  );
};

export default App;
