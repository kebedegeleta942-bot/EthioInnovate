import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import {
  DEVELOPMENT_PHASES,
  ETHIOPIAN_REGIONS,
  INNOVATION_CATEGORIES,
  type Innovation,
  type InnovationStage,
} from '../types/ethioinnovate';
import { MediaFrame } from './MediaFrame';
import { formatShortDate } from '../lib/validation';

const STAGES: ('All' | InnovationStage)[] = [
  'All',
  'Idea',
  'Research',
  'Prototype',
  'Pilot Testing',
  'Implemented',
];

interface DirectoryViewProps {
  selectedInnovation: Innovation | null;
  onSelectInnovation: (inn: Innovation | null) => void;
  onActionInWorkspace: (tab: 'evaluate' | 'development' | 'submit', innovationId?: string) => void;
}

export function DirectoryView({
  selectedInnovation,
  onSelectInnovation,
  onActionInWorkspace,
}: DirectoryViewProps) {
  const { innovations, milestones } = usePlatform();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [stage, setStage] = useState<'All' | InnovationStage>('All');
  const [region, setRegion] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return innovations.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (stage !== 'All' && item.stage !== stage) return false;
      if (region !== 'All' && item.region !== region) return false;
      if (q) {
        const hay = `${item.title} ${item.executiveSummary} ${item.authorName} ${item.institution} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [innovations, search, category, stage, region]);

  const linkedMilestones = useMemo(() => {
    if (!selectedInnovation) return [];
    return milestones.filter((m) => m.innovationId === selectedInnovation.id);
  }, [milestones, selectedInnovation]);

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-12">
      <div className="border-b border-slate-200 dark:border-[#24385E] pb-6 mb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[#174EA6] dark:text-[#00A6C8] mb-2">
          Module 01 · Innovation Discovery
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#101C35] dark:text-white mb-2">
          National Innovation Directory
        </h1>
        <p className="text-base text-[#64748B] dark:text-slate-300 max-w-2xl">
          Explore verified ideas, university research outputs, hardware inventions, prototypes, and
          implemented technologies across Ethiopia.
        </p>
      </div>

      {/* Filter Toolbar */}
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
              placeholder="Search title, institution, innovator, or problem..."
              aria-label="Search innovations"
              className="w-full pl-10 pr-4 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by innovation category"
              className="w-full px-3 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]"
            >
              <option value="All">All 15 Innovation Categories</option>
              {INNOVATION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              aria-label="Filter by Ethiopian region"
              className="w-full px-3 py-2 text-sm bg-[#F5F7FA] dark:bg-[#0B1324] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]"
            >
              <option value="All">All Ethiopian Regions</option>
              {ETHIOPIAN_REGIONS.map((reg) => (
                <option key={reg} value={reg}>
                  {reg}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-[#24385E]">
          <div className="flex items-center gap-1 p-1 bg-[#F5F7FA] dark:bg-[#0B1324] rounded-lg overflow-x-auto max-w-full">
            {STAGES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStage(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  stage === st
                    ? 'bg-[#174EA6] text-white font-semibold'
                    : 'text-[#64748B] dark:text-slate-300 hover:text-[#172033] dark:hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <p className="font-mono text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
            Showing {filtered.length} of {innovations.length} innovations
          </p>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-12 text-center">
          <h3 className="font-serif text-xl font-semibold text-[#101C35] dark:text-white mb-2">
            No matching innovations found
          </h3>
          <p className="text-sm text-[#64748B] dark:text-slate-300 mb-5">
            Adjust your category, stage, or regional filters to view available submissions.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setStage('All');
              setRegion('All');
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#174EA6] rounded-lg hover:bg-[#1E5EC5]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((inn) => {
            const isSelectedOrImplemented =
              inn.status === 'selected' || inn.status === 'implemented';
            return (
              <article
                key={inn.id}
                onClick={() => onSelectInnovation(inn)}
                className="cursor-pointer bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl overflow-hidden flex flex-col justify-between hover:border-[#174EA6] dark:hover:border-[#00A6C8] transition-colors"
              >
                <div>
                  <MediaFrame
                    src={inn.imageUrl}
                    alt={inn.title}
                    title={inn.title}
                    subtitle={`${inn.submissionType} · ${inn.region}`}
                    aspectClass="aspect-[4/3]"
                  />
                  <div className="p-5">
                    <p className="text-xs text-[#64748B] dark:text-slate-400 mb-2">
                      {inn.category} ·{' '}
                      <span
                        className={
                          isSelectedOrImplemented
                            ? 'font-semibold text-[#9A6B00] dark:text-[#E3AD36]'
                            : 'font-semibold text-[#174EA6] dark:text-[#00A6C8]'
                        }
                      >
                        {inn.stage}
                      </span>
                    </p>
                    <h2 className="font-serif text-xl font-semibold text-[#172033] dark:text-white leading-snug mb-2">
                      {inn.title}
                    </h2>
                    <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed line-clamp-3">
                      {inn.executiveSummary}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-slate-100 dark:border-[#24385E] flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400">
                  <span className="truncate max-w-[180px]">
                    {inn.authorName} · {inn.region}
                  </span>
                  <span className="font-mono text-[#16845B] dark:text-[#22C58B] font-semibold tabular-nums">
                    Phase {inn.developmentPhase}/9
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Innovation Dossier Modal */}
      {selectedInnovation && (
        <div
          className="fixed inset-0 z-50 bg-[#101C35]/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={selectedInnovation.title}
        >
          <div className="bg-[#F5F7FA] dark:bg-[#0B1324] border border-slate-300 dark:border-[#24385E] rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 z-10 bg-white dark:bg-[#101C35] border-b border-slate-200 dark:border-[#24385E] px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#174EA6] dark:text-[#00A6C8]">
                  {selectedInnovation.submissionType} · {selectedInnovation.stage} ·{' '}
                  {selectedInnovation.region}
                </p>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#101C35] dark:text-white">
                  {selectedInnovation.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectInnovation(null)}
                aria-label="Close innovation profile"
                className="p-2 rounded-lg border border-slate-200 dark:border-[#24385E] text-[#64748B] dark:text-slate-300 hover:text-[#172033] dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-5">
                  <MediaFrame
                    src={selectedInnovation.imageUrl}
                    alt={selectedInnovation.title}
                    title={selectedInnovation.title}
                    subtitle={selectedInnovation.category}
                    aspectClass="aspect-[4/3]"
                  />
                </div>
                <div className="md:col-span-7 space-y-4">
                  <p className="text-base text-[#172033] dark:text-slate-200 leading-relaxed">
                    {selectedInnovation.executiveSummary}
                  </p>
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-3 pt-4 border-t border-slate-200 dark:border-[#24385E] text-xs">
                    <div>
                      <dt className="text-[#64748B] dark:text-slate-400">Lead Innovator</dt>
                      <dd className="font-semibold text-[#172033] dark:text-white mt-0.5">
                        {selectedInnovation.authorName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B] dark:text-slate-400">Institution / Lab</dt>
                      <dd className="font-semibold text-[#172033] dark:text-white mt-0.5">
                        {selectedInnovation.institution || 'Independent Innovator'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B] dark:text-slate-400">Category</dt>
                      <dd className="font-semibold text-[#172033] dark:text-white mt-0.5">
                        {selectedInnovation.category}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B] dark:text-slate-400">IP Declaration</dt>
                      <dd className="font-semibold text-[#16845B] dark:text-[#22C58B] mt-0.5">
                        {selectedInnovation.ipDeclaration
                          ? 'Declared & Timestamped'
                          : 'Pending Declaration'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B] dark:text-slate-400">Workflow Status</dt>
                      <dd className="font-mono text-[#9A6B00] dark:text-[#E3AD36] font-semibold mt-0.5">
                        {selectedInnovation.status.replace(/_/g, ' ')}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B] dark:text-slate-400">Updated</dt>
                      <dd className="font-mono text-[#172033] dark:text-slate-200 mt-0.5">
                        {formatShortDate(selectedInnovation.updatedAt)}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white mb-2">
                    Problem Addressed
                  </h3>
                  <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                    {selectedInnovation.problemAddressed}
                  </p>
                </div>
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white mb-2">
                    Proposed Solution
                  </h3>
                  <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                    {selectedInnovation.proposedSolution}
                  </p>
                </div>
                {selectedInnovation.technicalExplanation && (
                  <div className="md:col-span-2 pt-4 border-t border-slate-100 dark:border-[#24385E]">
                    <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white mb-2">
                      Technical Architecture & Materials
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                      {selectedInnovation.technicalExplanation}
                    </p>
                  </div>
                )}
                {selectedInnovation.potentialImpact && (
                  <div>
                    <h3 className="font-serif text-base font-semibold text-[#101C35] dark:text-white mb-1.5">
                      Potential & Observed Impact
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                      {selectedInnovation.potentialImpact}
                    </p>
                  </div>
                )}
                {selectedInnovation.requiredResources && (
                  <div>
                    <h3 className="font-serif text-base font-semibold text-[#101C35] dark:text-white mb-1.5">
                      Required Implementation Resources
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                      {selectedInnovation.requiredResources}
                    </p>
                  </div>
                )}
              </div>

              {/* 9-Stage Pathway Progress */}
              <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white">
                    Development Pathway Status
                  </h3>
                  <span className="font-mono text-xs text-[#9A6B00] dark:text-[#E3AD36] font-semibold tabular-nums">
                    Stage {selectedInnovation.developmentPhase} of 9
                  </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
                  {DEVELOPMENT_PHASES.map((p) => {
                    const reached = p.index <= selectedInnovation.developmentPhase;
                    return (
                      <div
                        key={p.index}
                        className={`p-2.5 rounded-lg border text-[11px] leading-snug ${
                          reached
                            ? 'bg-[#16845B]/10 dark:bg-[#16845B]/20 border-[#16845B]/40 text-[#16845B] dark:text-[#22C58B] font-semibold'
                            : 'bg-[#F5F7FA] dark:bg-[#0B1324] border-slate-200 dark:border-[#24385E] text-[#64748B] dark:text-slate-400'
                        }`}
                      >
                        <div className="font-mono mb-1">0{p.index}</div>
                        <div>{p.label}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Implementation Milestones */}
              {linkedMilestones.length > 0 && (
                <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6 space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-[#101C35] dark:text-white">
                    Verified Implementation Milestones
                  </h3>
                  {linkedMilestones.map((ms) => (
                    <div
                      key={ms.id}
                      className="pt-4 border-t border-slate-100 dark:border-[#24385E] first:pt-0 first:border-t-0"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400 mb-1.5">
                        <span className="font-semibold text-[#172033] dark:text-white">
                          0{ms.stageIndex}. {ms.stageLabel} · {ms.partnerName || 'Internal Team'}
                        </span>
                        <span className="font-mono text-[#16845B] dark:text-[#22C58B] tabular-nums">
                          {ms.beneficiariesReported.toLocaleString()} beneficiaries ·{' '}
                          {ms.implementationStatus}
                        </span>
                      </div>
                      <p className="text-sm text-[#172033] dark:text-slate-200 leading-relaxed">
                        {ms.progressSummary}
                      </p>
                      {ms.testingOutcome && (
                        <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1.5">
                          Testing outcome: {ms.testingOutcome}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Stakeholder Actions */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedInnovation.id;
                    onSelectInnovation(null);
                    onActionInWorkspace('evaluate', id);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-[#172033] dark:text-white bg-white dark:bg-[#101C35] border border-slate-300 dark:border-[#24385E] rounded-lg hover:border-[#174EA6]"
                >
                  Evaluate Submission
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedInnovation.id;
                    onSelectInnovation(null);
                    onActionInWorkspace('development', id);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#174EA6] rounded-lg hover:bg-[#1E5EC5]"
                >
                  Partner / Track Implementation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
