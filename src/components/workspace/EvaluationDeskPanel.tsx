import React, { useEffect, useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { clampInt, clampString, sanitizeId } from '../../lib/validation';
import { usePlatform } from '../../context/PlatformContext';
import type { RecommendationType } from '../../types/ethioinnovate';

interface EvaluationDeskPanelProps {
  preselectedInnovationId?: string;
}

const CRITERIA_LABELS = [
  { key: 'originalityScore', label: '01. Innovation & Originality' },
  { key: 'feasibilityScore', label: '02. Technical Feasibility' },
  { key: 'relevanceScore', label: '03. Relevance to Challenge' },
  { key: 'applicabilityScore', label: '04. Practical Applicability' },
  { key: 'impactScore', label: '05. Social & Economic Impact' },
  { key: 'scalabilityScore', label: '06. Sustainability & Scalability' },
  { key: 'readinessScore', label: '07. Implementation Readiness' },
] as const;

export function EvaluationDeskPanel({
  preselectedInnovationId,
}: EvaluationDeskPanelProps) {
  const { user, userProfile, isAdmin, innovations, evaluations, hasLiveDatabaseRecords } =
    usePlatform();

  const evaluableInnovations = useMemo(() => {
    return innovations.filter(
      (inn) => isAdmin || inn.authorId !== user?.uid
    );
  }, [innovations, isAdmin, user]);

  const [innovationId, setInnovationId] = useState(
    preselectedInnovationId || evaluableInnovations[0]?.id || ''
  );
  const [conflictDeclared, setConflictDeclared] = useState(false);
  const [conflictNotes, setConflictNotes] = useState('');
  const [scores, setScores] = useState({
    originalityScore: 8,
    feasibilityScore: 8,
    relevanceScore: 8,
    applicabilityScore: 8,
    impactScore: 8,
    scalabilityScore: 7,
    readinessScore: 7,
  });
  const [feedback, setFeedback] = useState('');
  const [recommendation, setRecommendation] =
    useState<RecommendationType>('select_for_development');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedInnovationId) {
      setInnovationId(preselectedInnovationId);
    } else if (!innovationId && evaluableInnovations.length > 0) {
      setInnovationId(evaluableInnovations[0].id);
    }
  }, [preselectedInnovationId, evaluableInnovations, innovationId]);

  const selectedInn = innovations.find((i) => i.id === innovationId);

  const averageScore = useMemo(() => {
    const vals = Object.values(scores);
    return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2));
  }, [scores]);

  const handleSubmitEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedInn) return;
    setMessage(null);
    setError(null);

    if (!hasLiveDatabaseRecords && selectedInn.id.startsWith('inn_')) {
      setError(
        'This sample innovation is not yet stored in Firestore. Sign in as Platform Admin to publish the sample dataset to Firestore, or evaluate a newly submitted live innovation.'
      );
      return;
    }

    if (feedback.trim().length < 10) {
      setError('Constructive evaluator feedback must be at least 10 characters.');
      return;
    }

    setSaving(true);
    const id = sanitizeId(`eval_${selectedInn.id}_${user.uid.slice(0, 6)}_${Date.now()}`);
    const ref = doc(db, 'evaluations', id);

    try {
      await setDoc(ref, {
        id,
        innovationId: selectedInn.id,
        innovationAuthorId: selectedInn.authorId,
        challengeId: clampString(selectedInn.challengeId, 128),
        evaluatorId: user.uid,
        evaluatorName: clampString(
          userProfile?.displayName || user.displayName || 'National Evaluator',
          120
        ),
        conflictDeclared: Boolean(conflictDeclared),
        conflictNotes: clampString(conflictNotes, 600),
        originalityScore: clampInt(scores.originalityScore, 1, 10),
        feasibilityScore: clampInt(scores.feasibilityScore, 1, 10),
        relevanceScore: clampInt(scores.relevanceScore, 1, 10),
        applicabilityScore: clampInt(scores.applicabilityScore, 1, 10),
        impactScore: clampInt(scores.impactScore, 1, 10),
        scalabilityScore: clampInt(scores.scalabilityScore, 1, 10),
        readinessScore: clampInt(scores.readinessScore, 1, 10),
        totalScore: averageScore,
        feedback: clampString(feedback, 2500),
        recommendation,
        status: 'submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setMessage('Structured evaluation scorecard saved to Firestore.');
      setFeedback('');
      setConflictDeclared(false);
      setConflictNotes('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `evaluations/${id}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-[#24385E] pb-4">
        <p className="font-mono text-xs uppercase tracking-widest text-[#174EA6] dark:text-[#00A6C8] mb-1">
          Module 04 · Evaluation & Review Desk
        </p>
        <h2 className="font-serif text-2xl font-semibold text-[#101C35] dark:text-white">
          Structured Innovation Assessment
        </h2>
        <p className="text-sm text-[#64748B] dark:text-slate-300 mt-1">
          Declare conflicts of interest, score submissions against all seven standardized
          criteria, and record recommendations for development selection.
        </p>
      </div>

      {message && (
        <div className="p-4 rounded-lg bg-[#16845B]/10 border border-[#16845B]/30 text-sm text-[#16845B] dark:text-[#22C58B] font-medium">
          {message}
        </div>
      )}
      {error && (
        <div className="p-4 rounded-lg bg-[#C94343]/10 border border-[#C94343]/30 text-sm text-[#C94343] font-medium">
          {error}
        </div>
      )}

      <form
        onSubmit={(e) => void handleSubmitEvaluation(e)}
        className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6 space-y-6"
      >
        <div>
          <label className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1.5">
            Select Innovation Submission to Evaluate
          </label>
          <select
            value={innovationId}
            onChange={(e) => setInnovationId(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]"
          >
            {evaluableInnovations.map((inn) => (
              <option key={inn.id} value={inn.id}>
                {inn.title} ({inn.authorName} · {inn.stage})
              </option>
            ))}
          </select>
        </div>

        {/* Conflict of Interest */}
        <div className="p-4 rounded-lg bg-[#F5F7FA] dark:bg-[#0B1324] border border-slate-200 dark:border-[#24385E] space-y-3">
          <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-[#172033] dark:text-slate-200">
            <input
              type="checkbox"
              checked={conflictDeclared}
              onChange={(e) => setConflictDeclared(e.target.checked)}
              className="h-4 w-4 accent-[#C94343]"
            />
            Declare a potential Conflict of Interest with this team or institution
          </label>
          {conflictDeclared && (
            <input
              type="text"
              maxLength={600}
              value={conflictNotes}
              onChange={(e) => setConflictNotes(e.target.value)}
              placeholder="Specify nature of institutional or advisory conflict..."
              className="w-full px-3 py-2 text-sm bg-white dark:bg-[#101C35] text-[#172033] dark:text-slate-100 border border-[#C94343]/40 rounded-lg"
            />
          )}
        </div>

        {/* 7 Criteria Rubric */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white">
              Evaluation Criteria (1–10 Scale)
            </h3>
            <span className="font-mono text-sm font-semibold text-[#9A6B00] dark:text-[#E3AD36] tabular-nums">
              Mean Score: {averageScore} / 10
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CRITERIA_LABELS.map((item) => {
              const val = scores[item.key];
              return (
                <div
                  key={item.key}
                  className="p-3.5 rounded-lg border border-slate-200 dark:border-[#24385E] bg-[#F5F7FA] dark:bg-[#0B1324]"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-[#172033] dark:text-slate-200 mb-2">
                    <span>{item.label}</span>
                    <span className="font-mono text-[#174EA6] dark:text-[#00A6C8] tabular-nums">
                      {val}/10
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={val}
                    onChange={(e) =>
                      setScores((prev) => ({
                        ...prev,
                        [item.key]: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#174EA6]"
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1.5">
              Constructive Feedback & Technical Recommendations *
            </label>
            <textarea
              required
              rows={3}
              maxLength={2500}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Provide evidence-based technical and implementation guidance..."
              className="w-full px-3.5 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1.5">
              Final Recommendation
            </label>
            <select
              value={recommendation}
              onChange={(e) => setRecommendation(e.target.value as RecommendationType)}
              className="w-full px-3 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]"
            >
              <option value="select_for_development">Select for Development Pathway</option>
              <option value="revise_and_resubmit">Revise and Resubmit</option>
              <option value="not_recommended">Not Recommended at This Stage</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-[#24385E]">
          <button
            type="submit"
            disabled={saving || !selectedInn}
            className="px-5 py-2 text-xs font-semibold text-white bg-[#174EA6] rounded-lg hover:bg-[#1E5EC5] disabled:opacity-50"
          >
            {saving ? 'Submitting Evaluation...' : 'Submit Evaluation Record'}
          </button>
        </div>
      </form>

      {/* Recorded Evaluations Visible to User */}
      <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6">
        <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white mb-4">
          Evaluation Records ({evaluations.length})
        </h3>
        {evaluations.length === 0 ? (
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            No evaluation scorecards have been submitted to your account or submissions yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-[#24385E] space-y-3">
            {evaluations.map((ev) => (
              <div key={ev.id} className="pt-3 first:pt-0">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#172033] dark:text-white">
                    Evaluator: {ev.evaluatorName} ·{' '}
                    {ev.recommendation.replace(/_/g, ' ')}
                  </span>
                  <span className="font-mono font-semibold text-[#9A6B00] dark:text-[#E3AD36] tabular-nums">
                    Score: {ev.totalScore} / 10
                  </span>
                </div>
                <p className="text-sm text-[#64748B] dark:text-slate-300 mt-1">{ev.feedback}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
