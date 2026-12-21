import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { AppRoute } from '../types/skincare';
import { DEFAULT_CONDITION_SLUG, DEFAULT_INGREDIENT_SLUG } from '../utils/routing';

interface HeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export function Header({ currentRoute, onNavigate }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigateAndClose = (route: AppRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  const isChecker = currentRoute.type === 'checker';
  const isScanner = currentRoute.type === 'scanner';
  const isDirectory = currentRoute.type === 'directory';
  const isMethodology = currentRoute.type === 'eeat' && currentRoute.page === 'methodology';

  return (
    <header className="sticky top-0 z-20 border-b border-[#E5E7E3]/90 bg-[#FAF9F6]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigateAndClose({
              type: 'checker',
              ingredientSlug: DEFAULT_INGREDIENT_SLUG,
              conditionSlug: DEFAULT_CONDITION_SLUG,
            });
          }}
          className="font-editorial text-lg sm:text-xl font-semibold tracking-tight text-[#1A201E] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B4D3E]"
        >
          Skin type checker online
        </a>

        {/* Zone 2: 4 single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-2 text-sm font-medium text-[#525C58]"
        >
          <a
            href={`/is-${DEFAULT_INGREDIENT_SLUG}-safe-for-${DEFAULT_CONDITION_SLUG}`}
            onClick={(e) => {
              e.preventDefault();
              navigateAndClose({
                type: 'checker',
                ingredientSlug: DEFAULT_INGREDIENT_SLUG,
                conditionSlug: DEFAULT_CONDITION_SLUG,
              });
            }}
            className={`rounded-full px-3.5 py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 ${
              isChecker
                ? 'bg-[#EDF5F0] font-semibold text-[#1B4D3E]'
                : 'hover:bg-[#EFEFED] hover:text-[#1A201E]'
            }`}
          >
            Ingredient Checker
          </a>
          <a
            href="/scanner"
            onClick={(e) => {
              e.preventDefault();
              navigateAndClose({ type: 'scanner' });
            }}
            className={`rounded-full px-3.5 py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 ${
              isScanner
                ? 'bg-[#EDF5F0] font-semibold text-[#1B4D3E]'
                : 'hover:bg-[#EFEFED] hover:text-[#1A201E]'
            }`}
          >
            Product Scanner
          </a>
          <a
            href="/directory"
            onClick={(e) => {
              e.preventDefault();
              navigateAndClose({ type: 'directory' });
            }}
            className={`rounded-full px-3.5 py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 ${
              isDirectory
                ? 'bg-[#EDF5F0] font-semibold text-[#1B4D3E]'
                : 'hover:bg-[#EFEFED] hover:text-[#1A201E]'
            }`}
          >
            A–Z Directory
          </a>
          <a
            href="/methodology"
            onClick={(e) => {
              e.preventDefault();
              navigateAndClose({ type: 'eeat', page: 'methodology' });
            }}
            className={`rounded-full px-3.5 py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 ${
              isMethodology
                ? 'bg-[#EDF5F0] font-semibold text-[#1B4D3E]'
                : 'hover:bg-[#EFEFED] hover:text-[#1A201E]'
            }`}
          >
            Methodology
          </a>
        </nav>

        {/* Zone 3: 1 Primary CTA button + mobile menu trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigateAndClose({ type: 'scanner' })}
            className="hidden sm:inline-flex items-center justify-center rounded-full bg-[#1B4D3E] px-4.5 py-2 text-xs font-semibold text-white shadow-[0_2px_8px_-2px_rgba(27,77,62,0.3)] transition-all duration-150 hover:bg-[#153D31] hover:shadow-[0_4px_12px_-2px_rgba(27,77,62,0.35)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
          >
            Scan INCI List
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DCE0DC] bg-white text-[#1A201E] shadow-xs transition-colors hover:border-[#1B4D3E] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E5E7E3] bg-white px-4 py-3 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() =>
                navigateAndClose({
                  type: 'checker',
                  ingredientSlug: DEFAULT_INGREDIENT_SLUG,
                  conditionSlug: DEFAULT_CONDITION_SLUG,
                })
              }
              className="rounded-2xl px-3.5 py-2.5 text-left text-sm font-medium text-[#1A201E] transition-colors hover:bg-[#F3F4F2]"
            >
              Ingredient Checker
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose({ type: 'scanner' })}
              className="rounded-2xl px-3.5 py-2.5 text-left text-sm font-medium text-[#1A201E] transition-colors hover:bg-[#F3F4F2]"
            >
              Product INCI Scanner
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose({ type: 'directory' })}
              className="rounded-2xl px-3.5 py-2.5 text-left text-sm font-medium text-[#1A201E] transition-colors hover:bg-[#F3F4F2]"
            >
              A–Z Directory
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose({ type: 'eeat', page: 'methodology' })}
              className="rounded-2xl px-3.5 py-2.5 text-left text-sm font-medium text-[#1A201E] transition-colors hover:bg-[#F3F4F2]"
            >
              Methodology &amp; Evidence
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
