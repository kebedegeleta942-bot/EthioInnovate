import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PublicTab } from '../types/ethioinnovate';
import { usePlatform } from '../context/PlatformContext';

interface TopNavProps {
  activeView: PublicTab | 'workspace';
  onNavigate: (view: PublicTab | 'workspace') => void;
}

const NAV_ITEMS: { id: PublicTab; label: string }[] = [
  { id: 'directory', label: 'Directory' },
  { id: 'challenges', label: 'Challenges' },
  { id: 'programs', label: 'Programs' },
  { id: 'impact', label: 'Impact' },
  { id: 'resources', label: 'Resources' },
];

export function TopNav({ activeView, onNavigate }: TopNavProps) {
  const { user, signInWithGoogle } = usePlatform();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handlePrimaryAction = () => {
    if (user) {
      onNavigate('workspace');
    } else {
      void signInWithGoogle();
    }
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#101C35]/95 backdrop-blur-sm border-b border-slate-200 dark:border-[#24385E]">
      <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => {
            onNavigate('home');
            setMobileOpen(false);
          }}
          className="font-serif text-xl font-semibold tracking-tight text-[#101C35] dark:text-white hover:text-[#174EA6] dark:hover:text-[#00A6C8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#174EA6]"
        >
          EthioInnovate
        </button>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#64748B] dark:text-slate-300"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#174EA6] ${
                  isActive
                    ? 'text-[#101C35] dark:text-white font-semibold'
                    : 'text-[#64748B] dark:text-slate-300 hover:text-[#172033] dark:hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#174EA6] dark:bg-[#00A6C8]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#174EA6] rounded-lg hover:bg-[#1E5EC5] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174EA6]"
          >
            {user ? 'Workspace' : 'Sign In'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2 text-[#172033] dark:text-slate-200 hover:text-[#174EA6] rounded-lg border border-slate-200 dark:border-[#24385E]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-[#24385E] bg-white dark:bg-[#101C35] px-6 py-4 space-y-2">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                setMobileOpen(false);
              }}
              className={`block w-full text-left py-2.5 text-sm font-medium border-b border-slate-100 dark:border-[#24385E] ${
                activeView === item.id
                  ? 'text-[#174EA6] dark:text-[#00A6C8] font-semibold'
                  : 'text-[#172033] dark:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="w-full mt-3 px-4 py-2.5 text-sm font-semibold text-white bg-[#174EA6] rounded-lg hover:bg-[#1E5EC5] transition-colors"
          >
            {user ? 'Open Workspace' : 'Sign In'}
          </button>
        </div>
      )}
    </header>
  );
}
