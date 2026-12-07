/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ThemeProvider } from './context/ThemeContext';
import { PlatformProvider } from './context/PlatformContext';
import { TopNav } from './components/TopNav';
import { HomePortal } from './components/HomePortal';
import { DirectoryView } from './components/DirectoryView';
import { ChallengesView } from './components/ChallengesView';
import { ProgramsView } from './components/ProgramsView';
import { ImpactInsightsView } from './components/ImpactInsightsView';
import { ResourcesView } from './components/ResourcesView';
import { WorkspaceView } from './components/WorkspaceView';
import { Footer } from './components/Footer';
import type {
  Challenge,
  Innovation,
  PublicTab,
  WorkspaceTab,
} from './types/ethioinnovate';

function EthioInnovateShell() {
  const [activeView, setActiveView] = useState<PublicTab | 'workspace'>('home');
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('overview');
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [selectedInnovation, setSelectedInnovation] = useState<Innovation | null>(null);
  const [preselectedChallengeId, setPreselectedChallengeId] = useState<
    string | undefined
  >(undefined);
  const [preselectedInnovationId, setPreselectedInnovationId] = useState<
    string | undefined
  >(undefined);

  const navigateTo = (view: PublicTab | 'workspace') => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartSubmission = (challengeId?: string) => {
    setPreselectedChallengeId(challengeId);
    setWorkspaceTab('submit');
    navigateTo('workspace');
  };

  const handleWorkspaceAction = (
    tab: 'evaluate' | 'development' | 'submit',
    innovationId?: string
  ) => {
    setPreselectedInnovationId(innovationId);
    setWorkspaceTab(tab);
    navigateTo('workspace');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100">
      <TopNav activeView={activeView} onNavigate={navigateTo} />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomePortal
            onNavigate={navigateTo}
            onSelectChallenge={(ch) => {
              setSelectedChallenge(ch);
              navigateTo('challenges');
            }}
            onSelectInnovation={(inn) => {
              setSelectedInnovation(inn);
              navigateTo('directory');
            }}
            onStartSubmission={handleStartSubmission}
          />
        )}

        {activeView === 'directory' && (
          <DirectoryView
            selectedInnovation={selectedInnovation}
            onSelectInnovation={setSelectedInnovation}
            onActionInWorkspace={handleWorkspaceAction}
          />
        )}

        {activeView === 'challenges' && (
          <ChallengesView
            selectedChallenge={selectedChallenge}
            onSelectChallenge={setSelectedChallenge}
            onSubmitForChallenge={handleStartSubmission}
          />
        )}

        {activeView === 'programs' && (
          <ProgramsView
            onSelectChallenge={(ch) => {
              setSelectedChallenge(ch);
              navigateTo('challenges');
            }}
            onStartSubmission={() => handleStartSubmission()}
          />
        )}

        {activeView === 'impact' && <ImpactInsightsView />}

        {activeView === 'resources' && <ResourcesView />}

        {activeView === 'workspace' && (
          <WorkspaceView
            activeTab={workspaceTab}
            onChangeTab={setWorkspaceTab}
            preselectedChallengeId={preselectedChallengeId}
            preselectedInnovationId={preselectedInnovationId}
          />
        )}
      </main>

      <Footer onNavigate={navigateTo} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <PlatformProvider>
          <EthioInnovateShell />
        </PlatformProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
