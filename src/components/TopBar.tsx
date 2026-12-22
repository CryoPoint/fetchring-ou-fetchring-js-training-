import React from 'react';

export type AppSection =
  | 'camp'
  | 'guided'
  | 'fullfree'
  | 'debug'
  | 'miniprojects'
  | 'glossary';

interface TopBarProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  onStartNextRound: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onNavigate,
  onStartNextRound,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#F7F7F5]/95 backdrop-blur-sm border-b border-[#E4E4DF]">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-8 px-4 sm:px-6 py-3.5">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('camp')}
          className="font-display-heading text-2xl font-bold tracking-tight text-[#141413] whitespace-nowrap shrink-0 cursor-pointer"
        >
          FetchRing
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-zinc-600">
          <button
            type="button"
            onClick={() => onNavigate('camp')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-[#141413] ${
              activeSection === 'camp'
                ? 'text-[#141413] underline underline-offset-8 decoration-[#B91C1C] decoration-2'
                : ''
            }`}
          >
            Programme
          </button>
          <button
            type="button"
            onClick={() => onNavigate('guided')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-[#141413] ${
              activeSection === 'guided'
                ? 'text-[#141413] underline underline-offset-8 decoration-[#B91C1C] decoration-2'
                : ''
            }`}
          >
            HTML→JS
          </button>
          <button
            type="button"
            onClick={() => onNavigate('fullfree')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-[#141413] ${
              activeSection === 'fullfree'
                ? 'text-[#141413] underline underline-offset-8 decoration-[#B91C1C] decoration-2'
                : ''
            }`}
          >
            Projet Complet
          </button>
          <button
            type="button"
            onClick={() => onNavigate('debug')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-[#141413] ${
              activeSection === 'debug'
                ? 'text-[#141413] underline underline-offset-8 decoration-[#B91C1C] decoration-2'
                : ''
            }`}
          >
            Diagnostic
          </button>
          <button
            type="button"
            onClick={() => onNavigate('miniprojects')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-[#141413] ${
              activeSection === 'miniprojects'
                ? 'text-[#141413] underline underline-offset-8 decoration-[#B91C1C] decoration-2'
                : ''
            }`}
          >
            Mini-Projets
          </button>
          <button
            type="button"
            onClick={() => onNavigate('glossary')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-[#141413] ${
              activeSection === 'glossary'
                ? 'text-[#141413] underline underline-offset-8 decoration-[#B91C1C] decoration-2'
                : ''
            }`}
          >
            Exemples
          </button>
        </nav>

        {/* Zone 3: 1 primary CTA action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onStartNextRound}
            className="px-4 py-2 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Entrer sur le Ring
          </button>
        </div>
      </div>

      {/* Mobile/tablet secondary nav row kept compact */}
      <div className="lg:hidden flex items-center justify-between gap-2 overflow-x-auto border-t border-[#E4E4DF] px-3 py-2 text-xs font-medium text-zinc-600">
        <button
          type="button"
          onClick={() => onNavigate('camp')}
          className={`whitespace-nowrap shrink-0 px-2 py-1 ${
            activeSection === 'camp' ? 'text-[#B91C1C] font-semibold' : ''
          }`}
        >
          Programme
        </button>
        <button
          type="button"
          onClick={() => onNavigate('guided')}
          className={`whitespace-nowrap shrink-0 px-2 py-1 ${
            activeSection === 'guided' ? 'text-[#B91C1C] font-semibold' : ''
          }`}
        >
          HTML→JS
        </button>
        <button
          type="button"
          onClick={() => onNavigate('fullfree')}
          className={`whitespace-nowrap shrink-0 px-2 py-1 ${
            activeSection === 'fullfree' ? 'text-[#B91C1C] font-semibold' : ''
          }`}
        >
          Projet Complet
        </button>
        <button
          type="button"
          onClick={() => onNavigate('debug')}
          className={`whitespace-nowrap shrink-0 px-2 py-1 ${
            activeSection === 'debug' ? 'text-[#B91C1C] font-semibold' : ''
          }`}
        >
          Diagnostic
        </button>
        <button
          type="button"
          onClick={() => onNavigate('miniprojects')}
          className={`whitespace-nowrap shrink-0 px-2 py-1 ${
            activeSection === 'miniprojects' ? 'text-[#B91C1C] font-semibold' : ''
          }`}
        >
          Mini-Projets
        </button>
        <button
          type="button"
          onClick={() => onNavigate('glossary')}
          className={`whitespace-nowrap shrink-0 px-2 py-1 ${
            activeSection === 'glossary' ? 'text-[#B91C1C] font-semibold' : ''
          }`}
        >
          Exemples
        </button>
      </div>
    </header>
  );
};
