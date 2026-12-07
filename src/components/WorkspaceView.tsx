import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FilePlus2,
  LogOut,
  Megaphone,
  Moon,
  ShieldCheck,
  Sun,
  UserCheck,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { useTheme } from '../context/ThemeContext';
import {
  ETHIOPIAN_REGIONS,
  type StakeholderType,
  type WorkspaceTab,
} from '../types/ethioinnovate';
import { SubmitInnovationPanel } from './workspace/SubmitInnovationPanel';
import { PublishChallengePanel } from './workspace/PublishChallengePanel';
import { EvaluationDeskPanel } from './workspace/EvaluationDeskPanel';
import { DevelopmentTrackingPanel } from './workspace/DevelopmentTrackingPanel';
import { AdminConsolePanel } from './workspace/AdminConsolePanel';

interface WorkspaceViewProps {
  activeTab: WorkspaceTab;
  onChangeTab: (tab: WorkspaceTab) => void;
  preselectedChallengeId?: string;
  preselectedInnovationId?: string;
}

export function WorkspaceView({
  activeTab,
  onChangeTab,
  preselectedChallengeId,
  preselectedInnovationId,
}: WorkspaceViewProps) {
  const {
    user,
    authReady,
    isAdmin,
    userProfile,
    authError,
    signInWithGoogle,
    signOutUser,
    saveUserProfile,
    myInnovations,
    evaluations,
    partnerships,
  } = usePlatform();
  const { theme, toggleTheme } = useTheme();

  const [displayName, setDisplayName] = useState('');
  const [stakeholderType, setStakeholderType] = useState<StakeholderType>('innovator');
  const [organization, setOrganization] = useState('');
  const [region, setRegion] = useState<string>('Addis Ababa');
  const [bio, setBio] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [hetriilAffiliated, setHetriilAffiliated] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName);
      setStakeholderType(userProfile.stakeholderType);
      setOrganization(userProfile.organization);
      setRegion(userProfile.region || 'Addis Ababa');
      setBio(userProfile.bio || '');
      setSkillsText((userProfile.skills || []).join(', '));
      setHetriilAffiliated(Boolean(userProfile.hetriilAffiliated));
    } else if (user) {
      setDisplayName(user.displayName || 'Ethiopian Innovator');
    }
  }, [userProfile, user]);

  if (!authReady) {
    return (
      <div className="max-w-[1280px] mx-auto px-6 py-20 text-center text-sm text-[#64748B] dark:text-slate-400">
        Initializing stakeholder session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20">
        <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-8 space-y-5">
          <p className="font-mono text-xs uppercase tracking-widest text-[#174EA6] dark:text-[#00A6C8]">
            Stakeholder Workspace
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#101C35] dark:text-white">
            Sign in to participate on EthioInnovate
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
            Access your stakeholder workspace to submit innovations, save private drafts,
            publish institutional challenges, conduct structured evaluations, or partner on
            implementation milestones.
          </p>
          {authError && (
            <p className="text-xs text-[#C94343] bg-[#C94343]/10 border border-[#C94343]/30 rounded-lg p-3">
              {authError}
            </p>
          )}
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full py-3 px-5 bg-[#174EA6] text-white text-sm font-semibold rounded-lg hover:bg-[#1E5EC5] transition-colors"
          >
            Continue with Google Account
          </button>
        </div>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSaved(false);
    try {
      await saveUserProfile({
        displayName,
        stakeholderType,
        organization,
        region,
        bio,
        skills: skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        hetriilAffiliated,
      });
      setProfileSaved(true);
    } finally {
      setProfileSaving(false);
    }
  };

  const navItems: {
    id: WorkspaceTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: 'Profile & Overview', icon: UserCheck },
    { id: 'submit', label: 'Submit Innovation', icon: FilePlus2 },
    { id: 'publish-challenge', label: 'Publish Challenge', icon: Megaphone },
    { id: 'evaluate', label: 'Evaluation Desk', icon: ClipboardCheck },
    { id: 'development', label: 'Development & Partners', icon: Compass },
    ...(isAdmin
      ? [{ id: 'admin' as WorkspaceTab, label: 'Admin Console', icon: ShieldCheck }]
      : []),
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Workspace Sidebar */}
        <aside className="lg:col-span-3 bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-4 space-y-5">
          <div className="pb-4 border-b border-slate-100 dark:border-[#24385E]">
            <p className="text-xs font-mono text-[#64748B] dark:text-slate-400">
              Signed-in Stakeholder
            </p>
            <p className="font-serif text-lg font-semibold text-[#101C35] dark:text-white truncate mt-0.5">
              {userProfile?.displayName || user.displayName || user.email}
            </p>
            <p className="text-xs text-[#64748B] dark:text-slate-400 truncate">{user.email}</p>
            <div className="mt-2.5 flex items-center gap-2 text-xs font-semibold text-[#16845B] dark:text-[#22C58B]">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="capitalize">
                {isAdmin
                  ? 'National Platform Admin'
                  : userProfile?.verificationStatus === 'verified'
                    ? 'Verified Stakeholder'
                    : (userProfile?.stakeholderType || 'innovator').replace(/_/g, ' ')}
              </span>
            </div>
          </div>

          <nav aria-label="Workspace Navigation" className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#174EA6] text-white'
                      : 'text-[#172033] dark:text-slate-200 hover:bg-[#F5F7FA] dark:hover:bg-[#162442]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-slate-100 dark:border-[#24385E] space-y-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#172033] dark:text-slate-200 border border-slate-200 dark:border-[#24385E] rounded-lg hover:border-[#174EA6] dark:hover:border-[#00A6C8]"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#174EA6]" aria-hidden="true" />
                  Switch to Dark Mode
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#E3AD36]" aria-hidden="true" />
                  Switch to Light Mode
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#C94343] border border-slate-200 dark:border-[#24385E] rounded-lg hover:bg-[#C94343]/10"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Workspace Main Content */}
        <div className="lg:col-span-9 space-y-6">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="border-b border-slate-200 dark:border-[#24385E] pb-4">
                <p className="font-mono text-xs uppercase tracking-widest text-[#174EA6] dark:text-[#00A6C8] mb-1">
                  Stakeholder Registration & Profile
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#101C35] dark:text-white">
                  Manage Your National Innovation Profile
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-5">
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    My Submissions & Drafts
                  </p>
                  <p className="font-mono text-2xl font-semibold text-[#174EA6] dark:text-[#00A6C8] tabular-nums mt-1">
                    {myInnovations.length}
                  </p>
                </div>
                <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-5">
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    Evaluations Linked
                  </p>
                  <p className="font-mono text-2xl font-semibold text-[#9A6B00] dark:text-[#E3AD36] tabular-nums mt-1">
                    {evaluations.length}
                  </p>
                </div>
                <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-5">
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    Partnership Records
                  </p>
                  <p className="font-mono text-2xl font-semibold text-[#16845B] dark:text-[#22C58B] tabular-nums mt-1">
                    {partnerships.length}
                  </p>
                </div>
              </div>

              {profileSaved && (
                <div className="p-4 rounded-lg bg-[#16845B]/10 border border-[#16845B]/30 text-sm text-[#16845B] dark:text-[#22C58B] font-medium">
                  Stakeholder profile saved to Firestore.
                </div>
              )}

              <form
                onSubmit={(e) => void handleSaveProfile(e)}
                className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1.5">
                      Full Name / Team Lead *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1.5">
                      Primary Stakeholder Role *
                    </label>
                    <select
                      value={stakeholderType}
                      onChange={(e) =>
                        setStakeholderType(e.target.value as StakeholderType)
                      }
                      className="w-full px-3 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]"
                    >
                      <option value="innovator">
                        Innovator (Student, Researcher, Inventor, Startup)
                      </option>
                      <option value="challenge_owner">
                        Challenge Owner (Ministry, Industry, NGO, University)
                      </option>
                      <option value="evaluator">
                        Evaluator & Subject Matter Expert
                      </option>
                      <option value="partner">
                        Development & Implementation Partner
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1.5">
                      Institution, University, TVET, or Organization
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="e.g., Addis Ababa University / Independent"
                      className="w-full px-3.5 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1.5">
                      Region *
                    </label>
                    <select
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]"
                    >
                      {ETHIOPIAN_REGIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1.5">
                      Technical Skills & Research Domains (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={skillsText}
                      onChange={(e) => setSkillsText(e.target.value)}
                      placeholder="Solar Electronics, Agritech, Biomedical Devices, Full-Stack Software"
                      className="w-full px-3.5 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1.5">
                      Profile Summary & Innovation Focus
                    </label>
                    <textarea
                      rows={3}
                      maxLength={1000}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-xs text-[#64748B] dark:text-slate-300 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={hetriilAffiliated}
                    onChange={(e) => setHetriilAffiliated(e.target.checked)}
                    className="accent-[#174EA6]"
                  />
                  Affiliated with a Higher Education, Research, TVET, or Industry-Linkage
                  (HETRIIL) institution
                </label>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-[#24385E]">
                  <span className="text-xs text-[#64748B] dark:text-slate-400">
                    Verification status:{' '}
                    <strong className="text-[#172033] dark:text-white">
                      {userProfile?.verificationStatus || 'pending'}
                    </strong>
                  </span>
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="px-5 py-2 text-xs font-semibold text-white bg-[#174EA6] rounded-lg hover:bg-[#1E5EC5] disabled:opacity-50"
                  >
                    {profileSaving ? 'Saving Profile...' : 'Save Stakeholder Profile'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'submit' && (
            <SubmitInnovationPanel preselectedChallengeId={preselectedChallengeId} />
          )}

          {activeTab === 'publish-challenge' && <PublishChallengePanel />}

          {activeTab === 'evaluate' && (
            <EvaluationDeskPanel preselectedInnovationId={preselectedInnovationId} />
          )}

          {activeTab === 'development' && (
            <DevelopmentTrackingPanel
              preselectedInnovationId={preselectedInnovationId}
            />
          )}

          {activeTab === 'admin' && <AdminConsolePanel />}
        </div>
      </div>
    </div>
  );
}
