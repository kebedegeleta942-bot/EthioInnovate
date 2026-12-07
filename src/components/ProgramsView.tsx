import { ArrowRight } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import type { Challenge } from '../types/ethioinnovate';

interface ProgramsViewProps {
  onSelectChallenge: (challenge: Challenge) => void;
  onStartSubmission: () => void;
}

export function ProgramsView({
  onSelectChallenge,
  onStartSubmission,
}: ProgramsViewProps) {
  const { programs, challenges } = usePlatform();

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-12">
      <div className="border-b border-slate-200 dark:border-[#24385E] pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#174EA6] dark:text-[#00A6C8] mb-2">
            Module 05 · Competitions & National Programs
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#101C35] dark:text-white mb-2">
            Structured Innovation Programs
          </h1>
          <p className="text-base text-[#64748B] dark:text-slate-300 max-w-2xl">
            National innovation competitions, university and TVET challenges, and sector-specific
            technology development initiatives coordinated across Ethiopia.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartSubmission}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#174EA6] text-white text-xs font-semibold rounded-lg hover:bg-[#1E5EC5] whitespace-nowrap shrink-0"
        >
          Submit Program Entry
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-6">
        {programs.map((prog) => {
          const linkedChallenges = challenges.filter((c) => c.programId === prog.id);
          return (
            <article
              key={prog.id}
              className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-3">
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {prog.programType} ·{' '}
                    <span className="font-semibold text-[#16845B] dark:text-[#22C58B] capitalize">
                      {prog.status}
                    </span>
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#101C35] dark:text-white">
                    {prog.title}
                  </h2>
                  <p className="text-xs font-semibold text-[#174EA6] dark:text-[#00A6C8]">
                    {prog.organizer}
                  </p>
                  <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed pt-1">
                    {prog.description}
                  </p>
                </div>

                <div className="lg:col-span-5 lg:border-l lg:border-slate-100 dark:lg:border-[#24385E] lg:pl-8 space-y-4 text-sm">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-wider text-[#9A6B00] dark:text-[#E3AD36] mb-1">
                      Timeline
                    </p>
                    <p className="font-medium text-[#172033] dark:text-white tabular-nums">
                      {prog.timeline}
                    </p>
                  </div>
                  {prog.eligibility && (
                    <div>
                      <p className="text-xs font-mono uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-1">
                        Eligibility
                      </p>
                      <p className="text-[#64748B] dark:text-slate-300">{prog.eligibility}</p>
                    </div>
                  )}
                  {prog.stages && (
                    <div>
                      <p className="text-xs font-mono uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-1">
                        Program Stages
                      </p>
                      <p className="text-[#64748B] dark:text-slate-300">{prog.stages}</p>
                    </div>
                  )}
                </div>
              </div>

              {linkedChallenges.length > 0 && (
                <div className="mt-6 pt-5 border-t border-slate-100 dark:border-[#24385E]">
                  <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400 mb-3">
                    Participating Challenges ({linkedChallenges.length})
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {linkedChallenges.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => onSelectChallenge(ch)}
                        className="text-left p-3.5 rounded-lg border border-slate-200 dark:border-[#24385E] bg-[#F5F7FA] dark:bg-[#0B1324] hover:border-[#174EA6] dark:hover:border-[#00A6C8] transition-colors flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-xs text-[#64748B] dark:text-slate-400">{ch.category}</p>
                          <p className="text-sm font-semibold text-[#172033] dark:text-white line-clamp-1">
                            {ch.title}
                          </p>
                        </div>
                        <span className="font-mono text-xs text-[#174EA6] dark:text-[#00A6C8] font-semibold shrink-0">
                          View
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
