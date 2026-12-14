import React, { Suspense, lazy, useEffect, useState } from 'react';
import { CodeRoyaleProvider, useCodeRoyale } from './context/CodeRoyaleContext';
import { ThemeProvider } from './context/ThemeContext';
import { Compass } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { EmptyState } from './components/ui/EmptyState';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { AppShellSkeleton } from './components/ui/Skeleton';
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

const TerrainPrototypeCompare = import.meta.env.DEV
  ? lazy(() => import('./components/warfare/TerrainPrototypeCompare'))
  : null;

const TAB_TITLES: Record<string, string> = {
  warfare: 'Warfare Campaign',
  problems: 'Problems',
  'problem-workspace': 'Problem Workspace',
  contests: 'Contests',
  'contest-arena': 'Contest Arena',
  rankings: 'Global Rankings',
  leaderboard: 'Contest Standings',
  lists: 'Problem Lists',
  'sentinel-hub': 'Sentinel Proctor Hub',
  'admin-studio': 'Admin Studio',
  'owner-panel': 'Owner Governance',
  login: 'Sign In',
};

const MainApp: React.FC = () => {
  const { currentUser, isAuthenticated, isLoading, problems, contests, refreshProblems } = useCodeRoyale();
  const [currentTab, setCurrentTab] = useState<string>('warfare');
  const [workspaceReturnTab, setWorkspaceReturnTab] = useState<string>('problems');
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);
  const [activeCampaignSectorId, setActiveCampaignSectorId] = useState<string | null>(null);
  const [selectedContestId, setSelectedContestId] = useState<string | null>(null);
  const [activeLeaderboardContestId, setActiveLeaderboardContestId] = useState<string>('');
  const [adminStudioAction, setAdminStudioAction] = useState<'create-contest' | 'create-problem' | null>(null);

  const isPrivileged = currentUser.role === 'admin' || currentUser.role === 'owner';
  const selectedProblem = problems.find((p) => p.id === selectedProblemId) || null;
  const selectedContest = contests.find((c) => c.id === selectedContestId) || null;

  let effectiveTab = currentTab;
  if (isAuthenticated) {
    if ((effectiveTab === 'admin-studio' || effectiveTab === 'sentinel-hub') && !isPrivileged) {
      effectiveTab = 'warfare';
    } else if (effectiveTab === 'owner-panel' && currentUser.role !== 'owner') {
      effectiveTab = 'warfare';
    } else if (effectiveTab === 'problem-workspace' && !selectedProblem) {
      effectiveTab = workspaceReturnTab || 'problems';
    } else if (effectiveTab === 'contest-arena' && !selectedContest) {
      effectiveTab = 'contests';
    }
  }

  const activeViewLabel = !isAuthenticated ? 'Sign In' : TAB_TITLES[effectiveTab] || 'Arena';

  useEffect(() => {
    document.title = `${activeViewLabel} — CODE ROYALE`;
    window.scrollTo(0, 0);
  }, [activeViewLabel, effectiveTab]);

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

  const isKnownTab =
    effectiveTab === 'login' ||
    effectiveTab === 'warfare' ||
    effectiveTab === 'problems' ||
    effectiveTab === 'lists' ||
    effectiveTab === 'problem-workspace' ||
    effectiveTab === 'contests' ||
    effectiveTab === 'contest-arena' ||
    effectiveTab === 'rankings' ||
    effectiveTab === 'leaderboard' ||
    effectiveTab === 'admin-studio' ||
    effectiveTab === 'sentinel-hub' ||
    effectiveTab === 'owner-panel';

  if (isLoading) {
    return <AppShellSkeleton />;
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)', overflowX: 'clip' }}>
      <a href="#main-content" className="cr-skip-link">
        Skip to main content
      </a>
      <div className="cr-sr-only" aria-live="polite" aria-atomic="true">
        {activeViewLabel}
      </div>
      <Navbar currentTab={effectiveTab} setCurrentTab={setCurrentTab} />

      <main id="main-content" tabIndex={-1}>
        {(!isAuthenticated || effectiveTab === 'login') && (
          <LoginPage onSuccess={() => setCurrentTab('warfare')} />
        )}

        {isAuthenticated && effectiveTab === 'problems' && (
          <div key="tab-problems" className="cr-page-enter">
            <ProblemList onSelectProblem={(prob) => handleSelectProblem(prob, 'problems')} />
          </div>
        )}

        {isAuthenticated && effectiveTab === 'lists' && (
          <div key="tab-lists" className="cr-page-enter">
            <ProblemListsPage onSelectProblem={(prob) => handleSelectProblem(prob, 'lists')} />
          </div>
        )}

        {isAuthenticated && effectiveTab === 'warfare' && (
          <div key="tab-warfare" className="cr-page-enter">
            <WarfareCampaign
              initialSectorId={activeCampaignSectorId}
              onActiveSectorChange={(id) => setActiveCampaignSectorId(id)}
              onSelectProblem={(prob, sectorId) => handleSelectProblem(prob, 'warfare', sectorId || null)}
            />
          </div>
        )}

        {isAuthenticated && effectiveTab === 'problem-workspace' && selectedProblem && (
          <ProblemWorkspace
            problem={selectedProblem}
            campaignSectorId={workspaceReturnTab === 'warfare' ? activeCampaignSectorId : null}
            onSelectCampaignProblem={handleSelectCampaignProblemById}
            onBack={() => setCurrentTab(workspaceReturnTab || 'problems')}
          />
        )}

        {isAuthenticated && effectiveTab === 'contests' && (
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

        {isAuthenticated && effectiveTab === 'contest-arena' && selectedContest && (
          <ContestArena
            contest={selectedContest}
            onExit={() => setCurrentTab('contests')}
            onOpenLeaderboard={() => handleOpenLeaderboard(selectedContest.id)}
          />
        )}

        {isAuthenticated && effectiveTab === 'rankings' && (
          <div key="tab-rankings" className="cr-page-enter">
            <GlobalRankings />
          </div>
        )}

        {isAuthenticated && effectiveTab === 'leaderboard' && (
          <div key="tab-leaderboard" className="cr-page-enter">
            <ContestLeaderboard
              contestId={activeLeaderboardContestId || contests[0]?.id}
              onBack={() => setCurrentTab('contests')}
            />
          </div>
        )}

        {isAuthenticated && effectiveTab === 'admin-studio' && isPrivileged && (
          <div key="tab-admin-studio" className="cr-page-enter">
            <AdminStudio
              initialAction={adminStudioAction}
              onActionHandled={() => setAdminStudioAction(null)}
            />
          </div>
        )}

        {isAuthenticated && effectiveTab === 'sentinel-hub' && isPrivileged && (
          <div key="tab-sentinel" className="cr-page-enter">
            <AdminProctorHub />
          </div>
        )}

        {isAuthenticated && effectiveTab === 'owner-panel' && currentUser.role === 'owner' && (
          <div key="tab-owner" className="cr-page-enter">
            <OwnerSuperPanel />
          </div>
        )}

        {isAuthenticated && !isKnownTab && (
          <div key="tab-not-found" className="cr-container cr-page-enter">
            <EmptyState
              icon={<Compass size={20} strokeWidth={1.5} aria-hidden="true" />}
              title="View Not Found"
              description="The requested workspace view is unavailable or no longer exists."
              action={
                <button type="button" onClick={() => setCurrentTab('warfare')} className="btn-primary">
                  Return to Warfare Campaign
                </button>
              }
            />
          </div>
        )}
      </main>
    </div>
  );
};

export const App: React.FC = () => {
  const isDevTerrainPreview =
    import.meta.env.DEV &&
    TerrainPrototypeCompare !== null &&
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('terrainPreview') === '1';

  if (isDevTerrainPreview && TerrainPrototypeCompare) {
    return (
      <Suspense fallback={<div style={{ width: '100vw', height: '100vh', background: '#0b0e12' }} />}>
        <TerrainPrototypeCompare />
      </Suspense>
    );
  }

  return (
    <ThemeProvider>
      <ErrorBoundary>
        <CodeRoyaleProvider>
          <MainApp />
        </CodeRoyaleProvider>
      </ErrorBoundary>
    </ThemeProvider>
  );
};

export default App;
