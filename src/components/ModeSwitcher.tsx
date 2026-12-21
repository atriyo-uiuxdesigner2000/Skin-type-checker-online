import { FlaskConical, ListChecks } from 'lucide-react';

interface ModeSwitcherProps {
  activeMode: 'checker' | 'scanner';
  onSwitchMode: (mode: 'checker' | 'scanner') => void;
}

export function ModeSwitcher({ activeMode, onSwitchMode }: ModeSwitcherProps) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div
        role="tablist"
        aria-label="Tool mode"
        className="inline-flex w-full sm:w-auto items-center gap-1 rounded-full border border-[#DCE0DC] bg-[#F1F3F0] p-1.5 shadow-[inset_0_1px_2px_rgba(26,32,30,0.03)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'checker'}
          onClick={() => onSwitchMode('checker')}
          className={`flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 ${
            activeMode === 'checker'
              ? 'bg-white text-[#1A201E] shadow-[0_1px_4px_rgba(26,32,30,0.08)]'
              : 'text-[#525C58] hover:text-[#1A201E]'
          }`}
        >
          <FlaskConical className="h-4 w-4 text-[#1B4D3E]" aria-hidden="true" />
          <span>Single Ingredient Checker</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'scanner'}
          onClick={() => onSwitchMode('scanner')}
          className={`flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 ${
            activeMode === 'scanner'
              ? 'bg-white text-[#1A201E] shadow-[0_1px_4px_rgba(26,32,30,0.08)]'
              : 'text-[#525C58] hover:text-[#1A201E]'
          }`}
        >
          <ListChecks className="h-4 w-4 text-[#1B4D3E]" aria-hidden="true" />
          <span>Paste Full Ingredients</span>
        </button>
      </div>

      <p className="text-xs text-[#525C58]">
        Free clinical reference · No login required
      </p>
    </div>
  );
}
