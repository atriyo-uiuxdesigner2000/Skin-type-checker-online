import { AppRoute } from '../types/skincare';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-16 rounded-t-3xl border-t border-[#E5E7E3] bg-white shadow-[0_-2px_16px_-6px_rgba(26,32,30,0.04)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-9 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-editorial text-base font-semibold text-[#1A201E]">
            SkinSafeCheck
          </p>
          <p className="mt-1 text-xs text-[#525C58]">
            Free, science-backed skincare ingredient safety checker
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-2 gap-y-2 text-xs font-medium text-[#525C58]">
          <a
            href="/methodology"
            onClick={(e) => {
              e.preventDefault();
              onNavigate({ type: 'eeat', page: 'methodology' });
            }}
            className="rounded-full px-3 py-1.5 transition-colors hover:bg-[#F3F4F2] hover:text-[#1A201E] whitespace-nowrap"
          >
            Methodology &amp; Evidence Standards
          </a>
          <a
            href="/disclaimer"
            onClick={(e) => {
              e.preventDefault();
              onNavigate({ type: 'eeat', page: 'disclaimer' });
            }}
            className="rounded-full px-3 py-1.5 transition-colors hover:bg-[#F3F4F2] hover:text-[#1A201E] whitespace-nowrap"
          >
            Medical &amp; Pregnancy Disclaimer
          </a>
          <a
            href="/directory"
            onClick={(e) => {
              e.preventDefault();
              onNavigate({ type: 'directory' });
            }}
            className="rounded-full px-3 py-1.5 transition-colors hover:bg-[#F3F4F2] hover:text-[#1A201E] whitespace-nowrap"
          >
            A–Z Directory
          </a>
          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              onNavigate({ type: 'eeat', page: 'about' });
            }}
            className="rounded-full px-3 py-1.5 transition-colors hover:bg-[#F3F4F2] hover:text-[#1A201E] whitespace-nowrap"
          >
            About
          </a>
          <a
            href="/privacy"
            onClick={(e) => {
              e.preventDefault();
              onNavigate({ type: 'eeat', page: 'privacy' });
            }}
            className="rounded-full px-3 py-1.5 transition-colors hover:bg-[#F3F4F2] hover:text-[#1A201E] whitespace-nowrap"
          >
            Privacy Policy
          </a>
        </nav>
      </div>
    </footer>
  );
}
