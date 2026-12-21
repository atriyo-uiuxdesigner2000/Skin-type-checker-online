import { Check, Copy, Download, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CONDITION_LIST } from '../data/conditions';
import { ALL_INGREDIENTS } from '../data/ingredients';
import { AppRoute, IngredientCategory } from '../types/skincare';
import { buildCheckerPath } from '../utils/routing';
import { generateSitemapXml } from '../utils/seo';
import { VerdictBadge } from './VerdictBadge';

interface DirectoryViewProps {
  onNavigate: (route: AppRoute) => void;
}

const CATEGORIES: ('All' | IngredientCategory)[] = [
  'All',
  'Oils & Emollients',
  'Actives & Acids',
  'Alcohols & Solvents',
  'Hydrators & Soothers',
  'Preservatives & pH Adjusters',
  'Fragrance & Essential Oils',
  'UV Filters',
  'Surfactants & Clays',
];

export function DirectoryView({ onNavigate }: DirectoryViewProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | IngredientCategory>('All');
  const [copiedSitemap, setCopiedSitemap] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_INGREDIENTS.filter((ing) => {
      const catMatch = selectedCategory === 'All' || ing.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        ing.displayName.toLowerCase().includes(q) ||
        ing.inciName.toLowerCase().includes(q) ||
        ing.aliases.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [query, selectedCategory]);

  const totalPseoPages = ALL_INGREDIENTS.length * CONDITION_LIST.length;

  const handleCopySitemap = async () => {
    const xml = generateSitemapXml(window.location.origin);
    try {
      await navigator.clipboard.writeText(xml);
      setCopiedSitemap(true);
      setTimeout(() => setCopiedSitemap(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownloadSitemap = () => {
    const xml = generateSitemapXml(window.location.origin);
    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sitemap.xml';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="rounded-2xl border border-[#DCE0DC] bg-white p-5 sm:p-7">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-editorial headline-balance text-2xl font-semibold text-[#1A201E] sm:text-3xl">
              Ingredient Directory (A–Z)
            </h1>
            <p className="mt-1.5 text-sm text-[#525C58]">
              <span className="font-mono font-semibold tabular-nums text-[#1A201E]">
                {ALL_INGREDIENTS.length}
              </span>{' '}
              ingredients ·{' '}
              <span className="font-mono font-semibold tabular-nums text-[#1A201E]">
                {CONDITION_LIST.length}
              </span>{' '}
              conditions ·{' '}
              <span className="font-mono font-semibold tabular-nums text-[#1B4D3E]">
                {totalPseoPages}
              </span>{' '}
              pages
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopySitemap}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4D8D4] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#1A201E] hover:border-[#1B4D3E]"
            >
              {copiedSitemap ? (
                <Check className="h-3.5 w-3.5 text-[#165B3D]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copiedSitemap ? 'Copied XML' : 'Copy sitemap.xml'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSitemap}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4D3E] px-3 py-2 text-xs font-semibold text-white hover:bg-[#153D31]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export sitemap.xml</span>
            </button>
          </div>
        </div>

        {/* Search & Category Filter */}
        <div className="mt-6 space-y-3">
          <div className="flex items-center gap-2 rounded-xl border border-[#D4D8D4] bg-[#FAF9F6] px-3.5 py-2.5 focus-within:border-[#1B4D3E] focus-within:bg-white">
            <Search className="h-4 w-4 shrink-0 text-[#525C58]" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, INCI, or alias..."
              aria-label="Search ingredient directory"
              className="w-full bg-transparent text-sm text-[#1A201E] placeholder-[#6B7571] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#1B4D3E] bg-[#1B4D3E] text-white'
                      : 'border-[#E5E7E3] bg-white text-[#525C58] hover:border-[#1B4D3E]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Directory Grid */}
      <div className="mt-6 space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E7E3] bg-white p-8 text-center text-sm text-[#525C58]">
            No ingredients matched &ldquo;{query}&rdquo; in this category.
          </div>
        ) : (
          filtered.map((ing) => (
            <div
              key={ing.slug}
              className="rounded-2xl border border-[#E5E7E3] bg-white p-4 sm:p-5"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-editorial text-lg font-semibold text-[#1A201E]">
                    {ing.displayName}
                  </h2>
                  <p className="text-xs text-[#525C58]">
                    <span className="font-mono text-[#1B4D3E]">INCI: {ing.inciName}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{ing.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono tabular-nums">
                      Comedogenic: {ing.comedogenicScore ?? 'N/A'}/5
                    </span>
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {CONDITION_LIST.map((cond) => {
                  const v = ing.conditions[cond.slug].verdict;
                  return (
                    <a
                      key={cond.slug}
                      href={buildCheckerPath(ing.slug, cond.slug)}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate({
                          type: 'checker',
                          ingredientSlug: ing.slug,
                          conditionSlug: cond.slug,
                        });
                      }}
                      className="flex flex-col items-start gap-1.5 rounded-xl border border-[#E5E7E3] bg-[#FAF9F6] p-2.5 transition-colors hover:border-[#1B4D3E] hover:bg-white"
                    >
                      <span className="text-xs font-semibold text-[#1A201E]">
                        {cond.shortLabel}
                      </span>
                      <VerdictBadge verdict={v} compact />
                    </a>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
