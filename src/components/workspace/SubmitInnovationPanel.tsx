import React, { useEffect, useState } from 'react';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { clampInt, clampString, sanitizeId } from '../../lib/validation';
import { usePlatform } from '../../context/PlatformContext';
import {
  ETHIOPIAN_REGIONS,
  INNOVATION_CATEGORIES,
  SUBMISSION_TYPES,
  type Innovation,
  type InnovationStage,
} from '../../types/ethioinnovate';

interface SubmitInnovationPanelProps {
  preselectedChallengeId?: string;
}

const INPUT_CLASS =
  'w-full px-3.5 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]';

const LABEL_CLASS =
  'block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1.5';

export function SubmitInnovationPanel({
  preselectedChallengeId,
}: SubmitInnovationPanelProps) {
  const { user, userProfile, challenges, myInnovations } = usePlatform();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [executiveSummary, setExecutiveSummary] = useState('');
  const [problemAddressed, setProblemAddressed] = useState('');
  const [proposedSolution, setProposedSolution] = useState('');
  const [technicalExplanation, setTechnicalExplanation] = useState('');
  const [category, setCategory] = useState<string>(INNOVATION_CATEGORIES[0]);
  const [submissionType, setSubmissionType] = useState<string>(SUBMISSION_TYPES[0]);
  const [stage, setStage] = useState<InnovationStage>('Prototype');
  const [institution, setInstitution] = useState(userProfile?.organization || '');
  const [region, setRegion] = useState<string>(userProfile?.region || 'Addis Ababa');
  const [challengeId, setChallengeId] = useState(preselectedChallengeId || '');
  const [potentialImpact, setPotentialImpact] = useState('');
  const [requiredResources, setRequiredResources] = useState('');
  const [teamInfo, setTeamInfo] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [ipDeclaration, setIpDeclaration] = useState(false);

  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedChallengeId) {
      setChallengeId(preselectedChallengeId);
    }
  }, [preselectedChallengeId]);

  useEffect(() => {
    if (userProfile) {
      setInstitution((prev) => prev || userProfile.organization);
      setRegion((prev) => prev || userProfile.region || 'Addis Ababa');
    }
  }, [userProfile]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setExecutiveSummary('');
    setProblemAddressed('');
    setProposedSolution('');
    setTechnicalExplanation('');
    setCategory(INNOVATION_CATEGORIES[0]);
    setSubmissionType(SUBMISSION_TYPES[0]);
    setStage('Prototype');
    setChallengeId('');
    setPotentialImpact('');
    setRequiredResources('');
    setTeamInfo('');
    setDemoUrl('');
    setIpDeclaration(false);
  };

  const loadForEdit = (inn: Innovation) => {
    setEditingId(inn.id);
    setTitle(inn.title);
    setExecutiveSummary(inn.executiveSummary);
    setProblemAddressed(inn.problemAddressed);
    setProposedSolution(inn.proposedSolution);
    setTechnicalExplanation(inn.technicalExplanation || '');
    setCategory(inn.category);
    setSubmissionType(inn.submissionType);
    setStage(inn.stage);
    setInstitution(inn.institution);
    setRegion(inn.region);
    setChallengeId(inn.challengeId || '');
    setPotentialImpact(inn.potentialImpact || '');
    setRequiredResources(inn.requiredResources || '');
    setTeamInfo(inn.teamInfo || '');
    setDemoUrl(inn.demoUrl || '');
    setIpDeclaration(inn.ipDeclaration);
    setStatusMessage(null);
    setErrorMessage(null);
  };

  const handleSave = async (targetStatus: 'draft' | 'submitted') => {
    if (!user) return;
    setErrorMessage(null);
    setStatusMessage(null);

    if (title.trim().length < 4) {
      setErrorMessage('Innovation title must be at least 4 characters.');
      return;
    }
    if (executiveSummary.trim().length < 10) {
      setErrorMessage('Executive summary must be at least 10 characters.');
      return;
    }
    if (problemAddressed.trim().length < 10 || proposedSolution.trim().length < 10) {
      setErrorMessage('Problem addressed and proposed solution must each be at least 10 characters.');
      return;
    }
    if (targetStatus === 'submitted' && !ipDeclaration) {
      setErrorMessage('Please confirm the Intellectual Property declaration before formal submission.');
      return;
    }

    setSaving(true);
    const linkedChallenge = challenges.find((c) => c.id === challengeId);
    const phaseByStage: Record<InnovationStage, number> = {
      Idea: 1,
      Research: 2,
      Prototype: 5,
      'Pilot Testing': 6,
      Implemented: 8,
    };

    const docId = editingId || sanitizeId(`inn_${user.uid.slice(0, 6)}_${Date.now()}`);
    const ref = doc(db, 'innovations', docId);

    const editableFields = {
      title: clampString(title, 160),
      executiveSummary: clampString(executiveSummary, 600),
      problemAddressed: clampString(problemAddressed, 2000),
      proposedSolution: clampString(proposedSolution, 3000),
      technicalExplanation: clampString(technicalExplanation, 3000),
      category: clampString(category, 80),
      submissionType: clampString(submissionType, 80),
      stage,
      developmentPhase: clampInt(phaseByStage[stage], 1, 9),
      potentialImpact: clampString(potentialImpact, 1500),
      requiredResources: clampString(requiredResources, 1000),
      teamInfo: clampString(teamInfo, 800),
      challengeId: clampString(challengeId, 128),
      challengeTitle: clampString(linkedChallenge?.title || '', 160),
      demoUrl: clampString(demoUrl, 300),
      imageUrl: '',
      ipDeclaration: Boolean(ipDeclaration),
      status: targetStatus,
      beneficiariesReached: 0,
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingId) {
        await updateDoc(ref, editableFields);
      } else {
        await setDoc(ref, {
          id: docId,
          ...editableFields,
          authorId: user.uid,
          authorName: clampString(
            userProfile?.displayName || user.displayName || 'Ethiopian Innovator',
            120
          ),
          institution: clampString(institution || 'Independent Innovator', 160),
          region: clampString(region || 'Addis Ababa', 80),
          assignedEvaluatorIds: [],
          createdAt: serverTimestamp(),
        });
      }

      setStatusMessage(
        targetStatus === 'draft'
          ? 'Innovation saved as private draft.'
          : 'Innovation formally submitted for national evaluation.'
      );
      resetForm();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `innovations/${docId}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDraft = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'innovations', id));
      if (editingId === id) resetForm();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `innovations/${id}`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-[#24385E] pb-4">
        <p className="font-mono text-xs uppercase tracking-widest text-[#174EA6] dark:text-[#00A6C8] mb-1">
          Module 03 · Innovation Submission
        </p>
        <h2 className="font-serif text-2xl font-semibold text-[#101C35] dark:text-white">
          {editingId ? 'Edit Innovation Submission' : 'Submit an Innovation or Solution'}
        </h2>
        <p className="text-sm text-[#64748B] dark:text-slate-300 mt-1">
          Open to independent inventors, students, university teams, and startups—no company
          registration required. Save drafts privately or submit formally for evaluation.
        </p>
      </div>

      {statusMessage && (
        <div className="p-4 rounded-lg bg-[#16845B]/10 border border-[#16845B]/30 text-sm text-[#16845B] dark:text-[#22C58B] font-medium">
          {statusMessage}
        </div>
      )}
      {errorMessage && (
        <div className="p-4 rounded-lg bg-[#C94343]/10 border border-[#C94343]/30 text-sm text-[#C94343] font-medium">
          {errorMessage}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSave('submitted');
        }}
        className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className={LABEL_CLASS}>Innovation Title *</label>
            <input
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Low-Cost Solar Grain Moisture & Silo Telemetry Sensor"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Innovation Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={INPUT_CLASS}
            >
              {INNOVATION_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={LABEL_CLASS}>Submission Type *</label>
            <select
              value={submissionType}
              onChange={(e) => setSubmissionType(e.target.value)}
              className={INPUT_CLASS}
            >
              {SUBMISSION_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={LABEL_CLASS}>Development Stage *</label>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value as InnovationStage)}
              className={INPUT_CLASS}
            >
              {(['Idea', 'Research', 'Prototype', 'Pilot Testing', 'Implemented'] as const).map(
                (s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label className={LABEL_CLASS}>Link to National Challenge (Optional)</label>
            <select
              value={challengeId}
              onChange={(e) => setChallengeId(e.target.value)}
              className={INPUT_CLASS}
            >
              <option value="">Independent Innovation (No specific challenge)</option>
              {challenges.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={LABEL_CLASS}>University, Lab, or Affiliation</label>
            <input
              type="text"
              maxLength={160}
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="e.g., Jimma University / Independent Inventor"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Region *</label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className={INPUT_CLASS}
            >
              {ETHIOPIAN_REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className={LABEL_CLASS}>Executive Summary *</label>
            <textarea
              required
              rows={2}
              maxLength={600}
              value={executiveSummary}
              onChange={(e) => setExecutiveSummary(e.target.value)}
              placeholder="Concise 2-3 sentence overview of your innovation and core value."
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Problem Being Addressed *</label>
            <textarea
              required
              rows={3}
              maxLength={2000}
              value={problemAddressed}
              onChange={(e) => setProblemAddressed(e.target.value)}
              placeholder="Describe the practical challenge and local constraints."
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Proposed Solution *</label>
            <textarea
              required
              rows={3}
              maxLength={3000}
              value={proposedSolution}
              onChange={(e) => setProposedSolution(e.target.value)}
              placeholder="Explain how your technology or research outcome resolves the problem."
              className={INPUT_CLASS}
            />
          </div>

          <div className="md:col-span-2">
            <label className={LABEL_CLASS}>Technical Explanation & Materials</label>
            <textarea
              rows={3}
              maxLength={3000}
              value={technicalExplanation}
              onChange={(e) => setTechnicalExplanation(e.target.value)}
              placeholder="Hardware components, software architecture, scientific method, or fabrication details."
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Potential Societal & Economic Impact</label>
            <textarea
              rows={2}
              maxLength={1500}
              value={potentialImpact}
              onChange={(e) => setPotentialImpact(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Required Support & Testing Resources</label>
            <textarea
              rows={2}
              maxLength={1000}
              value={requiredResources}
              onChange={(e) => setRequiredResources(e.target.value)}
              placeholder="Lab testing, mentorship, pilot site access, fabrication..."
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Team Members & Roles</label>
            <input
              type="text"
              maxLength={800}
              value={teamInfo}
              onChange={(e) => setTeamInfo(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Demonstration or Repository URL</label>
            <input
              type="url"
              maxLength={300}
              value={demoUrl}
              onChange={(e) => setDemoUrl(e.target.value)}
              placeholder="https://..."
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <label className="flex items-start gap-3 pt-2 cursor-pointer">
          <input
            type="checkbox"
            checked={ipDeclaration}
            onChange={(e) => setIpDeclaration(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#174EA6]"
          />
          <span className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
            <strong className="text-[#172033] dark:text-white">
              Intellectual Property Declaration:
            </strong>{' '}
            I affirm that this submission is original work by me or my team, and we retain full
            intellectual property ownership while authorizing EthioInnovate evaluators and approved
            partners to review it.
          </span>
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-[#24385E]">
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 text-xs font-semibold text-[#64748B] dark:text-slate-300 hover:text-[#172033] dark:hover:text-white"
            >
              Cancel Edit
            </button>
          ) : (
            <span />
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave('draft')}
              className="px-4 py-2 text-xs font-semibold text-[#172033] dark:text-white bg-white dark:bg-[#0B1324] border border-slate-300 dark:border-[#24385E] rounded-lg hover:border-[#174EA6] disabled:opacity-50"
            >
              Save as Draft
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#174EA6] rounded-lg hover:bg-[#1E5EC5] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Submit Formally'}
            </button>
          </div>
        </div>
      </form>

      {/* My Drafts & Submissions */}
      <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6">
        <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white mb-4">
          My Submissions & Saved Drafts ({myInnovations.length})
        </h3>
        {myInnovations.length === 0 ? (
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            You have not saved any drafts or submitted any innovations yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-[#24385E]">
            {myInnovations.map((inn) => (
              <div
                key={inn.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {inn.category} · {inn.stage} ·{' '}
                    <span className="font-semibold text-[#16845B] dark:text-[#22C58B]">
                      {inn.status.replace(/_/g, ' ')}
                    </span>
                  </p>
                  <p className="text-sm font-semibold text-[#172033] dark:text-white mt-0.5">
                    {inn.title}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => loadForEdit(inn)}
                    className="text-xs font-semibold text-[#174EA6] dark:text-[#00A6C8] hover:underline"
                  >
                    Edit
                  </button>
                  {inn.status === 'draft' && (
                    <button
                      type="button"
                      onClick={() => void handleDeleteDraft(inn.id)}
                      className="text-xs font-semibold text-[#C94343] hover:underline"
                    >
                      Delete Draft
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
