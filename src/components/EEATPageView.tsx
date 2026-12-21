import { ArrowLeft } from 'lucide-react';
import { AppRoute } from '../types/skincare';
import { DEFAULT_CONDITION_SLUG, DEFAULT_INGREDIENT_SLUG } from '../utils/routing';

interface EEATPageViewProps {
  page: 'methodology' | 'disclaimer' | 'about' | 'privacy';
  onNavigate: (route: AppRoute) => void;
}

export function EEATPageView({ page, onNavigate }: EEATPageViewProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <button
        type="button"
        onClick={() =>
          onNavigate({
            type: 'checker',
            ingredientSlug: DEFAULT_INGREDIENT_SLUG,
            conditionSlug: DEFAULT_CONDITION_SLUG,
          })
        }
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4D3E] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Checker</span>
      </button>

      <article className="rounded-2xl border border-[#DCE0DC] bg-white p-6 sm:p-8">
        {page === 'methodology' && (
          <div className="space-y-4 text-sm leading-relaxed text-[#333D39]">
            <h1 className="font-editorial text-2xl font-semibold text-[#1A201E] sm:text-3xl">
              Methodology &amp; Evidence Standards
            </h1>
            <p>
              SkinSafeCheck replaces fear-based hazard scores with dose-aware cosmetic chemistry.
            </p>
            <h2 className="font-editorial text-lg font-semibold text-[#1A201E]">
              01. No Fear Scores or Binary Red Labels
            </h2>
            <p>
              Regulated preservatives like Phenoxyethanol (<span className="font-mono">≤1%</span>) and short-chain Parabens (<span className="font-mono">≤0.4%</span>) prevent bacterial and mold spoilage. We never penalize safe preservatives using extreme oral animal doses.
            </p>
            <h2 className="font-editorial text-lg font-semibold text-[#1A201E]">
              02. Rabbit-Ear Comedogenicity Limits
            </h2>
            <p>
              Legacy 0–5 scores tested 100% neat oils on rabbit ears under occlusion. A high neat score does not mean a <span className="font-mono">&lt;1%</span> emulsion will clog human pores, so we always pair scores with formulation context.
            </p>
            <h2 className="font-editorial text-lg font-semibold text-[#1A201E]">
              03. Rinse-Off vs. Leave-On &amp; INCI Position
            </h2>
            <p>
              Contact time and percentage drive real risk: a 30s <span className="font-mono">≤2%</span> Salicylic Acid wash absorbs far less than leave-on peels, and <span className="font-mono">&lt;0.5%</span> Citric Acid or Sodium Hydroxide at the bottom of a list acts solely as a pH buffer.
            </p>
            <h2 className="font-editorial text-lg font-semibold text-[#1A201E]">
              04. Primary Authorities
            </h2>
            <p>
              Guided by AAD, ACOG, CIR, EU SCCS, FDA OTC Monographs, PubChem, and peer-reviewed dermatology literature.
            </p>
          </div>
        )}

        {page === 'disclaimer' && (
          <div className="space-y-4 text-sm leading-relaxed text-[#333D39]">
            <h1 className="font-editorial text-2xl font-semibold text-[#1A201E] sm:text-3xl">
              Medical &amp; Pregnancy Disclaimer
            </h1>
            <p>
              SkinSafeCheck is an educational cosmetic reference—not medical advice, diagnosis, or treatment. Consult a board-certified dermatologist or physician for skin conditions.
            </p>
            <h2 className="font-editorial text-lg font-semibold text-[#1A201E]">
              Pregnancy &amp; Breastfeeding
            </h2>
            <p>
              Pregnancy ratings follow conservative obstetric guidance (avoiding all Rx/OTC retinoids and hydroquinone, and limiting high-strength leave-on salicylates). Confirm your full routine with your OB-GYN.
            </p>
            <h2 className="font-editorial text-lg font-semibold text-[#1A201E]">
              Allergies &amp; Patch Testing
            </h2>
            <p>
              Individual tolerance varies—even &ldquo;Safe&rdquo; ingredients can trigger rare personal allergies. Patch-test new products on a small area for 48–72 hours before full use.
            </p>
          </div>
        )}

        {page === 'about' && (
          <div className="space-y-4 text-sm leading-relaxed text-[#333D39]">
            <h1 className="font-editorial text-2xl font-semibold text-[#1A201E] sm:text-3xl">
              About SkinSafeCheck
            </h1>
            <p>
              SkinSafeCheck is a free, science-backed ingredient checker built to decode INCI labels without marketing hype or fearmongering.
            </p>
            <p>
              Every ingredient is evaluated across six conditions (Oily, Dry, Acne-Prone, Sensitive, Pregnancy, Fungal Acne) with rinse-off vs. leave-on adjustments and strict exact-match parsing so lookalikes like Squalane vs. Squalene or Cetyl Alcohol vs. Alcohol Denat. are never confused.
            </p>
          </div>
        )}

        {page === 'privacy' && (
          <div className="space-y-4 text-sm leading-relaxed text-[#333D39]">
            <h1 className="font-editorial text-2xl font-semibold text-[#1A201E] sm:text-3xl">
              Privacy Policy
            </h1>
            <p>
              SkinSafeCheck runs 100% locally in your browser. We require no accounts and never transmit or store pasted INCI lists on external servers.
            </p>
            <p>
              If optional ad slots are enabled later, standard ad-network cookie disclosures will appear here.
            </p>
          </div>
        )}
      </article>
    </div>
  );
}
