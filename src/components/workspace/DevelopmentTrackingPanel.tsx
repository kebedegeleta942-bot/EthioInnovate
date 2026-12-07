import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { clampInt, clampString, sanitizeId } from '../../lib/validation';
import { usePlatform } from '../../context/PlatformContext';
import { DEVELOPMENT_PHASES } from '../../types/ethioinnovate';

interface DevelopmentTrackingPanelProps {
  preselectedInnovationId?: string;
}

const INPUT_CLASS =
  'w-full px-3 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]';

const LABEL_CLASS =
  'block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1.5';

export function DevelopmentTrackingPanel({
  preselectedInnovationId,
}: DevelopmentTrackingPanelProps) {
  const {
    user,
    userProfile,
    isAdmin,
    innovations,
    myInnovations,
    milestones,
    partnerships,
    hasLiveDatabaseRecords,
  } = usePlatform();

  const [partnerInnId, setPartnerInnId] = useState(
    preselectedInnovationId || innovations[0]?.id || ''
  );
  const [supportType, setSupportType] = useState('Laboratory Testing & Validation');
  const [partnerOrg, setPartnerOrg] = useState(userProfile?.organization || '');
  const [partnerMessage, setPartnerMessage] = useState('');

  const ownedOrAdminInnovations = isAdmin ? innovations : myInnovations;
  const [msInnId, setMsInnId] = useState(ownedOrAdminInnovations[0]?.id || '');
  const [stageIndex, setStageIndex] = useState(5);
  const [progressSummary, setProgressSummary] = useState('');
  const [testingOutcome, setTestingOutcome] = useState('');
  const [beneficiariesReported, setBeneficiariesReported] = useState(0);
  const [implementationStatus, setImplementationStatus] = useState<
    'planned' | 'in_progress' | 'validated' | 'deployed'
  >('in_progress');
  const [isPublic, setIsPublic] = useState(true);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedInnovationId) {
      setPartnerInnId(preselectedInnovationId);
    } else if (!partnerInnId && innovations.length > 0) {
      setPartnerInnId(innovations[0].id);
    }
  }, [preselectedInnovationId, innovations, partnerInnId]);

  useEffect(() => {
    if (!msInnId && ownedOrAdminInnovations.length > 0) {
      setMsInnId(ownedOrAdminInnovations[0].id);
    }
  }, [ownedOrAdminInnovations, msInnId]);

  useEffect(() => {
    if (userProfile?.organization) {
      setPartnerOrg((prev) => prev || userProfile.organization);
    }
  }, [userProfile]);

  const handleSubmitPartnership = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);
    setError(null);

    const target = innovations.find((i) => i.id === partnerInnId);
    if (!target) return;

    if (!hasLiveDatabaseRecords && target.id.startsWith('inn_')) {
      setError(
        'This sample innovation is not yet stored in Firestore. Sign in as Platform Admin to seed sample records first, or partner with a newly submitted innovation.'
      );
      return;
    }

    if (partnerMessage.trim().length < 10) {
      setError('Partnership proposal message must be at least 10 characters.');
      return;
    }

    setSaving(true);
    const id = sanitizeId(`part_${target.id.slice(0, 8)}_${Date.now()}`);
    try {
      await setDoc(doc(db, 'partnerships', id), {
        id,
        innovationId: target.id,
        innovationTitle: clampString(target.title, 160),
        innovationAuthorId: target.authorId,
        partnerId: user.uid,
        partnerName: clampString(
          userProfile?.displayName || user.displayName || 'Implementation Partner',
          160
        ),
        partnerOrganization: clampString(
          partnerOrg || 'Development Partner Institution',
          160
        ),
        supportType: clampString(supportType, 120),
        message: clampString(partnerMessage, 1500),
        status: 'proposed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setFeedback('Partnership & technical support proposal sent to innovator.');
      setPartnerMessage('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `partnerships/${id}`);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePartnershipStatus = async (
    pId: string,
    status: 'active' | 'declined'
  ) => {
    try {
      await updateDoc(doc(db, 'partnerships', pId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `partnerships/${pId}`);
    }
  };

  const handleCreateMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);
    setError(null);

    const target = ownedOrAdminInnovations.find((i) => i.id === msInnId);
    if (!target) return;

    if (!hasLiveDatabaseRecords && target.id.startsWith('inn_')) {
      setError(
        'This sample innovation must be seeded to Firestore by an Admin before logging live milestones.'
      );
      return;
    }

    if (progressSummary.trim().length < 5) {
      setError('Progress summary must be at least 5 characters.');
      return;
    }

    const phaseObj =
      DEVELOPMENT_PHASES.find((p) => p.index === stageIndex) || DEVELOPMENT_PHASES[0];

    setSaving(true);
    const id = sanitizeId(`ms_${target.id.slice(0, 8)}_${Date.now()}`);
    try {
      await setDoc(doc(db, 'milestones', id), {
        id,
        innovationId: target.id,
        authorId: target.authorId,
        partnerId: target.authorId === user.uid ? '' : user.uid,
        partnerName: clampString(
          userProfile?.organization || userProfile?.displayName || 'Implementation Lead',
          160
        ),
        stageIndex: clampInt(stageIndex, 1, 9),
        stageLabel: phaseObj.label,
        progressSummary: clampString(progressSummary, 2000),
        testingOutcome: clampString(testingOutcome, 1200),
        evidenceUrl: '',
        beneficiariesReported: clampInt(beneficiariesReported, 0, 10000000),
        implementationStatus,
        isPublic,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setFeedback('Development & implementation milestone recorded.');
      setProgressSummary('');
      setTestingOutcome('');
      setBeneficiariesReported(0);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `milestones/${id}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-[#24385E] pb-4">
        <p className="font-mono text-xs uppercase tracking-widest text-[#174EA6] dark:text-[#00A6C8] mb-1">
          Modules 06 & 07 · Development & Implementation Tracking
        </p>
        <h2 className="font-serif text-2xl font-semibold text-[#101C35] dark:text-white">
          Partner Matching & Milestone Execution
        </h2>
        <p className="text-sm text-[#64748B] dark:text-slate-300 mt-1">
          Coordinate technical mentorship, laboratory testing, prototype milestones, and
          measurable community deployment outcomes.
        </p>
      </div>

      {feedback && (
        <div className="p-4 rounded-lg bg-[#16845B]/10 border border-[#16845B]/30 text-sm text-[#16845B] dark:text-[#22C58B] font-medium">
          {feedback}
        </div>
      )}
      {error && (
        <div className="p-4 rounded-lg bg-[#C94343]/10 border border-[#C94343]/30 text-sm text-[#C94343] font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={(e) => void handleSubmitPartnership(e)}
          className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6 space-y-4"
        >
          <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white">
            Express Implementation Partnership Interest
          </h3>
          <div>
            <label className={LABEL_CLASS}>Select Innovation</label>
            <select
              value={partnerInnId}
              onChange={(e) => setPartnerInnId(e.target.value)}
              className={INPUT_CLASS}
            >
              {innovations.map((inn) => (
                <option key={inn.id} value={inn.id}>
                  {inn.title} ({inn.stage})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Partner Organization *</label>
            <input
              type="text"
              required
              maxLength={160}
              value={partnerOrg}
              onChange={(e) => setPartnerOrg(e.target.value)}
              placeholder="University Lab, TVET Center, Ministry, NGO, or Industry"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Type of Support Offered</label>
            <select
              value={supportType}
              onChange={(e) => setSupportType(e.target.value)}
              className={INPUT_CLASS}
            >
              <option>Laboratory Testing & Validation</option>
              <option>Technical Mentorship</option>
              <option>Prototype Fabrication & Workshop Access</option>
              <option>Field Pilot Environment</option>
              <option>Implementation & Procurement Partnership</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Collaboration Proposal *</label>
            <textarea
              required
              rows={3}
              maxLength={1500}
              value={partnerMessage}
              onChange={(e) => setPartnerMessage(e.target.value)}
              placeholder="Describe testing facilities, technical expertise, or pilot sites you can provide..."
              className={INPUT_CLASS}
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full px-4 py-2 text-xs font-semibold text-white bg-[#174EA6] rounded-lg hover:bg-[#1E5EC5] disabled:opacity-50"
          >
            Submit Partnership Offer
          </button>
        </form>

        <form
          onSubmit={(e) => void handleCreateMilestone(e)}
          className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6 space-y-4"
        >
          <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white">
            Log Development & Implementation Milestone
          </h3>
          {ownedOrAdminInnovations.length === 0 ? (
            <p className="text-sm text-[#64748B] dark:text-slate-400">
              Submit an innovation first to record its 9-stage development and field testing
              milestones.
            </p>
          ) : (
            <>
              <div>
                <label className={LABEL_CLASS}>Target Innovation</label>
                <select
                  value={msInnId}
                  onChange={(e) => setMsInnId(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {ownedOrAdminInnovations.map((inn) => (
                    <option key={inn.id} value={inn.id}>
                      {inn.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Pathway Stage (1–9)</label>
                  <select
                    value={stageIndex}
                    onChange={(e) => setStageIndex(Number(e.target.value))}
                    className={INPUT_CLASS}
                  >
                    {DEVELOPMENT_PHASES.map((p) => (
                      <option key={p.index} value={p.index}>
                        0{p.index}. {p.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Implementation Status</label>
                  <select
                    value={implementationStatus}
                    onChange={(e) =>
                      setImplementationStatus(
                        e.target.value as 'planned' | 'in_progress' | 'validated' | 'deployed'
                      )
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="planned">Planned</option>
                    <option value="in_progress">In Progress</option>
                    <option value="validated">Validated</option>
                    <option value="deployed">Deployed</option>
                  </select>
                </div>
              </div>
              <div>
                <label className={LABEL_CLASS}>Progress Update *</label>
                <textarea
                  required
                  rows={2}
                  maxLength={2000}
                  value={progressSummary}
                  onChange={(e) => setProgressSummary(e.target.value)}
                  placeholder="Describe fabrication, field validation, or deployment work completed..."
                  className={INPUT_CLASS}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Testing Outcome</label>
                  <input
                    type="text"
                    maxLength={1200}
                    value={testingOutcome}
                    onChange={(e) => setTestingOutcome(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Beneficiaries Reached</label>
                  <input
                    type="number"
                    min={0}
                    value={beneficiariesReported}
                    onChange={(e) => setBeneficiariesReported(Number(e.target.value))}
                    className={`${INPUT_CLASS} font-mono tabular-nums`}
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-[#64748B] dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="accent-[#16845B]"
                />
                Publish milestone to the National Impact Ledger
              </label>
              <button
                type="submit"
                disabled={saving}
                className="w-full px-4 py-2 text-xs font-semibold text-white bg-[#16845B] rounded-lg hover:bg-[#199668] disabled:opacity-50"
              >
                Record Milestone
              </button>
            </>
          )}
        </form>
      </div>

      {/* Active Partnerships */}
      <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6">
        <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white mb-4">
          Active & Proposed Implementation Partnerships ({partnerships.length})
        </h3>
        {partnerships.length === 0 ? (
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            No partnership requests recorded for your account yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-[#24385E]">
            {partnerships.map((p) => {
              const canRespond =
                p.status === 'proposed' &&
                (p.innovationAuthorId === user?.uid || isAdmin);
              return (
                <div
                  key={p.id}
                  className="py-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-[#64748B] dark:text-slate-400">
                      {p.partnerOrganization} · {p.supportType} ·{' '}
                      <span className="font-semibold text-[#16845B] dark:text-[#22C58B]">
                        {p.status}
                      </span>
                    </p>
                    <p className="text-sm font-semibold text-[#172033] dark:text-white mt-0.5">
                      {p.innovationTitle}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-slate-300 mt-1">
                      {p.message}
                    </p>
                  </div>
                  {canRespond && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleUpdatePartnershipStatus(p.id, 'active')}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-[#16845B] rounded-lg"
                      >
                        Accept Partner
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleUpdatePartnershipStatus(p.id, 'declined')}
                        className="px-3 py-1.5 text-xs font-semibold text-[#C94343] border border-[#C94343]/30 rounded-lg"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Milestones summary */}
      <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6">
        <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white mb-4">
          Published Milestones ({milestones.length})
        </h3>
        <div className="divide-y divide-slate-100 dark:divide-[#24385E]">
          {milestones.map((ms) => (
            <div key={ms.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#9A6B00] dark:text-[#E3AD36]">
                  0{ms.stageIndex}. {ms.stageLabel} · {ms.implementationStatus}
                </p>
                <p className="text-sm text-[#172033] dark:text-slate-200 mt-0.5">
                  {ms.progressSummary}
                </p>
              </div>
              <span className="font-mono text-xs text-[#16845B] dark:text-[#22C58B] font-semibold tabular-nums">
                {ms.beneficiariesReported.toLocaleString()} reached
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
