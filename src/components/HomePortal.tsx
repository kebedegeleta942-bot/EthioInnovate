import { ArrowRight, Moon, Sun } from 'lucide-react';
import { HERO_BANNER_IMAGE } from '../data/seedData';
import { usePlatform } from '../context/PlatformContext';
import { useTheme } from '../context/ThemeContext';
import {
  DEVELOPMENT_PHASES,
  type Challenge,
  type Innovation,
  type PublicTab,
} from '../types/ethioinnovate';
import { MediaFrame } from './MediaFrame';

interface HomePortalProps {
  onNavigate: (view: PublicTab | 'workspace') => void;
  onSelectChallenge: (challenge: Challenge) => void;
  onSelectInnovation: (innovation: Innovation) => void;
  onStartSubmission: (challengeId?: string) => void;
}

export function HomePortal({
  onNavigate,
  onSelectChallenge,
  onSelectInnovation,
  onStartSubmission,
}: HomePortalProps) {
  const { challenges, innovations, milestones } = usePlatform();
  const { theme, toggleTheme } = useTheme();

  const totalBeneficiaries = innovations.reduce(
    (sum, item) => sum + (item.beneficiariesReached || 0),
    0
  );
  const prototypesAndDeployed = innovations.filter((item) =>
    ['Prototype', 'Pilot Testing', 'Implemented'].includes(item.stage)
  ).length;
  const activeRegions = new Set([
    ...challenges.map((c) => c.region),
    ...innovations.map((i) => i.region),
  ]).size;

  const featuredChallenges = challenges.slice(0, 3);
  const featuredInnovations = innovations.slice(0, 4);

  return (
    <div className="bg-[#F5F7FA] dark:bg-[#0B1324]">
      {/* Section 1: Institutional Marquee Hero */}
      <section className="max-w-[1280px] mx-auto px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#174EA6] dark:text-[#00A6C8] mb-4">
                Ethiopia National Innovation Infrastructure
              </p>
              <h1
                className="font-serif font-semibold text-[#101C35] dark:text-white tracking-tight leading-[1.08] mb-6 max-w-xl"
                style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)' }}
              >
                Connecting real-world problems with capable innovators.
              </h1>
              <p className="text-base sm:text-lg text-[#64748B] dark:text-slate-300 leading-relaxed max-w-xl mb-6">
                EthioInnovate unites ministries, universities, industries, and independent
                inventors in one transparent national workflow—from problem publication and
                structured evaluation to prototype development and measurable field impact.
              </p>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <p className="font-mono text-xs tracking-wide text-[#172033] dark:text-slate-300">
                  Discover · Submit · Evaluate · Compete · Develop · Implement
                </p>
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle light and dark theme"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#172033] dark:text-slate-200 bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-lg hover:border-[#174EA6] dark:hover:border-[#00A6C8] transition-colors whitespace-nowrap shrink-0"
                >
                  {theme === 'light' ? (
                    <>
                      <Moon className="w-3.5 h-3.5 text-[#174EA6]" aria-hidden="true" />
                      Dark Mode
                    </>
                  ) : (
                    <>
                      <Sun className="w-3.5 h-3.5 text-[#E3AD36]" aria-hidden="true" />
                      Light Mode
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('challenges')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#174EA6] text-white text-sm font-semibold rounded-lg hover:bg-[#1E5EC5] transition-colors whitespace-nowrap shrink-0"
              >
                Explore National Challenges
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onStartSubmission()}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-[#101C35] text-[#101C35] dark:text-white text-sm font-semibold rounded-lg border border-slate-300 dark:border-[#24385E] hover:border-[#174EA6] dark:hover:border-[#00A6C8] transition-colors whitespace-nowrap shrink-0"
              >
                Submit an Innovation
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <MediaFrame
              src={HERO_BANNER_IMAGE}
              alt="Ethiopian engineers, researchers, and software developers collaborating around prototyping benches in Addis Ababa"
              title="National Innovation Prototyping Hub"
              subtitle="Addis Ababa · Engineering & Research"
              caption="Fig. 1 — Cross-disciplinary engineering and software prototyping teams preparing field solutions."
              aspectClass="aspect-[16/10] lg:h-full"
              className="h-full flex flex-col"
            />
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Verified Impact Strip (Institutional Deep Navy Band) */}
      <section className="bg-[#101C35] text-white border-y border-[#24385E]">
        <div className="max-w-[1280px] mx-auto px-6 py-8 grid grid-cols-2 lg:grid-cols-4 gap-8 divide-y lg:divide-y-0 lg:divide-x divide-[#24385E]">
          <div className="pt-2 lg:pt-0">
            <p className="font-mono text-3xl font-semibold text-[#00A6C8] tabular-nums">
              {challenges.length}
            </p>
            <p className="text-xs font-medium text-slate-300 mt-1">
              Open & Approved National Challenges
            </p>
          </div>
          <div className="pt-4 lg:pt-0 lg:pl-8">
            <p className="font-mono text-3xl font-semibold text-white tabular-nums">
              {innovations.length}
            </p>
            <p className="text-xs font-medium text-slate-300 mt-1">
              Published Innovation Profiles
            </p>
          </div>
          <div className="pt-4 lg:pt-0 lg:pl-8">
            <p className="font-mono text-3xl font-semibold text-[#E3AD36] tabular-nums">
              {prototypesAndDeployed}
            </p>
            <p className="text-xs font-medium text-slate-300 mt-1">
              Prototypes, Pilots & Deployed Solutions
            </p>
          </div>
          <div className="pt-4 lg:pt-0 lg:pl-8">
            <p className="font-mono text-3xl font-semibold text-[#22C58B] tabular-nums">
              {totalBeneficiaries.toLocaleString()}
            </p>
            <p className="text-xs font-medium text-slate-300 mt-1">
              Reported Beneficiaries across {activeRegions} Regions
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: National Challenge Marketplace Preview */}
      <section className="max-w-[1280px] mx-auto px-6 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-[#24385E] pb-6 mb-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#174EA6] dark:text-[#00A6C8] mb-2">
              Module 02 · National Challenge Marketplace
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#101C35] dark:text-white">
              Urgent problems open for technological solutions
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('challenges')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174EA6] dark:text-[#00A6C8] hover:underline whitespace-nowrap shrink-0"
          >
            View all challenges
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredChallenges.map((ch) => (
            <article
              key={ch.id}
              className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6 flex flex-col justify-between hover:border-[#174EA6] dark:hover:border-[#00A6C8] transition-colors"
            >
              <div>
                <p className="text-xs font-medium text-[#174EA6] dark:text-[#00A6C8] mb-3">
                  {ch.category} · {ch.region}
                </p>
                <h3 className="font-serif text-xl font-semibold text-[#172033] dark:text-white leading-snug mb-3">
                  {ch.title}
                </h3>
                <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed line-clamp-3 mb-5">
                  {ch.problemDescription}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-[#24385E] space-y-3">
                <div className="text-xs text-[#64748B] dark:text-slate-300">
                  <span className="font-semibold text-[#172033] dark:text-slate-100">
                    {ch.organizationName}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                    Deadline {ch.deadline}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectChallenge(ch)}
                    className="text-xs font-semibold text-[#174EA6] dark:text-[#00A6C8] hover:underline whitespace-nowrap shrink-0"
                  >
                    Read Brief
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 3: Featured Innovations Showcase */}
      <section className="border-t border-slate-200 dark:border-[#24385E] bg-white dark:bg-[#101C35]/50">
        <div className="max-w-[1280px] mx-auto px-6 py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-[#24385E] pb-6 mb-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#16845B] dark:text-[#22C58B] mb-2">
                Module 01 · Public Innovation Directory
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#101C35] dark:text-white">
                Validated prototypes and implemented solutions
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('directory')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174EA6] dark:text-[#00A6C8] hover:underline whitespace-nowrap shrink-0"
            >
              Browse full directory
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {featuredInnovations.map((inn) => {
              const isHighlighted =
                inn.status === 'selected' || inn.status === 'implemented';
              return (
                <article
                  key={inn.id}
                  onClick={() => onSelectInnovation(inn)}
                  className="group cursor-pointer bg-[#F5F7FA] dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl overflow-hidden flex flex-col hover:border-[#174EA6] dark:hover:border-[#00A6C8] transition-colors"
                >
                  <MediaFrame
                    src={inn.imageUrl}
                    alt={inn.title}
                    title={inn.title}
                    subtitle={`${inn.category} · ${inn.region}`}
                    aspectClass="aspect-[16/10]"
                  />
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 mb-2">
                        {inn.category} ·{' '}
                        <span
                          className={
                            isHighlighted
                              ? 'font-semibold text-[#9A6B00] dark:text-[#E3AD36]'
                              : 'font-semibold text-[#16845B] dark:text-[#22C58B]'
                          }
                        >
                          {inn.stage}
                        </span>{' '}
                        · {inn.region}
                      </p>
                      <h3 className="font-serif text-2xl font-semibold text-[#172033] dark:text-white group-hover:text-[#174EA6] dark:group-hover:text-[#00A6C8] transition-colors mb-2.5">
                        {inn.title}
                      </h3>
                      <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed line-clamp-2 mb-5">
                        {inn.executiveSummary}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-slate-200 dark:border-[#24385E] flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400">
                      <span>
                        {inn.authorName} · {inn.institution}
                      </span>
                      <span className="font-mono tabular-nums text-[#16845B] dark:text-[#22C58B] font-semibold">
                        {inn.beneficiariesReached > 0
                          ? `${inn.beneficiariesReached.toLocaleString()} reached`
                          : `Phase ${inn.developmentPhase}/9`}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: 9-Stage Development & Implementation Pathway */}
      <section className="max-w-[1280px] mx-auto px-6 py-16 lg:py-20">
        <div className="max-w-2xl mb-10">
          <p className="font-mono text-xs uppercase tracking-widest text-[#9A6B00] dark:text-[#E3AD36] mb-2">
            Modules 06 & 07 · From Submission to Implementation
          </p>
          <h2 className="font-serif text-3xl font-semibold text-[#101C35] dark:text-white mb-3">
            A structured pathway beyond competitions
          </h2>
          <p className="text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
            Promising Ethiopian innovations often stall after initial recognition. EthioInnovate
            tracks every selected solution across nine transparent stages with assigned testing
            partners, milestone evidence, and reported societal outcomes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-9 border border-slate-200 dark:border-[#24385E] rounded-xl bg-white dark:bg-[#101C35] divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-[#24385E] overflow-hidden">
          {DEVELOPMENT_PHASES.map((phase) => {
            const isHighlight = phase.index === 1 || phase.index === 9;
            return (
              <div key={phase.index} className="p-4 flex flex-col justify-between">
                <span
                  className={`font-mono text-xs font-semibold tabular-nums mb-3 ${
                    isHighlight
                      ? 'text-[#9A6B00] dark:text-[#E3AD36]'
                      : phase.index >= 7
                        ? 'text-[#16845B] dark:text-[#22C58B]'
                        : 'text-[#174EA6] dark:text-[#00A6C8]'
                  }`}
                >
                  0{phase.index}.
                </span>
                <p className="text-xs font-semibold text-[#172033] dark:text-slate-100 leading-snug">
                  {phase.label}
                </p>
              </div>
            );
          })}
        </div>

        {milestones.length > 0 && (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-200 dark:border-[#24385E]">
            <p className="text-sm text-[#64748B] dark:text-slate-300">
              Currently tracking{' '}
              <span className="font-mono font-semibold text-[#172033] dark:text-white tabular-nums">
                {milestones.length}
              </span>{' '}
              verified implementation milestones with regional bureaus and research labs.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('impact')}
              className="text-sm font-semibold text-[#174EA6] dark:text-[#00A6C8] hover:underline whitespace-nowrap shrink-0"
            >
              Inspect National Impact Ledger
            </button>
          </div>
        )}
      </section>

      {/* Section 5: Complementary Ecosystem Integration (HETRIIL Alignment) */}
      <section className="border-t border-slate-200 dark:border-[#24385E] bg-white dark:bg-[#101C35]">
        <div className="max-w-[1280px] mx-auto px-6 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-widest text-[#174EA6] dark:text-[#00A6C8] mb-2">
              Ecosystem Collaboration
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#101C35] dark:text-white leading-tight">
              Built to complement Ethiopia’s universities, TVETs, and research networks
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-4 text-sm sm:text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
            <p>
              EthioInnovate operates as a complementary national challenge and implementation
              workflow rather than replacing existing institutions. Through potential institutional
              collaboration with networks such as HETRIIL (Higher Education, Research, TVET, and
              Industry Linkage), university research teams and vocational workshops can connect
              directly with published national challenges.
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Official integrations, data-sharing arrangements, and laboratory referral APIs are
              established strictly through formal institutional agreements.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('resources')}
                className="text-sm font-semibold text-[#174EA6] dark:text-[#00A6C8] hover:underline"
              >
                Read Ecosystem Integration Policy Note
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
