import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import {
  ETHIOPIAN_REGIONS,
  INNOVATION_CATEGORIES,
  type Challenge,
} from '../types/ethioinnovate';

interface ChallengesViewProps {
  selectedChallenge: Challenge | null;
  onSelectChallenge: (challenge: Challenge | null) => void;
  onSubmitForChallenge: (challengeId: string) => void;
}

export function ChallengesView({
  selectedChallenge,
  onSelectChallenge,
  onSubmitForChallenge,
}: ChallengesViewProps) {
  const { challenges, innovations } = usePlatform();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [region, setRegion] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'under_review' | 'closed'>('all');

  const submissionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const inn of innovations) {
      if (inn.challengeId) {
        counts.set(inn.challengeId, (counts.get(inn.challengeId) ?? 0) + 1);
      }
    }
    return counts;
  }, [innovations]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return challenges.filter((ch) => {
      if (category !== 'All' && ch.category !== category) return false;
      if (region !== 'All' && ch.region !== region) return false;
      if (statusFilter !== 'all' && ch.status !== statusFilter) return false;
      if (q) {
        const hay = `${ch.title} ${ch.organizationName} ${ch.problemDescription} ${ch.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [challenges, search, category, region, statusFilter]);

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-12">
      <div className="border-b border-slate-200 dark:border-[#24385E] pb-6 mb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[#174EA6] dark:text-[#00A6C8] mb-2">
          Module 02 · National Challenge Marketplace
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#101C35] dark:text-white mb-2">
          Real-World Problems Seeking Solutions
        </h1>
        <p className="text-base text-[#64748B] dark:text-slate-300 max-w-2xl">
          Published by Ethiopian ministries, regional bureaus, universities, industries, and
          development institutions. Submit ideas, research outcomes, or prototypes directly.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-4 mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-[#64748B] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search challenges or publishing institutions..."
              aria-label="Search challenges"
              className="w-full pl-10 pr-4 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]"
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter challenges by category"
              className="w-full px-3 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]"
            >
              <option value="All">All Categories</option>
              {INNOVATION_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              aria-label="Filter challenges by region"
              className="w-full px-3 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]"
            >
              <option value="All">All Regions</option>
              {ETHIOPIAN_REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-[#24385E]">
          <div className="flex items-center gap-1 p-1 bg-[#F5F7FA] dark:bg-[#0B1324] rounded-lg">
            {(['all', 'open', 'under_review', 'closed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  statusFilter === st
                    ? 'bg-[#174EA6] text-white font-semibold'
                    : 'text-[#64748B] dark:text-slate-300 hover:text-[#172033] dark:hover:text-white'
                }`}
              >
                {st === 'all'
                  ? 'All Challenges'
                  : st === 'open'
                    ? 'Open'
                    : st === 'under_review'
                      ? 'Under Review'
                      : 'Closed'}
              </button>
            ))}
          </div>

          <p className="font-mono text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
            {filtered.length} approved challenges
          </p>
        </div>
      </div>

      {/* Challenge Cards */}
      <div className="space-y-4">
        {filtered.map((ch) => {
          const matchedSubmissions = submissionCounts.get(ch.id) ?? ch.submissionCount;
          const statusColor =
            ch.status === 'open'
              ? 'text-[#16845B] dark:text-[#22C58B]'
              : ch.status === 'under_review'
                ? 'text-[#9A6B00] dark:text-[#E3AD36]'
                : 'text-[#C94343]';
          return (
            <article
              key={ch.id}
              className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6 hover:border-[#174EA6] dark:hover:border-[#00A6C8] transition-colors"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8">
                  <p className="text-xs text-[#64748B] dark:text-slate-400 mb-2">
                    {ch.category} · {ch.region} ·{' '}
                    <span className={`font-semibold capitalize ${statusColor}`}>
                      {ch.status.replace(/_/g, ' ')}
                    </span>
                  </p>
                  <h2
                    onClick={() => onSelectChallenge(ch)}
                    className="cursor-pointer font-serif text-2xl font-semibold text-[#101C35] dark:text-white hover:text-[#174EA6] dark:hover:text-[#00A6C8] transition-colors mb-2"
                  >
                    {ch.title}
                  </h2>
                  <p className="text-xs font-semibold text-[#174EA6] dark:text-[#00A6C8] mb-3">
                    Published by {ch.organizationName}
                  </p>
                  <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed line-clamp-3">
                    {ch.problemDescription}
                  </p>
                </div>

                <div className="lg:col-span-4 lg:border-l lg:border-slate-100 dark:lg:border-[#24385E] lg:pl-6 flex flex-col justify-between space-y-4">
                  <dl className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <dt className="text-[#64748B] dark:text-slate-400">Submission Deadline</dt>
                      <dd className="font-mono font-semibold text-[#172033] dark:text-white mt-0.5 tabular-nums">
                        {ch.deadline}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B] dark:text-slate-400">Solutions Submitted</dt>
                      <dd className="font-mono font-semibold text-[#174EA6] dark:text-[#00A6C8] mt-0.5 tabular-nums">
                        {matchedSubmissions}
                      </dd>
                    </div>
                  </dl>

                  {ch.availableSupport && (
                    <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
                      <span className="font-semibold text-[#172033] dark:text-white">
                        Support:
                      </span>{' '}
                      {ch.availableSupport}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectChallenge(ch)}
                      className="px-4 py-2 text-xs font-semibold text-[#172033] dark:text-white bg-white dark:bg-[#0B1324] border border-slate-300 dark:border-[#24385E] rounded-lg hover:border-[#174EA6] whitespace-nowrap shrink-0"
                    >
                      Inspect Brief
                    </button>
                    {ch.status === 'open' && (
                      <button
                        type="button"
                        onClick={() => onSubmitForChallenge(ch.id)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#174EA6] rounded-lg hover:bg-[#1E5EC5] whitespace-nowrap shrink-0"
                      >
                        Submit Solution
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Challenge Brief Detail Modal */}
      {selectedChallenge && (
        <div
          className="fixed inset-0 z-50 bg-[#101C35]/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={selectedChallenge.title}
        >
          <div className="bg-[#F5F7FA] dark:bg-[#0B1324] border border-slate-300 dark:border-[#24385E] rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-[#101C35] border-b border-slate-200 dark:border-[#24385E] px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#174EA6] dark:text-[#00A6C8]">
                  {selectedChallenge.category} · {selectedChallenge.region} · Deadline{' '}
                  {selectedChallenge.deadline}
                </p>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#101C35] dark:text-white">
                  {selectedChallenge.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectChallenge(null)}
                aria-label="Close challenge brief"
                className="p-2 rounded-lg border border-slate-200 dark:border-[#24385E] text-[#64748B] dark:text-slate-300 hover:text-[#172033] dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6 space-y-5">
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-1">
                    Publishing Organization
                  </h3>
                  <p className="text-base font-semibold text-[#172033] dark:text-white">
                    {selectedChallenge.organizationName}
                  </p>
                </div>

                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white mb-1.5">
                    Problem Description
                  </h3>
                  <p className="text-sm text-[#172033] dark:text-slate-200 leading-relaxed">
                    {selectedChallenge.problemDescription}
                  </p>
                </div>

                {selectedChallenge.backgroundContext && (
                  <div>
                    <h3 className="font-serif text-base font-semibold text-[#101C35] dark:text-white mb-1">
                      Background & National Context
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                      {selectedChallenge.backgroundContext}
                    </p>
                  </div>
                )}

                {selectedChallenge.expectedOutcomes && (
                  <div>
                    <h3 className="font-serif text-base font-semibold text-[#101C35] dark:text-white mb-1">
                      Expected Outcomes
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                      {selectedChallenge.expectedOutcomes}
                    </p>
                  </div>
                )}

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-[#24385E] text-sm">
                  {selectedChallenge.requiredSkills && (
                    <div>
                      <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400 mb-1">
                        Required Technologies / Skills
                      </dt>
                      <dd className="text-[#172033] dark:text-slate-200">
                        {selectedChallenge.requiredSkills}
                      </dd>
                    </div>
                  )}
                  {selectedChallenge.eligibility && (
                    <div>
                      <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400 mb-1">
                        Eligibility Requirements
                      </dt>
                      <dd className="text-[#172033] dark:text-slate-200">
                        {selectedChallenge.eligibility}
                      </dd>
                    </div>
                  )}
                  {selectedChallenge.availableSupport && (
                    <div>
                      <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400 mb-1">
                        Available Resources & Support
                      </dt>
                      <dd className="text-[#172033] dark:text-slate-200">
                        {selectedChallenge.availableSupport}
                      </dd>
                    </div>
                  )}
                  {selectedChallenge.evaluationCriteria && (
                    <div>
                      <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400 mb-1">
                        Challenge Evaluation Criteria
                      </dt>
                      <dd className="text-[#172033] dark:text-slate-200">
                        {selectedChallenge.evaluationCriteria}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => onSelectChallenge(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#172033] dark:text-white bg-white dark:bg-[#101C35] border border-slate-300 dark:border-[#24385E] rounded-lg"
                >
                  Close
                </button>
                {selectedChallenge.status === 'open' && (
                  <button
                    type="button"
                    onClick={() => {
                      const id = selectedChallenge.id;
                      onSelectChallenge(null);
                      onSubmitForChallenge(id);
                    }}
                    className="px-5 py-2 text-xs font-semibold text-white bg-[#174EA6] rounded-lg hover:bg-[#1E5EC5]"
                  >
                    Submit Solution to Challenge
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
