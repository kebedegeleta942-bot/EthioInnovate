import { Moon, Sun } from 'lucide-react';
import type { PublicTab } from '../types/ethioinnovate';
import { useTheme } from '../context/ThemeContext';

interface FooterProps {
  onNavigate: (view: PublicTab | 'workspace') => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { theme, setTheme } = useTheme();

  return (
    <footer className="bg-[#101C35] text-slate-200 border-t border-[#24385E] mt-16">
      <div className="max-w-[1280px] mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-5">
          <p className="font-serif text-lg font-semibold text-white mb-2">
            EthioInnovate
          </p>
          <p className="text-sm text-slate-300 leading-relaxed max-w-md">
            Ethiopia&apos;s National Innovation &amp; Technology Challenge Platform. Connecting
            real-world challenges with capable innovators, transparent evaluation, and
            implementation support.
          </p>
          <div className="mt-5 inline-flex items-center gap-1 p-1 rounded-lg bg-[#0B1324] border border-[#24385E]">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                theme === 'light'
                  ? 'bg-white text-[#101C35] font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              Light Theme
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                theme === 'dark'
                  ? 'bg-[#174EA6] text-white font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              Dark Theme
            </button>
          </div>
        </div>

        <div className="md:col-span-4 space-y-2 text-sm">
          <p className="font-mono text-xs uppercase tracking-wider text-[#00A6C8] mb-3">
            Platform Modules
          </p>
          <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-slate-300">
            <button
              type="button"
              onClick={() => onNavigate('directory')}
              className="text-left hover:text-white transition-colors"
            >
              Innovation Directory
            </button>
            <button
              type="button"
              onClick={() => onNavigate('challenges')}
              className="text-left hover:text-white transition-colors"
            >
              Challenge Marketplace
            </button>
            <button
              type="button"
              onClick={() => onNavigate('programs')}
              className="text-left hover:text-white transition-colors"
            >
              National Programs
            </button>
            <button
              type="button"
              onClick={() => onNavigate('impact')}
              className="text-left hover:text-white transition-colors"
            >
              Impact Ledger
            </button>
            <button
              type="button"
              onClick={() => onNavigate('resources')}
              className="text-left hover:text-white transition-colors"
            >
              Knowledge Center
            </button>
            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="text-left hover:text-white transition-colors"
            >
              Stakeholder Workspace
            </button>
          </div>
        </div>

        <div className="md:col-span-3 text-xs text-slate-300 space-y-2">
          <p className="font-mono uppercase tracking-wider text-[#E3AD36] mb-2">
            Participation Principles
          </p>
          <p className="leading-relaxed">
            Open to independent inventors, students, university labs, TVET centers, startups,
            ministries, NGOs, and industry partners across all regions of Ethiopia.
          </p>
        </div>
      </div>

      <div className="border-t border-[#24385E]">
        <div className="max-w-[1280px] mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <span>EthioInnovate · National Digital Innovation Infrastructure</span>
          <span>Discover · Submit · Evaluate · Compete · Develop · Implement</span>
        </div>
      </div>
    </footer>
  );
}
