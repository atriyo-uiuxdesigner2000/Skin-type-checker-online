import {
  ArrowRight,
  ChevronDown,
  Droplets,
  Info,
  Search,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CONDITION_LIST, CONDITION_MAP } from '../data/conditions';
import {
  ALL_INGREDIENTS,
  INGREDIENT_BY_SLUG,
  POPULAR_QUICK_CHECKS,
} from '../data/ingredients';
import {
  ApplicationType,
  AppRoute,
  ConditionSlug,
  IngredientRecord,
} from '../types/skincare';
import { getEffectiveConditionVerdict } from '../utils/inciParser';
import { buildCheckerPath } from '../utils/routing';
import { getDynamicSeoHeadline, getPairFaqs } from '../utils/seo';
import { VERDICT_STYLES } from '../utils/verdicts';
import { AdSlot } from './AdSlot';
import { ModeSwitcher } from './ModeSwitcher';
import { VerdictBadge } from './VerdictBadge';

interface SingleCheckerViewProps {
  ingredientSlug: string;
  conditionSlug: ConditionSlug;
  onNavigate: (route: AppRoute) => void;
}

const RELATED_HUB_SLUGS = [
  'salicylic-acid',
  'niacinamide',
  'retinol',
  'azelaic-acid',
  'coconut-oil',
  'squalane',
  'alcohol-denat',
  'phenoxyethanol',
  'zinc-oxide',
  'hyaluronic-acid',
];

