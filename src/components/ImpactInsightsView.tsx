import { useMemo } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { formatShortDate } from '../lib/validation';

export function ImpactInsightsView() {
  const { challenges, innovations, milestones, programs } = usePlatform();

  const metrics = useMemo(() => {
    const selectedOrActive = innovations.filter((i) =>
      ['selected', 'in_development', 'implemented'].includes(i.status)
    ).length;
    const prototypes = innovations.filter((i) =>
      ['Prototype', 'Pilot Testing', 'Implemented'].includes(i.stage)
    ).length;
    const implemented = innovations.filter(
      (i) => i.status === 'implemented' || i.stage === 'Implemented'
    ).length;
    const institutions = new Set(
      [
        ...challenges.map((c) => c.organizationName),
        ...innovations.map((i) => i.institution),
      ].filter(Boolean)
    ).size;
    const totalBeneficiaries = innovations.reduce(
      (sum, item) => sum + (item.beneficiariesReached || 0),
      0
    );

    const byCategory = new Map<string, number>();
    for (const inn of innovations) {
      byCategory.set(inn.category, (byCategory.get(inn.category) ?? 0) + 1);
    }

    const byRegion = new Map<string, number>();
    for (const inn of innovations) {
      byRegion.set(inn.region, (byRegion.get(inn.region) ?? 0) + 1);
    }
    for (const ch of challenges) {
      byRegion.set(ch.region, (byRegion.get(ch.region) ?? 0) + 1);
    }

    return {
      selectedOrActive,
      prototypes,
      implemented,
      institutions,
      totalBeneficiaries,
      categories: Array.from(byCategory.entries()).sort((a, b) => b[1] - a[1]),
      regions: Array.from(byRegion.entries()).sort((a, b) => b[1] - a[1]),
    };
  }, [challenges, innovations]);

  const innovationById = useMemo(() => {
    const map = new Map<string, string>();
    for (const inn of innovations) {
      map.set(inn.id, inn.title);
    }
    return map;
  }, [innovations]);

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-12 space-y-12">
      <div className="border-b border-slate-200 dark:border-[#24385E] pb-6">
        <p className="font-mono text-xs uppercase tracking-widest text-[#174EA6] dark:text-[#00A6C8] mb-2">
          Modules 07 & 09 · Implementation Tracking & National Insights
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#101C35] dark:text-white mb-2">
          National Innovation Impact & Analytics
        </h1>
        <p className="text-base text-[#64748B] dark:text-slate-300 max-w-2xl">
          Verified platform indicators tracking problem-to-solution progression, regional
          participation, institutional involvement, and reported community beneficiaries.
        </p>
      </div>

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-5">
          <p className="text-xs text-[#64748B] dark:text-slate-400 mb-2">Published Challenges</p>
          <p className="font-mono text-2xl font-semibold text-[#174EA6] dark:text-[#00A6C8] tabular-nums">
            {challenges.length}
          </p>
        </div>
        <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-5">
          <p className="text-xs text-[#64748B] dark:text-slate-400 mb-2">Submitted Innovations</p>
          <p className="font-mono text-2xl font-semibold text-[#101C35] dark:text-white tabular-nums">
            {innovations.length}
          </p>
        </div>
        <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-5">
          <p className="text-xs text-[#64748B] dark:text-slate-400 mb-2">Selected & Active</p>
          <p className="font-mono text-2xl font-semibold text-[#9A6B00] dark:text-[#E3AD36] tabular-nums">
            {metrics.selectedOrActive}
          </p>
        </div>
        <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-5">
          <p className="text-xs text-[#64748B] dark:text-slate-400 mb-2">Prototypes & Pilots</p>
          <p className="font-mono text-2xl font-semibold text-[#00A6C8] tabular-nums">
            {metrics.prototypes}
          </p>
        </div>
        <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-5">
          <p className="text-xs text-[#64748B] dark:text-slate-400 mb-2">Participating Institutions</p>
          <p className="font-mono text-2xl font-semibold text-[#101C35] dark:text-white tabular-nums">
            {metrics.institutions}
          </p>
        </div>
        <div className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-5">
          <p className="text-xs text-[#64748B] dark:text-slate-400 mb-2">Reported Beneficiaries</p>
          <p className="font-mono text-2xl font-semibold text-[#16845B] dark:text-[#22C58B] tabular-nums">
            {metrics.totalBeneficiaries.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Distribution Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6">
          <h2 className="font-serif text-xl font-semibold text-[#101C35] dark:text-white mb-1">
            Sector Distribution
          </h2>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mb-6">
            Active innovation records grouped by national category
          </p>
          <div className="space-y-4">
            {metrics.categories.map(([cat, count]) => {
              const pct = Math.round((count / Math.max(innovations.length, 1)) * 100);
              return (
                <div key={cat}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-[#172033] dark:text-slate-100">{cat}</span>
                    <span className="font-mono text-[#174EA6] dark:text-[#00A6C8] tabular-nums">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-[#0B1324] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#174EA6] to-[#00A6C8]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6">
          <h2 className="font-serif text-xl font-semibold text-[#101C35] dark:text-white mb-1">
            Regional Participation
          </h2>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mb-6">
            Combined challenges and innovations across Ethiopian regions ({programs.length}{' '}
            active national programs)
          </p>
          <div className="space-y-4">
            {metrics.regions.map(([reg, count]) => {
              const totalRecords = innovations.length + challenges.length;
              const pct = Math.round((count / Math.max(totalRecords, 1)) * 100);
              return (
                <div key={reg}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-[#172033] dark:text-slate-100">{reg}</span>
                    <span className="font-mono text-[#16845B] dark:text-[#22C58B] tabular-nums">
                      {count} records ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-[#0B1324] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#16845B] to-[#E3AD36]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Implementation Milestones Ledger */}
      <section className="bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-[#24385E] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#101C35] dark:text-white">
              Implementation Tracking Ledger
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
              Post-selection milestones, assigned partners, testing outcomes, and verified beneficiaries
            </p>
          </div>
          <span className="font-mono text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
            {milestones.length} documented milestones
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#24385E] bg-[#F5F7FA] dark:bg-[#0B1324] text-xs font-mono text-[#64748B] dark:text-slate-400">
                <th className="py-3 px-6 font-medium">Innovation</th>
                <th className="py-3 px-4 font-medium">Stage</th>
                <th className="py-3 px-4 font-medium">Implementation Partner</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Beneficiaries</th>
                <th className="py-3 px-6 font-medium text-right">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#24385E]">
              {milestones.map((ms) => (
                <tr key={ms.id} className="hover:bg-slate-50/70 dark:hover:bg-[#162442]">
                  <td className="py-3.5 px-6">
                    <p className="font-semibold text-[#172033] dark:text-white">
                      {innovationById.get(ms.innovationId) ?? ms.innovationId}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 line-clamp-1 mt-0.5">
                      {ms.progressSummary}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#172033] dark:text-slate-200 whitespace-nowrap">
                    0{ms.stageIndex}. {ms.stageLabel}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#172033] dark:text-slate-200">
                    {ms.partnerName || 'Lead Team'}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-semibold text-[#16845B] dark:text-[#22C58B] capitalize whitespace-nowrap">
                    {ms.implementationStatus.replace(/_/g, ' ')}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-right text-[#172033] dark:text-white tabular-nums">
                    {ms.beneficiariesReported.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-6 font-mono text-xs text-right text-[#64748B] dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {formatShortDate(ms.updatedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
