import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { clampString, sanitizeId } from '../../lib/validation';
import { usePlatform } from '../../context/PlatformContext';
import { seedNationalEcosystemToFirestore } from '../../data/seedData';
import type { InnovationStatus } from '../../types/ethioinnovate';

const INPUT_CLASS =
  'px-3.5 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]';

export function AdminConsolePanel() {
  const {
    isAdmin,
    allUsers,
    pendingChallenges,
    challenges,
    innovations,
    hasLiveDatabaseRecords,
  } = usePlatform();

  const [seeding, setSeeding] = useState(false);
  const [adminMessage, setAdminMessage] = useState<string | null>(null);

  const [progTitle, setProgTitle] = useState('');
  const [progType, setProgType] = useState('National Innovation Competition');
  const [progOrg, setProgOrg] = useState('EthioInnovate National Secretariat');
  const [progTimeline, setProgTimeline] = useState('2027 Q1 — 2027 Q4');
  const [progDesc, setProgDesc] = useState('');

  if (!isAdmin) {
    return (
      <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-8">
        <h2 className="font-serif text-xl font-semibold text-[#101C35] dark:text-white mb-2">
          Administrator Access Required
        </h2>
        <p className="text-sm text-[#64748B] dark:text-slate-300">
          Platform governance controls are restricted to authorized EthioInnovate national
          administrators.
        </p>
      </div>
    );
  }

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setAdminMessage(null);
    try {
      await seedNationalEcosystemToFirestore();
      setAdminMessage(
        'National baseline dataset (challenges, innovations, programs, milestones, and resources) published to Firestore.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleVerifyUser = async (
    uid: string,
    verificationStatus: 'verified' | 'pending'
  ) => {
    try {
      await updateDoc(doc(db, 'users', uid), {
        verificationStatus,
        updatedAt: serverTimestamp(),
      });
      setAdminMessage(`Account verification updated to ${verificationStatus}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  };

  const handleApproveChallenge = async (
    challengeId: string,
    approvalStatus: 'approved' | 'archived'
  ) => {
    try {
      await updateDoc(doc(db, 'challenges', challengeId), {
        approvalStatus,
        updatedAt: serverTimestamp(),
      });
      setAdminMessage(`Challenge ${challengeId} marked as ${approvalStatus}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `challenges/${challengeId}`);
    }
  };

  const handleAdvanceInnovationStatus = async (
    innovationId: string,
    nextStatus: InnovationStatus
  ) => {
    const phaseMap: Record<InnovationStatus, number> = {
      draft: 1,
      submitted: 1,
      under_evaluation: 2,
      selected: 3,
      in_development: 5,
      implemented: 8,
    };
    try {
      await updateDoc(doc(db, 'innovations', innovationId), {
        status: nextStatus,
        developmentPhase: phaseMap[nextStatus],
        updatedAt: serverTimestamp(),
      });
      setAdminMessage(`Innovation lifecycle updated to ${nextStatus.replace(/_/g, ' ')}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `innovations/${innovationId}`);
    }
  };

  const handleCreateProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (progTitle.trim().length < 4 || progDesc.trim().length < 10) return;
    const id = sanitizeId(`prog_${Date.now()}`);
    try {
      await setDoc(doc(db, 'programs', id), {
        id,
        title: clampString(progTitle, 160),
        programType: clampString(progType, 80),
        organizer: clampString(progOrg, 160),
        description: clampString(progDesc, 2000),
        eligibility: 'Open to Ethiopian innovators, researchers, TVETs, and startups.',
        timeline: clampString(progTimeline, 200),
        stages: '1. Launch → 2. Submission → 3. Evaluation → 4. Development & Pilot',
        status: 'active',
        createdAt: serverTimestamp(),
      });
      setAdminMessage('New national program published to Firestore.');
      setProgTitle('');
      setProgDesc('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `programs/${id}`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-[#24385E] pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#174EA6] dark:text-[#00A6C8] mb-1">
            Platform Administration Console
          </p>
          <h2 className="font-serif text-2xl font-semibold text-[#101C35] dark:text-white">
            National Ecosystem Governance
          </h2>
        </div>

        <button
          type="button"
          disabled={seeding}
          onClick={() => void handleSeedDatabase()}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#174EA6] rounded-lg hover:bg-[#1E5EC5] disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          {seeding
            ? 'Publishing Dataset...'
            : hasLiveDatabaseRecords
              ? 'Refresh Sample Dataset in Firestore'
              : 'Publish Sample Dataset to Firestore'}
        </button>
      </div>

      {adminMessage && (
        <div className="p-4 rounded-lg bg-[#16845B]/10 border border-[#16845B]/30 text-sm text-[#16845B] dark:text-[#22C58B] font-medium">
          {adminMessage}
        </div>
      )}

      {/* Pending Challenge Approvals */}
      <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6">
        <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white mb-4">
          Challenge Approval Queue ({pendingChallenges.length} pending)
        </h3>
        {pendingChallenges.length === 0 ? (
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            All submitted challenges have been reviewed ({challenges.length} live approved).
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-[#24385E]">
            {pendingChallenges.map((ch) => (
              <div
                key={ch.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {ch.organizationName} · {ch.category}
                  </p>
                  <p className="text-sm font-semibold text-[#172033] dark:text-white">
                    {ch.title}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleApproveChallenge(ch.id, 'approved')}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-[#16845B] rounded-lg"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleApproveChallenge(ch.id, 'archived')}
                    className="px-3 py-1.5 text-xs font-semibold text-[#C94343] border border-[#C94343]/30 rounded-lg"
                  >
                    Archive
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Innovation Lifecycle Selection */}
      <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6">
        <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white mb-4">
          Innovation Selection & Lifecycle Control ({innovations.length})
        </h3>
        <div className="divide-y divide-slate-100 dark:divide-[#24385E]">
          {innovations.map((inn) => (
            <div
              key={inn.id}
              className="py-3.5 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  {inn.authorName} · {inn.institution} ·{' '}
                  <span className="text-[#9A6B00] dark:text-[#E3AD36] font-semibold">
                    Phase {inn.developmentPhase}/9
                  </span>
                </p>
                <p className="text-sm font-semibold text-[#172033] dark:text-white">
                  {inn.title}
                </p>
              </div>
              <select
                aria-label={`Change status for ${inn.title}`}
                value={inn.status}
                onChange={(e) =>
                  void handleAdvanceInnovationStatus(
                    inn.id,
                    e.target.value as InnovationStatus
                  )
                }
                className="px-3 py-1.5 text-xs font-medium bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-300 dark:border-[#24385E] rounded-lg"
              >
                <option value="submitted">Submitted</option>
                <option value="under_evaluation">Under Evaluation</option>
                <option value="selected">Selected</option>
                <option value="in_development">In Development</option>
                <option value="implemented">Implemented</option>
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* Stakeholder Account Verification */}
      <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6">
        <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white mb-4">
          Registered Stakeholders & Organization Verification ({allUsers.length})
        </h3>
        {allUsers.length === 0 ? (
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            No stakeholder profile records have been created yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-[#24385E]">
            {allUsers.map((u) => (
              <div
                key={u.uid}
                className="py-3 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-semibold text-[#172033] dark:text-white">
                    {u.displayName}{' '}
                    <span className="text-xs font-normal text-[#64748B] dark:text-slate-400">
                      ({u.stakeholderType.replace(/_/g, ' ')})
                    </span>
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {u.organization || 'Independent'} · {u.region} · {u.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void handleVerifyUser(
                      u.uid,
                      u.verificationStatus === 'verified' ? 'pending' : 'verified'
                    )
                  }
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                    u.verificationStatus === 'verified'
                      ? 'bg-[#16845B]/10 border-[#16845B]/30 text-[#16845B] dark:text-[#22C58B]'
                      : 'bg-white dark:bg-[#0B1324] border-slate-300 dark:border-[#24385E] text-[#172033] dark:text-slate-200 hover:border-[#174EA6]'
                  }`}
                >
                  {u.verificationStatus === 'verified' ? 'Verified' : 'Verify Institution'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Launch Competition / Innovation Program */}
      <form
        onSubmit={(e) => void handleCreateProgram(e)}
        className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6 space-y-4"
      >
        <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white">
          Launch New Innovation Program or Competition
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            required
            value={progTitle}
            onChange={(e) => setProgTitle(e.target.value)}
            placeholder="Program Title"
            className={INPUT_CLASS}
          />
          <input
            type="text"
            required
            value={progType}
            onChange={(e) => setProgType(e.target.value)}
            placeholder="Program Type"
            className={INPUT_CLASS}
          />
          <input
            type="text"
            required
            value={progOrg}
            onChange={(e) => setProgOrg(e.target.value)}
            placeholder="Organizer"
            className={INPUT_CLASS}
          />
          <input
            type="text"
            required
            value={progTimeline}
            onChange={(e) => setProgTimeline(e.target.value)}
            placeholder="Timeline"
            className={INPUT_CLASS}
          />
          <textarea
            required
            rows={2}
            value={progDesc}
            onChange={(e) => setProgDesc(e.target.value)}
            placeholder="Program objectives and scope..."
            className={`md:col-span-2 ${INPUT_CLASS}`}
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-white bg-[#174EA6] rounded-lg hover:bg-[#1E5EC5]"
          >
            Publish Program
          </button>
        </div>
      </form>
    </div>
  );
}
