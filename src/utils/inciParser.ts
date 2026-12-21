import { findIngredientStrict } from '../data/ingredients';
import {
  ApplicationType,
  ConcentrationTier,
  ConditionSlug,
  ScanResult,
  ScannedIngredientMatch,
  VerdictLevel,
} from '../types/skincare';

const VERDICT_SEVERITY_RANK: Record<VerdictLevel, number> = {
  Avoid: 5,
  'Limit Use': 4,
  'Caution (Dose-Dependent)': 3,
  'Insufficient Evidence': 2,
  Safe: 1,
};

export function getEffectiveConditionVerdict(
  verdict: VerdictLevel,
  rinseOffVerdict: VerdictLevel | undefined,
  applicationType: ApplicationType,
): VerdictLevel {
  if (applicationType === 'rinse-off' && rinseOffVerdict) {
    return rinseOffVerdict;
  }
  return verdict;
}

export function getConcentrationTier(
  positionIndex: number,
  totalTokens: number,
): ConcentrationTier {
  if (positionIndex < 5) {
    return 'High % (Top 5)';
  }
  const bottomThreshold = Math.max(5, Math.floor(totalTokens * 0.65));
  if (positionIndex >= bottomThreshold || (totalTokens <= 7 && positionIndex >= 5)) {
    return 'Trace (<1% / pH)';
  }
  return 'Mid-List';
}

/**
 * Position-aware severity adjustment:
 * If an ingredient is only "Caution (Dose-Dependent)" or "Limit Use" due to concentration
 * and sits at the very bottom (<1% / pH adjuster), temper non-allergen/non-pregnancy flags slightly
 * while preserving strict "Avoid" flags for fungal-acne lipids or pregnancy retinoids.
 */
function adjustVerdictForPosition(
  baseVerdict: VerdictLevel,
  tier: ConcentrationTier,
  slug: string,
  condition: ConditionSlug,
): VerdictLevel {
  if (tier !== 'Trace (<1% / pH)') {
    return baseVerdict;
  }

  // Pregnancy retinoids / hydroquinone stay Avoid regardless of position
  if (
    condition === 'pregnancy' &&
    ['retinol', 'tretinoin', 'adapalene', 'hydroquinone'].includes(slug)
  ) {
    return 'Avoid';
  }

  // Fungal acne lipids / polysorbates stay flagged even at low levels
  if (condition === 'fungal-acne' && baseVerdict === 'Avoid') {
    return 'Avoid';
  }

  // pH adjusters or trace solvents (<1%) like Citric Acid, Sodium Hydroxide, Alcohol Denat at bottom
  if (slug === 'alcohol-denat' && (condition === 'dry' || condition === 'oily')) {
    return 'Caution (Dose-Dependent)';
  }

  if (baseVerdict === 'Limit Use' && ['coconut-oil', 'olive-oil', 'sweet-almond-oil'].includes(slug)) {
    return 'Caution (Dose-Dependent)';
  }

  return baseVerdict;
}

export function scanInciList(
  rawInput: string,
  selectedConditions: ConditionSlug[],
  applicationType: ApplicationType,
): ScanResult {
  const activeConditions: ConditionSlug[] =
    selectedConditions.length > 0 ? selectedConditions : ['acne-prone'];

  // Split by comma, semicolon, or newline; strip bullet prefixes or trailing periods
  const rawTokens = rawInput
    .split(/[,;\n]+/)
    .map((t) =>
      t
        .replace(/^[\s•\-*]+/, '')
        .replace(/\.$/, '')
        .trim(),
    )
    .filter((t) => t.length > 0);

  const totalTokens = rawTokens.length;
  const avoidMatches: ScannedIngredientMatch[] = [];
  const limitMatches: ScannedIngredientMatch[] = [];
  const cautionMatches: ScannedIngredientMatch[] = [];
  const safeMatches: ScannedIngredientMatch[] = [];
  const unknownTokens: ScanResult['unknownTokens'] = [];

  rawTokens.forEach((rawToken, idx) => {
    const concentrationTier = getConcentrationTier(idx, totalTokens);
    const ingredient = findIngredientStrict(rawToken);

    if (!ingredient) {
      unknownTokens.push({
        rawToken,
        positionIndex: idx,
        concentrationTier,
      });
      return;
    }

    const conditionBreakdown = activeConditions.map((cond) => {
      const evalData = ingredient.conditions[cond];
      const appVerdict = getEffectiveConditionVerdict(
        evalData.verdict,
        evalData.rinseOffVerdict,
        applicationType,
      );
      const effective = adjustVerdictForPosition(
        appVerdict,
        concentrationTier,
        ingredient.slug,
        cond,
      );
      return {
        condition: cond,
        verdict: effective,
        takeaway: evalData.takeaway,
      };
    });

    // Highest severity across user's selected conditions governs the bucket
    const worstVerdict = conditionBreakdown.reduce<VerdictLevel>((worst, item) => {
      return VERDICT_SEVERITY_RANK[item.verdict] > VERDICT_SEVERITY_RANK[worst]
        ? item.verdict
        : worst;
    }, 'Safe');

    const matchRecord: ScannedIngredientMatch = {
      rawToken,
      positionIndex: idx,
      concentrationTier,
      ingredient,
      effectiveVerdict: worstVerdict,
      conditionBreakdown,
    };

    if (worstVerdict === 'Avoid') {
      avoidMatches.push(matchRecord);
    } else if (worstVerdict === 'Limit Use') {
      limitMatches.push(matchRecord);
    } else if (
      worstVerdict === 'Caution (Dose-Dependent)' ||
      worstVerdict === 'Insufficient Evidence'
    ) {
      cautionMatches.push(matchRecord);
    } else {
      safeMatches.push(matchRecord);
    }
  });

  return {
    totalTokens,
    avoidMatches,
    limitMatches,
    cautionMatches,
    safeMatches,
    unknownTokens,
  };
}

export const SAMPLE_INCI_PRESETS: {
  id: string;
  label: string;
  applicationType: ApplicationType;
  inci: string;
}[] = [
  {
    id: 'ceramide-cream',
    label: 'Hydrating Ceramide Cream',
    applicationType: 'leave-on',
    inci: 'Aqua, Glycerin, Caprylic/Capric Triglyceride, Niacinamide, Cetearyl Alcohol, Ceramide NP, Cholesterol, Panthenol, Squalane, Sodium Hyaluronate, Carbomer, Ethylhexylglycerin, Phenoxyethanol, Disodium EDTA, Citric Acid',
  },
  {
    id: 'bha-cleanser',
    label: 'BHA Acne Cleanser',
    applicationType: 'rinse-off',
    inci: 'Aqua, Cocamidopropyl Betaine, Glycerin, Sodium Laureth Sulfate, Salicylic Acid, Niacinamide, Panthenol, Allantoin, Disodium EDTA, Sodium Benzoate, Citric Acid, Sodium Hydroxide',
  },
  {
    id: 'complex-cream',
    label: 'Rich Anti-Aging Cream (Mixed Risks)',
    applicationType: 'leave-on',
    inci: 'Aqua, Butyrospermum Parkii Butter, Cocos Nucifera Oil, Isopropyl Myristate, Alcohol Denat., Retinol, Tocopherol, Parfum, Linalool, Limonene, Polysorbate 20, Phenoxyethanol, Bakuchiol Extract Complex',
  },
];
