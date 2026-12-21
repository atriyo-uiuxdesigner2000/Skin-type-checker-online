import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Droplets,
  HelpCircle,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { CONDITION_LIST, CONDITION_MAP } from '../data/conditions';
import {
  ApplicationType,
  AppRoute,
  ConditionSlug,
  ScannedIngredientMatch,
} from '../types/skincare';
import { SAMPLE_INCI_PRESETS, scanInciList } from '../utils/inciParser';
import { buildCheckerPath } from '../utils/routing';
import { AdSlot } from './AdSlot';
import { ModeSwitcher } from './ModeSwitcher';
import { VerdictBadge } from './VerdictBadge';

interface ProductScannerViewProps {
  onNavigate: (route: AppRoute) => void;
}

export function ProductScannerView({ onNavigate }: ProductScannerViewProps) {
  const [rawInci, setRawInci] = useState<string>(SAMPLE_INCI_PRESETS[0].inci);
  const [selectedConditions, setSelectedConditions] = useState<ConditionSlug[]>([
    'acne-prone',
    'sensitive',
  ]);
  const [applicationType, setApplicationType] = useState<ApplicationType>('leave-on');

  const toggleCondition = (slug: ConditionSlug) => {
    setSelectedConditions((prev) => {
      if (prev.includes(slug)) {
        return prev.length > 1 ? prev.filter((item) => item !== slug) : prev;
      }
      return [...prev, slug];
    });
  };

  const applyPreset = (presetId: string) => {
    const preset = SAMPLE_INCI_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setRawInci(preset.inci);
    setApplicationType(preset.applicationType);
  };

  const scanResult = useMemo(
    () => scanInciList(rawInci, selectedConditions, applicationType),
    [rawInci, selectedConditions, applicationType],
  );

  const flaggedMatches = [...scanResult.avoidMatches, ...scanResult.limitMatches];
  const primaryConditionForLink = selectedConditions[0] ?? 'acne-prone';

  const renderMatchCard = (match: ScannedIngredientMatch) => {
    const primaryTarget = buildCheckerPath(
      match.ingredient.slug,
      primaryConditionForLink,
    );
    return (
      <div
        key={`${match.positionIndex}-${match.ingredient.slug}`}
        className="rounded-xl border border-[#E5E7E3] bg-white p-4"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-mono text-xs font-semibold tabular-nums text-[#525C58]">
                #{match.positionIndex + 1}
              </span>
              <a
                href={primaryTarget}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate({
                    type: 'checker',
                    ingredientSlug: match.ingredient.slug,
                    conditionSlug: primaryConditionForLink,
                  });
                }}
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#1A201E] hover:text-[#1B4D3E] hover:underline"
              >
                <span>{match.ingredient.displayName}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <span className="text-xs text-[#6B7571]">
                Matched &ldquo;{match.rawToken}&rdquo; · {match.concentrationTier}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#525C58]">
              {match.ingredient.category} · {match.ingredient.function}
            </p>
          </div>

          <VerdictBadge verdict={match.effectiveVerdict} compact />
        </div>

        {/* Selected Condition Breakdown */}
        <div className="mt-3 grid grid-cols-1 gap-2 border-t border-[#E5E7E3] pt-3 sm:grid-cols-2">
          {match.conditionBreakdown.map((cb) => (
            <div key={cb.condition} className="text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-[#1A201E]">
                  {CONDITION_MAP[cb.condition].shortLabel}:
                </span>
                <span className="font-medium text-[#525C58]">{cb.verdict}</span>
              </div>
              <p className="mt-0.5 leading-relaxed text-[#525C58]">{cb.takeaway}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <ModeSwitcher
        activeMode="scanner"
        onSwitchMode={(mode) => {
          if (mode === 'checker') {
            onNavigate({
              type: 'checker',
              ingredientSlug: 'salicylic-acid',
              conditionSlug: primaryConditionForLink,
            });
          }
        }}
      />

      <section className="rounded-2xl border border-[#DCE0DC] bg-white p-5 sm:p-7 shadow-[0_1px_2px_rgba(26,32,30,0.04)]">
        <div className="max-w-3xl">
          <h1 className="font-editorial headline-balance text-2xl font-semibold tracking-tight text-[#1A201E] sm:text-3xl">
            Full Product INCI Ingredient Scanner
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#525C58]">
            Paste any INCI list for strict exact-match checks (never confuses Squalane/Squalene or Cetyl/Denat. Alcohol), INCI position tags, and explicit Unknown tracking.
          </p>
        </div>

        {/* Sample Preset Buttons */}
        <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-[#525C58]">Presets:</span>
          {SAMPLE_INCI_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className="rounded-lg border border-[#D4D8D4] bg-[#FAF9F6] px-3 py-1.5 font-medium text-[#1A201E] transition-colors hover:border-[#1B4D3E] hover:text-[#1B4D3E]"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Target Conditions + Application Type */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <span className="mb-1.5 block text-xs font-semibold text-[#525C58]">
              Target Conditions
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CONDITION_LIST.map((cond) => {
                const active = selectedConditions.includes(cond.slug);
                return (
                  <button
                    key={cond.slug}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleCondition(cond.slug)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-[#1B4D3E] bg-[#1B4D3E] text-white'
                        : 'border-[#D4D8D4] bg-white text-[#333D39] hover:border-[#1B4D3E]'
                    }`}
                  >
                    {cond.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4">
            <span className="mb-1.5 block text-xs font-semibold text-[#525C58]">
              Product Format
            </span>
            <div className="inline-flex w-full rounded-lg border border-[#D4D8D4] bg-[#FAF9F6] p-0.5">
              <button
                type="button"
                onClick={() => setApplicationType('leave-on')}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  applicationType === 'leave-on'
                    ? 'bg-[#1B4D3E] text-white'
                    : 'text-[#525C58] hover:text-[#1A201E]'
                }`}
              >
                Leave-On
              </button>
              <button
                type="button"
                onClick={() => setApplicationType('rinse-off')}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  applicationType === 'rinse-off'
                    ? 'bg-[#1B4D3E] text-white'
                    : 'text-[#525C58] hover:text-[#1A201E]'
                }`}
              >
                Rinse-Off
              </button>
            </div>
          </div>
        </div>

        {/* Textarea */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="inci-textarea"
              className="text-xs font-semibold text-[#525C58]"
            >
              INCI Ingredient List
            </label>
            {rawInci.trim().length > 0 && (
              <button
                type="button"
                onClick={() => setRawInci('')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#525C58] hover:text-[#1A201E]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>
          <textarea
            id="inci-textarea"
            rows={4}
            value={rawInci}
            onChange={(e) => setRawInci(e.target.value)}
            placeholder="e.g., Aqua, Glycerin, Niacinamide, Salicylic Acid, Phenoxyethanol..."
            className="w-full rounded-xl border border-[#D4D8D4] bg-[#FAF9F6] p-3.5 font-mono text-xs leading-relaxed text-[#1A201E] placeholder-[#6B7571] focus:border-[#1B4D3E] focus:bg-white focus:outline-none"
          />
        </div>

        {/* Summary Counters */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#E5E7E3] pt-5 sm:grid-cols-4">
          <div className="rounded-xl border border-[#F4BDBD] bg-[#FFF7F7] p-3">
            <span className="text-xs font-medium text-[#991B1B]">Avoid / Limit</span>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#991B1B]">
              {flaggedMatches.length}
            </p>
          </div>
          <div className="rounded-xl border border-[#F3D799] bg-[#FFFDF5] p-3">
            <span className="text-xs font-medium text-[#8A5300]">Caution / Dose</span>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#8A5300]">
              {scanResult.cautionMatches.length}
            </p>
          </div>
          <div className="rounded-xl border border-[#B6DAC6] bg-[#F5FAF7] p-3">
            <span className="text-xs font-medium text-[#165B3D]">Safe Matches</span>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#165B3D]">
              {scanResult.safeMatches.length}
            </p>
          </div>
          <div className="rounded-xl border border-[#D1D7D4] bg-[#F8F9F8] p-3">
            <span className="text-xs font-medium text-[#3F4A46]">Unknown / Unverified</span>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#3F4A46]">
              {scanResult.unknownTokens.length}
            </p>
          </div>
        </div>
      </section>

      <AdSlot slotId="scanner-mid" />

      {/* Scan Breakdown Sections */}
      {scanResult.totalTokens === 0 ? (
        <div className="mt-6 rounded-2xl border border-[#E5E7E3] bg-white p-8 text-center">
          <Droplets className="mx-auto h-6 w-6 text-[#525C58]" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-[#1A201E]">
            Paste a comma-separated INCI list above or click a sample preset to analyze.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {/* 1. Flagged Ingredients */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-[#991B1B]" aria-hidden="true" />
              <h2 className="font-editorial text-lg font-semibold text-[#1A201E]">
                Avoid or Limit ({flaggedMatches.length})
              </h2>
            </div>
            {flaggedMatches.length === 0 ? (
              <p className="rounded-xl border border-[#E5E7E3] bg-white px-4 py-3 text-sm text-[#525C58]">
                No Avoid or Limit Use flags for selected conditions.
              </p>
            ) : (
              <div className="space-y-3">{flaggedMatches.map(renderMatchCard)}</div>
            )}
          </section>

          {/* 2. Caution / Dose-Dependent */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-[#8A5300]" aria-hidden="true" />
              <h2 className="font-editorial text-lg font-semibold text-[#1A201E]">
                Caution / Dose-Dependent ({scanResult.cautionMatches.length})
              </h2>
            </div>
            {scanResult.cautionMatches.length === 0 ? (
              <p className="rounded-xl border border-[#E5E7E3] bg-white px-4 py-3 text-sm text-[#525C58]">
                No dose-dependent caution matches detected.
              </p>
            ) : (
              <div className="space-y-3">
                {scanResult.cautionMatches.map(renderMatchCard)}
              </div>
            )}
          </section>

          {/* 3. Safe Matches */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#165B3D]" aria-hidden="true" />
              <h2 className="font-editorial text-lg font-semibold text-[#1A201E]">
                Safe Matches ({scanResult.safeMatches.length})
              </h2>
            </div>
            {scanResult.safeMatches.length === 0 ? (
              <p className="rounded-xl border border-[#E5E7E3] bg-white px-4 py-3 text-sm text-[#525C58]">
                No matched ingredients fell cleanly into the Safe bucket.
              </p>
            ) : (
              <div className="space-y-3">
                {scanResult.safeMatches.map(renderMatchCard)}
              </div>
            )}
          </section>

          {/* 4. Unknown / Not in Database (Verify Manually) */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-[#3F4A46]" aria-hidden="true" />
              <h2 className="font-editorial text-lg font-semibold text-[#1A201E]">
                Unknown / Verify Manually ({scanResult.unknownTokens.length})
              </h2>
            </div>
            {scanResult.unknownTokens.length === 0 ? (
              <p className="rounded-xl border border-[#E5E7E3] bg-white px-4 py-3 text-sm text-[#525C58]">
                100% of pasted tokens matched our database.
              </p>
            ) : (
              <div className="rounded-xl border border-[#D1D7D4] bg-[#F8F9F8] p-4">
                <p className="mb-3 text-xs leading-relaxed text-[#525C58]">
                  Unmatched tokens are never silently skipped or assumed safe—verify these manually:
                </p>
                <ul className="divide-y divide-[#E5E7E3]">
                  {scanResult.unknownTokens.map((item) => (
                    <li
                      key={`${item.positionIndex}-${item.rawToken}`}
                      className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs"
                    >
                      <span className="font-mono font-semibold text-[#1A201E]">
                        #{item.positionIndex + 1} · {item.rawToken}
                      </span>
                      <span className="text-[#525C58]">
                        {item.concentrationTier} · Not evaluated
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
