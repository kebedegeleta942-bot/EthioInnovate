import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import type { KnowledgeResource } from '../types/ethioinnovate';

export function ResourcesView() {
  const { resources } = usePlatform();
  const [search, setSearch] = useState('');
  const [selectedResource, setSelectedResource] = useState<KnowledgeResource | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return resources;
    return resources.filter((r) =>
      `${r.title} ${r.resourceType} ${r.category} ${r.summary} ${r.publisher}`
        .toLowerCase()
        .includes(q)
    );
  }, [resources, search]);

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-12">
      <div className="border-b border-slate-200 dark:border-[#24385E] pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#174EA6] dark:text-[#00A6C8] mb-2">
            Module 08 · Knowledge & Resources
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#101C35] dark:text-white mb-2">
            Innovation Guidelines & Reference Library
          </h1>
          <p className="text-base text-[#64748B] dark:text-slate-300 max-w-2xl">
            Shared national standards, evaluation frameworks, intellectual property guidance, and
            ecosystem integration notes for Ethiopian innovators and partner institutions.
          </p>
        </div>

        <div className="w-full md:w-80 relative">
          <Search
            className="w-4 h-4 text-[#64748B] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guidelines & policies..."
            aria-label="Search knowledge resources"
            className="w-full pl-10 pr-4 py-2 text-sm bg-white dark:bg-[#101C35] text-[#172033] dark:text-slate-100 border border-slate-200 dark:border-[#24385E] rounded-lg focus:outline-none focus:border-[#174EA6] dark:focus:border-[#00A6C8]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filtered.map((res) => (
          <article
            key={res.id}
            onClick={() => setSelectedResource(res)}
            className="cursor-pointer bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-6 flex flex-col justify-between hover:border-[#174EA6] dark:hover:border-[#00A6C8] transition-colors"
          >
            <div>
              <p className="text-xs text-[#174EA6] dark:text-[#00A6C8] font-medium mb-2">
                {res.resourceType} · {res.category}
              </p>
              <h2 className="font-serif text-xl font-semibold text-[#101C35] dark:text-white leading-snug mb-3">
                {res.title}
              </h2>
              <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed mb-6">
                {res.summary}
              </p>
            </div>
            <div className="pt-4 border-t border-slate-100 dark:border-[#24385E] flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400">
              <span>{res.publisher}</span>
              <span className="font-mono text-[#174EA6] dark:text-[#00A6C8] font-semibold">
                Read Document
              </span>
            </div>
          </article>
        ))}
      </div>

      {selectedResource && (
        <div
          className="fixed inset-0 z-50 bg-[#101C35]/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={selectedResource.title}
        >
          <div className="bg-[#F5F7FA] dark:bg-[#0B1324] border border-slate-300 dark:border-[#24385E] rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-[#101C35] border-b border-slate-200 dark:border-[#24385E] px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#174EA6] dark:text-[#00A6C8]">
                  {selectedResource.resourceType} · {selectedResource.publishedDate}
                </p>
                <h2 className="font-serif text-xl font-semibold text-[#101C35] dark:text-white">
                  {selectedResource.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedResource(null)}
                aria-label="Close document"
                className="p-2 rounded-lg border border-slate-200 dark:border-[#24385E] text-[#64748B] dark:text-slate-300 hover:text-[#172033] dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Published by {selectedResource.publisher} · {selectedResource.category}
              </p>
              <p className="text-base font-medium text-[#172033] dark:text-white leading-relaxed">
                {selectedResource.summary}
              </p>
              <div className="pt-4 border-t border-slate-200 dark:border-[#24385E] text-sm text-[#172033] dark:text-slate-200 leading-relaxed whitespace-pre-line">
                {selectedResource.content || selectedResource.summary}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
