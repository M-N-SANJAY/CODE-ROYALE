import React, { useState } from 'react';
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
  const [currentTab, setCurrentTab] = useState<string>('problems');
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
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--bg-app)',
          color: 'var(--text-secondary)',
          fontWeight: 600,
          fontSize: '14px',
        }}
      >
        Initializing CODE ROYALE...
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)' }}>
      <Navbar currentTab={currentTab} setCurrentTab={setCurrentTab} />

      <main>
        {(!isAuthenticated || currentTab === 'login') && (
          <LoginPage onSuccess={() => setCurrentTab('problems')} />
        )}

        {isAuthenticated && currentTab === 'problems' && (
          <ProblemList onSelectProblem={(prob) => handleSelectProblem(prob, 'problems')} />
        )}

        {isAuthenticated && currentTab === 'lists' && (
          <ProblemListsPage onSelectProblem={(prob) => handleSelectProblem(prob, 'lists')} />
        )}

        {isAuthenticated && currentTab === 'warfare' && (
          <WarfareCampaign onSelectProblem={(prob, sectorId) => handleSelectProblem(prob, 'warfare', sectorId || null)} />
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
          <ContestList
            onSelectContest={handleSelectContest}
            onOpenCreateContest={() => {
              setAdminStudioAction('create-contest');
              setCurrentTab('admin-studio');
            }}
            onOpenLeaderboard={handleOpenLeaderboard}
          />
        )}

        {isAuthenticated && currentTab === 'contest-arena' && selectedContest && (
          <ContestArena
            contest={selectedContest}
            onExit={() => setCurrentTab('contests')}
            onOpenLeaderboard={() => handleOpenLeaderboard(selectedContest.id)}
          />
        )}

        {isAuthenticated && currentTab === 'rankings' && (
          <GlobalRankings />
        )}

        {isAuthenticated && currentTab === 'leaderboard' && (
          <ContestLeaderboard
            contestId={activeLeaderboardContestId || contests[0]?.id}
            onBack={() => setCurrentTab('contests')}
          />
        )}

        {isAuthenticated && currentTab === 'admin-studio' && (
          <AdminStudio
            initialAction={adminStudioAction}
            onActionHandled={() => setAdminStudioAction(null)}
          />
        )}

        {isAuthenticated && currentTab === 'sentinel-hub' && (
          <AdminProctorHub />
        )}

        {isAuthenticated && currentTab === 'owner-panel' && (
          <OwnerSuperPanel />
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
