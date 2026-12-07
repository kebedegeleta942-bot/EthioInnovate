import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { clampString, sanitizeId } from '../../lib/validation';
import { usePlatform } from '../../context/PlatformContext';
import {
  ETHIOPIAN_REGIONS,
  INNOVATION_CATEGORIES,
} from '../../types/ethioinnovate';

const INPUT_CLASS =
  'w-full px-3.5 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]';

const LABEL_CLASS =
  'block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1.5';

export function PublishChallengePanel() {
  const { user, userProfile, isAdmin, challenges, pendingChallenges } = usePlatform();

  const [title, setTitle] = useState('');
  const [organizationName, setOrganizationName] = useState(
    userProfile?.organization || ''
  );
  const [category, setCategory] = useState<string>(INNOVATION_CATEGORIES[0]);
  const [region, setRegion] = useState<string>(userProfile?.region || 'Addis Ababa');
  const [problemDescription, setProblemDescription] = useState('');
  const [backgroundContext, setBackgroundContext] = useState('');
  const [expectedOutcomes, setExpectedOutcomes] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [eligibility, setEligibility] = useState(
    'Open to Ethiopian universities, TVET workshops, independent inventors, and startups.'
  );
  const [availableSupport, setAvailableSupport] = useState('');
  const [evaluationCriteria, setEvaluationCriteria] = useState('');
  const [deadline, setDeadline] = useState('2027-06-30');

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const myChallenges = [...challenges, ...pendingChallenges].filter(
    (c) => c.ownerId === user?.uid
  );

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setSuccess(null);

    if (title.trim().length < 5) {
      setError('Challenge title must be at least 5 characters.');
      return;
    }
    if (organizationName.trim().length < 2) {
      setError('Publishing organization name is required.');
      return;
    }
    if (problemDescription.trim().length < 20) {
      setError('Problem description must be at least 20 characters.');
      return;
    }

    setSaving(true);
    const id = sanitizeId(`ch_${user.uid.slice(0, 6)}_${Date.now()}`);
    const ref = doc(db, 'challenges', id);

    try {
      await setDoc(ref, {
        id,
        title: clampString(title, 160),
        organizationName: clampString(organizationName, 160),
        ownerId: user.uid,
        category: clampString(category, 80),
        region: clampString(region, 80),
        problemDescription: clampString(problemDescription, 3000),
        backgroundContext: clampString(backgroundContext, 2500),
        expectedOutcomes: clampString(expectedOutcomes, 2000),
        requiredSkills: clampString(requiredSkills, 500),
        eligibility: clampString(eligibility, 1000),
        availableSupport: clampString(availableSupport, 1000),
        evaluationCriteria: clampString(evaluationCriteria, 1200),
        deadline: clampString(deadline, 40),
        status: 'open',
        approvalStatus: isAdmin ? 'approved' : 'pending',
        programId: '',
        submissionCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setSuccess(
        isAdmin
          ? 'Challenge published directly to the National Challenge Marketplace.'
          : 'Challenge submitted and queued for administrator verification and approval.'
      );
      setTitle('');
      setProblemDescription('');
      setBackgroundContext('');
      setExpectedOutcomes('');
      setRequiredSkills('');
      setAvailableSupport('');
      setEvaluationCriteria('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `challenges/${id}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-[#24385E] pb-4">
        <p className="font-mono text-xs uppercase tracking-widest text-[#174EA6] dark:text-[#00A6C8] mb-1">
          Module 02 · Challenge Owner Journey
        </p>
        <h2 className="font-serif text-2xl font-semibold text-[#101C35] dark:text-white">
          Publish a Real-World Challenge
        </h2>
        <p className="text-sm text-[#64748B] dark:text-slate-300 mt-1">
          Ministries, regional bureaus, universities, NGOs, and industries can define real
          problems, eligibility criteria, and testing support for Ethiopian innovators.
        </p>
      </div>

      {success && (
        <div className="p-4 rounded-lg bg-[#16845B]/10 border border-[#16845B]/30 text-sm text-[#16845B] dark:text-[#22C58B] font-medium">
          {success}
        </div>
      )}
      {error && (
        <div className="p-4 rounded-lg bg-[#C94343]/10 border border-[#C94343]/30 text-sm text-[#C94343] font-medium">
          {error}
        </div>
      )}

      <form
        onSubmit={(e) => void handlePublish(e)}
        className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className={LABEL_CLASS}>Challenge Title *</label>
            <input
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Cold-Chain Solar Monitoring for Rural Vaccine Distribution"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Publishing Institution / Organization *</label>
            <input
              type="text"
              required
              maxLength={160}
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Submission Deadline *</label>
            <input
              type="date"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Category *</label>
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
            <label className={LABEL_CLASS}>Primary Region *</label>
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
            <label className={LABEL_CLASS}>Problem Description *</label>
            <textarea
              required
              rows={3}
              maxLength={3000}
              value={problemDescription}
              onChange={(e) => setProblemDescription(e.target.value)}
              placeholder="Detail the operational problem, constraints, and why existing solutions fall short."
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Background & Context</label>
            <textarea
              rows={2}
              maxLength={2500}
              value={backgroundContext}
              onChange={(e) => setBackgroundContext(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Expected Outcomes</label>
            <textarea
              rows={2}
              maxLength={2000}
              value={expectedOutcomes}
              onChange={(e) => setExpectedOutcomes(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Required Technologies / Skills</label>
            <input
              type="text"
              maxLength={500}
              value={requiredSkills}
              onChange={(e) => setRequiredSkills(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Available Resources & Support</label>
            <input
              type="text"
              maxLength={1000}
              value={availableSupport}
              onChange={(e) => setAvailableSupport(e.target.value)}
              placeholder="Lab testing, field pilot sites, grants, mentorship..."
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Eligibility Requirements</label>
            <input
              type="text"
              maxLength={1000}
              value={eligibility}
              onChange={(e) => setEligibility(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Evaluation Criteria</label>
            <input
              type="text"
              maxLength={1200}
              value={evaluationCriteria}
              onChange={(e) => setEvaluationCriteria(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-[#24385E] flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-xs font-semibold text-white bg-[#174EA6] rounded-lg hover:bg-[#1E5EC5] disabled:opacity-50"
          >
            {saving ? 'Publishing...' : 'Publish Challenge Brief'}
          </button>
        </div>
      </form>

      {myChallenges.length > 0 && (
        <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6">
          <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white mb-4">
            Challenges Published by Your Account ({myChallenges.length})
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-[#24385E]">
            {myChallenges.map((ch) => (
              <div key={ch.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {ch.category} · Approval:{' '}
                    <span className="font-semibold text-[#16845B] dark:text-[#22C58B]">
                      {ch.approvalStatus}
                    </span>
                  </p>
                  <p className="text-sm font-semibold text-[#172033] dark:text-white">
                    {ch.title}
                  </p>
                </div>
                <span className="font-mono text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                  {ch.deadline}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