export function SingleCheckerView({
  ingredientSlug,
  conditionSlug,
  onNavigate,
}: SingleCheckerViewProps) {
  const ingredient: IngredientRecord =
    INGREDIENT_BY_SLUG[ingredientSlug] ?? INGREDIENT_BY_SLUG['salicylic-acid'];
  const conditionMeta = CONDITION_MAP[conditionSlug];
  const evaluation = ingredient.conditions[conditionSlug];

  const [applicationType, setApplicationType] = useState<ApplicationType>('leave-on');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const filteredIngredients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ALL_INGREDIENTS;
    return ALL_INGREDIENTS.filter(
      (item) =>
        item.displayName.toLowerCase().includes(q) ||
        item.inciName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.aliases.some((alias) => alias.toLowerCase().includes(q)),
    );
  }, [searchQuery]);

  const effectiveVerdict = getEffectiveConditionVerdict(
    evaluation.verdict,
    evaluation.rinseOffVerdict,
    applicationType,
  );

  const seoHeadline = getDynamicSeoHeadline(ingredient, conditionSlug);
  const faqs = useMemo(
    () => getPairFaqs(ingredient, conditionSlug),
    [ingredient, conditionSlug],
  );

  const alternativeRecords = useMemo(
    () =>
      evaluation.saferAlternatives
        .map((slug) => INGREDIENT_BY_SLUG[slug])
        .filter((item): item is IngredientRecord => Boolean(item) && item.slug !== ingredient.slug),
    [evaluation.saferAlternatives, ingredient.slug],
  );

  const otherConditions = CONDITION_LIST.filter((c) => c.slug !== conditionSlug);

  const relatedIngredients = useMemo(
    () =>
      RELATED_HUB_SLUGS.filter((slug) => slug !== ingredient.slug)
        .map((slug) => INGREDIENT_BY_SLUG[slug])
        .filter((item): item is IngredientRecord => Boolean(item))
        .slice(0, 8),
    [ingredient.slug],
  );

  const selectPair = (nextIngredientSlug: string, nextConditionSlug: ConditionSlug) => {
    setDropdownOpen(false);
    setSearchQuery('');
    onNavigate({
      type: 'checker',
      ingredientSlug: nextIngredientSlug,
      conditionSlug: nextConditionSlug,
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <ModeSwitcher
        activeMode="checker"
        onSwitchMode={(mode) => {
          if (mode === 'scanner') {
            onNavigate({ type: 'scanner' });
          }
        }}
      />

      {/* Interactive Controls Bar */}
      <section aria-label="Ingredient and condition selector" className="mb-6 space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Searchable Ingredient Dropdown */}
          <div className="relative md:col-span-5" ref={dropdownRef}>
            <label
              htmlFor="ingredient-combobox-btn"
              className="mb-2 block pl-1 text-xs font-semibold tracking-tight text-[#434D49]"
            >
              Ingredient ({ALL_INGREDIENTS.length} entries)
            </label>
            <button
              id="ingredient-combobox-btn"
              type="button"
              aria-expanded={dropdownOpen}
              aria-haspopup="listbox"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="flex w-full items-center justify-between gap-2 rounded-full border border-[#D4D8D4] bg-white px-4 py-2.5 text-left text-sm font-medium text-[#1A201E] shadow-[0_1px_3px_rgba(26,32,30,0.04)] transition-all duration-150 hover:border-[#1B4D3E] hover:shadow-[0_2px_8px_-2px_rgba(27,77,62,0.12)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
            >
              <span className="flex min-w-0 items-center gap-2">
                <Search className="h-4 w-4 shrink-0 text-[#525C58]" aria-hidden="true" />
                <span className="truncate font-semibold">{ingredient.displayName}</span>
                {ingredient.inciName.trim().toLowerCase() !==
                  ingredient.displayName.trim().toLowerCase() && (
                  <span className="hidden sm:inline truncate text-xs text-[#6B7571]">
                    ({ingredient.inciName})
                  </span>
                )}
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 text-[#525C58]" aria-hidden="true" />
            </button>

            {dropdownOpen && (
              <div className="absolute z-30 mt-2 w-full rounded-3xl border border-[#DCE0DC] bg-white p-1.5 shadow-[0_12px_32px_-8px_rgba(26,32,30,0.12)]">
                <div className="p-1.5">
                  <div className="flex items-center gap-2 rounded-full bg-[#F3F4F2] px-3.5 py-2">
                    <Search className="h-4 w-4 text-[#525C58]" aria-hidden="true" />
                    <input
                      type="text"
                      autoFocus
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search ingredient or INCI name..."
                      aria-label="Filter ingredients"
                      className="w-full bg-transparent text-sm text-[#1A201E] placeholder-[#6B7571] focus:outline-none"
                    />
                  </div>
                </div>
                <ul
                  role="listbox"
                  aria-label="Ingredients"
                  className="max-h-72 overflow-y-auto px-1 py-1"
                >
                  {filteredIngredients.length === 0 ? (
                    <li className="px-3.5 py-3 text-xs text-[#525C58]">
                      No exact ingredient match found for &ldquo;{searchQuery}&rdquo;.
                    </li>
                  ) : (
                    filteredIngredients.map((item) => {
                      const active = item.slug === ingredient.slug;
                      const showDistinctInci =
                        item.inciName.trim().toLowerCase() !==
                        item.displayName.trim().toLowerCase();
                      return (
                        <li key={item.slug} role="option" aria-selected={active}>
                          <button
                            type="button"
                            onClick={() => selectPair(item.slug, conditionSlug)}
                            className={`flex w-full items-center justify-between gap-2 rounded-2xl px-3.5 py-2 text-left text-sm transition-colors hover:bg-[#F3F4F2] ${
                              active ? 'bg-[#EDF5F0] font-semibold text-[#1B4D3E]' : 'text-[#1A201E]'
                            }`}
                          >
                            <span className="min-w-0 truncate">{item.displayName}</span>
                            {showDistinctInci && (
                              <span className="shrink-0 text-xs text-[#6B7571]">
                                {item.inciName}
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })
                  )}
                </ul>
              </div>
            )}
          </div>

          {/* 6 Condition Selector Pills */}
          <div className="md:col-span-7">
            <span className="mb-2 block pl-1 text-xs font-semibold tracking-tight text-[#434D49]">
              Skin Condition
            </span>
            <div className="flex flex-wrap gap-2">
              {CONDITION_LIST.map((cond) => {
                const selected = cond.slug === conditionSlug;
                return (
                  <button
                    key={cond.slug}
                    type="button"
                    onClick={() => selectPair(ingredient.slug, cond.slug)}
                    className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 ${
                      selected
                        ? 'border-[#1B4D3E] bg-[#1B4D3E] text-white shadow-[0_2px_8px_-2px_rgba(27,77,62,0.35)]'
                        : 'border-[#DCE0DC] bg-white text-[#333D39] shadow-[0_1px_2px_rgba(26,32,30,0.03)] hover:border-[#1B4D3E]/60 hover:bg-[#FAF9F6] hover:text-[#1B4D3E]'
                    }`}
                  >
                    {cond.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Popular Quick-Check Chips */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="pl-1 font-medium text-[#525C58]">Quick checks:</span>
          {POPULAR_QUICK_CHECKS.map((chip) => {
            const isActive =
              chip.ingredientSlug === ingredient.slug &&
              chip.conditionSlug === conditionSlug;
            return (
              <button
                key={`${chip.ingredientSlug}-${chip.conditionSlug}`}
                type="button"
                onClick={() => selectPair(chip.ingredientSlug, chip.conditionSlug)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-[#1B4D3E]/30 bg-[#EDF5F0] text-[#1B4D3E] shadow-[0_1px_2px_rgba(27,77,62,0.08)]'
                    : 'border-[#E2E6E2] bg-white text-[#525C58] hover:border-[#1B4D3E]/40 hover:bg-[#FAF9F6] hover:text-[#1A201E]'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* ABOVE-THE-FOLD NUANCED VERDICT CARD */}
      <article className="rounded-3xl border border-[#DCE0DC] bg-white p-6 sm:p-8 shadow-[0_4px_24px_-6px_rgba(26,32,30,0.06)]">
        {/* Quiet unboxed metadata line */}
        <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#525C58]">
          <span className="font-mono font-medium text-[#1B4D3E]">
            INCI: {ingredient.inciName}
          </span>
          <span aria-hidden="true">·</span>
          <span>{ingredient.category}</span>
          <span aria-hidden="true">·</span>
          <span>{ingredient.function}</span>
        </div>

        {/* Dynamic SEO Headline + Verdict Pill */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <h1 className="font-editorial headline-balance text-2xl font-semibold tracking-tight text-[#1A201E] sm:text-3xl">
              {seoHeadline}
            </h1>
            <p className="mt-2.5 max-w-2xl text-base leading-relaxed text-[#333D39]">
              {evaluation.takeaway}
            </p>
          </div>
          <div className="shrink-0 pt-0.5">
            <VerdictBadge verdict={effectiveVerdict} />
          </div>
        </div>

        {/* Interactive Rinse-Off vs Leave-On Toggle & Guidance */}
        <div className="mt-6 rounded-2xl border border-[#E5E7E3] bg-[#FAF9F6] p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1A201E]">
              <Droplets className="h-4 w-4 text-[#1B4D3E]" aria-hidden="true" />
              <span>Product Format</span>
            </div>

            <div
              role="group"
              aria-label="Application format"
              className="inline-flex rounded-full border border-[#DCE0DC] bg-white p-1 shadow-[0_1px_2px_rgba(26,32,30,0.03)]"
            >
              <button
                type="button"
                onClick={() => setApplicationType('leave-on')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 ${
                  applicationType === 'leave-on'
                    ? 'bg-[#1B4D3E] text-white shadow-xs'
                    : 'text-[#525C58] hover:text-[#1A201E]'
                }`}
              >
                Leave-On (Serum/Cream)
              </button>
              <button
                type="button"
                onClick={() => setApplicationType('rinse-off')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 ${
                  applicationType === 'rinse-off'
                    ? 'bg-[#1B4D3E] text-white shadow-xs'
                    : 'text-[#525C58] hover:text-[#1A201E]'
                }`}
              >
                Rinse-Off (Cleanser)
              </button>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#333D39]">
            <span className="font-semibold text-[#1A201E]">
              {applicationType === 'leave-on' ? 'Leave-On Guidance: ' : 'Rinse-Off Guidance: '}
            </span>
            {applicationType === 'leave-on'
              ? evaluation.leaveOnGuidance
              : evaluation.rinseOffGuidance}
          </p>
        </div>

        {/* SkinCarisma-Style 6-Condition Visual Matrix */}
        <div className="mt-6">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="font-sans text-xs font-semibold tracking-wide text-[#525C58]">
              6-Condition Matrix (Click to switch)
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {CONDITION_LIST.map((cond) => {
              const condVerdict = getEffectiveConditionVerdict(
                ingredient.conditions[cond.slug].verdict,
                ingredient.conditions[cond.slug].rinseOffVerdict,
                applicationType,
              );
              const style = VERDICT_STYLES[condVerdict];
              const isCurrent = cond.slug === conditionSlug;
              return (
                <button
                  key={cond.slug}
                  type="button"
                  onClick={() => selectPair(ingredient.slug, cond.slug)}
                  className={`flex flex-col items-start justify-between rounded-2xl border p-3 text-left transition-all duration-150 ${
                    isCurrent
                      ? 'border-[#1B4D3E] bg-[#FAF9F6] ring-1 ring-[#1B4D3E] shadow-[0_2px_8px_-2px_rgba(27,77,62,0.12)]'
                      : 'border-[#E5E7E3] bg-white hover:border-[#B6C0BC] hover:bg-[#FAF9F6]'
                  }`}
                >
                  <span className="text-xs font-semibold text-[#1A201E]">
                    {cond.shortLabel}
                  </span>
                  <span
                    className={`mt-2 inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${style.bgClass} ${style.textClass}`}
                  >
                    {style.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Key Metadata Strip */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#E5E7E3] pt-5 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#525C58]">
              <span>Comedogenic (0–5)</span>
              <span title={ingredient.comedogenicStudyNote} className="cursor-help text-[#6B7571]">
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-1 font-mono text-base font-semibold tabular-nums text-[#1A201E]">
              {ingredient.comedogenicScore !== null ? `${ingredient.comedogenicScore} / 5` : 'N/A'}
            </p>
            <p className="mt-0.5 text-xs text-[#6B7571]">
              {ingredient.comedogenicScore === 0
                ? 'Non-comedogenic in cosmetic use'
                : 'Rabbit-ear test caveat (see 02)'}
            </p>
          </div>

          <div>
            <span className="text-xs font-medium text-[#525C58]">Safe Limit</span>
            <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#1A201E]">
              {ingredient.safeConcentrationLimit}
            </p>
          </div>

          <div>
            <span className="text-xs font-medium text-[#525C58]">Reviewed</span>
            <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#1A201E]">
              {ingredient.lastReviewed}
            </p>
            <p className="mt-0.5 text-xs text-[#6B7571]">
              {ingredient.evidenceSources.join(' · ')}
            </p>
          </div>
        </div>
      </article>

      <AdSlot slotId="below-verdict" />

      {/* ANTI-THIN-CONTENT EDITORIAL SECTIONS */}
      <div className="mt-8 space-y-6 sm:space-y-7">
        {/* 01. Why & Concentration Matters */}
        <section className="rounded-3xl border border-[#E2E6E2] bg-white p-6 sm:p-8 shadow-[0_2px_14px_-4px_rgba(26,32,30,0.04)]">
          <h2 className="font-editorial text-xl font-semibold text-[#1A201E]">
            01. Why &amp; Concentration Matters
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#333D39]">
            {ingredient.mechanismBullets.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1B4D3E]" aria-hidden="true" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-[#E5E7E3] pt-4 text-sm leading-relaxed text-[#333D39]">
            <span className="font-semibold text-[#1A201E]">
              INCI Position ({conditionMeta.shortLabel}):{' '}
            </span>
            {evaluation.concentrationGuidance}
          </div>
        </section>

        {/* 02. Study Limitations & Myth Check */}
        <section className="rounded-3xl border border-[#E2E6E2] bg-white p-6 sm:p-8 shadow-[0_2px_14px_-4px_rgba(26,32,30,0.04)]">
          <h2 className="font-editorial text-xl font-semibold text-[#1A201E]">
            02. Study Limitations &amp; Myth Check
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#525C58]">
                Study Limits
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#333D39]">
                {ingredient.comedogenicStudyNote} {ingredient.studyLimitationNote}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#525C58]">
                Myth Check
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#333D39]">
                {ingredient.mythContextNote}
              </p>
            </div>
          </div>
        </section>

        {/* 03. Safer Alternatives for [Condition] */}
        {alternativeRecords.length > 0 && (
          <section className="rounded-3xl border border-[#E2E6E2] bg-white p-6 sm:p-8 shadow-[0_2px_14px_-4px_rgba(26,32,30,0.04)]">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-editorial text-xl font-semibold text-[#1A201E]">
                03. Safer Alternatives for {conditionMeta.label}
              </h2>
              <Sparkles className="h-4 w-4 text-[#1B4D3E]" aria-hidden="true" />
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {alternativeRecords.map((alt) => {
                const altEval = alt.conditions[conditionSlug];
                return (
                  <a
                    key={alt.slug}
                    href={buildCheckerPath(alt.slug, conditionSlug)}
                    onClick={(e) => {
                      e.preventDefault();
                      selectPair(alt.slug, conditionSlug);
                    }}
                    className="group flex flex-col justify-between rounded-2xl border border-[#E5E7E3] bg-[#FAF9F6] p-4.5 transition-all duration-150 hover:border-[#1B4D3E] hover:bg-white hover:shadow-[0_4px_14px_-4px_rgba(27,77,62,0.10)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-[#1A201E] group-hover:text-[#1B4D3E]">
                          {alt.displayName}
                        </span>
                        <VerdictBadge verdict={altEval.verdict} compact />
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#525C58]">
                        {altEval.takeaway}
                      </p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#1B4D3E]">
                      <span>View {alt.displayName}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        <AdSlot slotId="mid-sections" />

        {/* 04. Evidence & Sources */}
        <section className="rounded-3xl border border-[#E2E6E2] bg-white p-6 sm:p-8 shadow-[0_2px_14px_-4px_rgba(26,32,30,0.04)]">
          <h2 className="font-editorial text-xl font-semibold text-[#1A201E]">
            04. Evidence &amp; Sources
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#525C58]">
            Based on regulatory limits, toxicology monographs, and dermatology consensus—never fear scores.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-[#1A201E]">
            <span className="text-[#525C58]">Sources:</span>
            {ingredient.evidenceSources.map((src, i) => (
              <span key={src} className="inline-flex items-center gap-2">
                {i > 0 && <span aria-hidden="true" className="text-[#B6C0BC]">·</span>}
                <span className="font-mono">{src}</span>
              </span>
            ))}
            <span aria-hidden="true" className="text-[#B6C0BC]">·</span>
            <span className="text-[#525C58]">Reviewed {ingredient.lastReviewed}</span>
          </div>
          {conditionSlug === 'pregnancy' && (
            <p className="mt-3 rounded-2xl border border-[#E5E7E3] bg-[#FAF9F6] px-4 py-3 text-xs text-[#525C58]">
              Educational reference only—confirm pregnancy and breastfeeding skincare with your OB-GYN or dermatologist.
            </p>
          )}
        </section>

        {/* 05. Frequently Asked Questions */}
        <section className="rounded-3xl border border-[#E2E6E2] bg-white p-6 sm:p-8 shadow-[0_2px_14px_-4px_rgba(26,32,30,0.04)]">
          <h2 className="font-editorial text-xl font-semibold text-[#1A201E]">
            05. Frequently Asked Questions
          </h2>
          <dl className="mt-4 divide-y divide-[#E5E7E3]">
            {faqs.map((faq, idx) => (
              <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                <dt className="text-sm font-semibold text-[#1A201E]">{faq.question}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-[#525C58]">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* INTERNAL LINKING HUB */}
        <section
          aria-label="Related safety checks"
          className="grid grid-cols-1 gap-6 pt-2 md:grid-cols-2"
        >
          {/* Grid 1: Other 5 Conditions for this Ingredient */}
          <div className="rounded-3xl border border-[#E2E6E2] bg-white p-6 shadow-[0_2px_14px_-4px_rgba(26,32,30,0.04)]">
            <h2 className="font-editorial text-lg font-semibold text-[#1A201E]">
              {ingredient.displayName} for Other Conditions
            </h2>
            <ul className="mt-3 divide-y divide-[#E5E7E3]">
              {otherConditions.map((cond) => {
                const v = ingredient.conditions[cond.slug].verdict;
                return (
                  <li key={cond.slug}>
                    <a
                      href={buildCheckerPath(ingredient.slug, cond.slug)}
                      onClick={(e) => {
                        e.preventDefault();
                        selectPair(ingredient.slug, cond.slug);
                      }}
                      className="-mx-2.5 flex items-center justify-between gap-3 rounded-xl px-2.5 py-2.5 text-sm transition-colors hover:bg-[#FAF9F6] hover:text-[#1B4D3E]"
                    >
                      <span className="font-medium text-[#1A201E]">
                        {ingredient.displayName} · {cond.shortLabel}
                      </span>
                      <VerdictBadge verdict={v} compact />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Grid 2: More Ingredients Checked for [Condition] */}
          <div className="rounded-3xl border border-[#E2E6E2] bg-white p-6 shadow-[0_2px_14px_-4px_rgba(26,32,30,0.04)]">
            <h2 className="font-editorial text-lg font-semibold text-[#1A201E]">
              More for {conditionMeta.shortLabel}
            </h2>
            <ul className="mt-3 divide-y divide-[#E5E7E3]">
              {relatedIngredients.map((item) => {
                const v = item.conditions[conditionSlug].verdict;
                return (
                  <li key={item.slug}>
                    <a
                      href={buildCheckerPath(item.slug, conditionSlug)}
                      onClick={(e) => {
                        e.preventDefault();
                        selectPair(item.slug, conditionSlug);
                      }}
                      className="-mx-2.5 flex items-center justify-between gap-3 rounded-xl px-2.5 py-2.5 text-sm transition-colors hover:bg-[#FAF9F6] hover:text-[#1B4D3E]"
                    >
                      <span className="font-medium text-[#1A201E]">
                        {item.displayName}
                      </span>
                      <VerdictBadge verdict={v} compact />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
