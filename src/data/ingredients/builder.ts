import { ConditionEvaluation, ConditionSlug, IngredientRecord, VerdictLevel } from '../../types/skincare';

export interface PartialConditionInput {
  verdict: VerdictLevel;
  rinseOffVerdict?: VerdictLevel;
  takeaway: string;
  leaveOnGuidance?: string;
  rinseOffGuidance?: string;
  concentrationGuidance?: string;
  saferAlternatives?: string[];
}

export function makeCondition(
  verdict: VerdictLevel,
  takeaway: string,
  saferAlternatives: string[],
  overrides?: Omit<PartialConditionInput, 'verdict' | 'takeaway' | 'saferAlternatives'>,
): ConditionEvaluation {
  const defaultLeaveOn =
    verdict === 'Safe'
      ? 'Safe in daily leave-on serums, lotions, and creams.'
      : verdict === 'Caution (Dose-Dependent)'
      ? 'Use moderate concentrations or buffer with soothing hydrators.'
      : verdict === 'Limit Use'
      ? 'Limit leave-on frequency to 1–2x/week or spot use only.'
      : verdict === 'Avoid'
      ? 'Skip daily leave-on formulas, especially near the top of the INCI list.'
      : 'Limited human leave-on data; patch-test or ask a clinician.';

  const defaultRinseOff =
    overrides?.rinseOffVerdict === 'Safe' || verdict === 'Safe'
      ? 'Brief cleanser contact before rinsing is well-tolerated.'
      : 'Short 30–60s wash contact lowers irritation vs. leave-on creams.';

  const defaultConc =
    verdict === 'Safe'
      ? 'Safe across normal cosmetic levels, from top-5 bases to <1% trace.'
      : 'Top-5 placement signals primary strength; <1% bottom placement carries lower risk.';

  return {
    verdict,
    rinseOffVerdict: overrides?.rinseOffVerdict,
    takeaway,
    leaveOnGuidance: overrides?.leaveOnGuidance ?? defaultLeaveOn,
    rinseOffGuidance: overrides?.rinseOffGuidance ?? defaultRinseOff,
    concentrationGuidance: overrides?.concentrationGuidance ?? defaultConc,
    saferAlternatives,
  };
}

export function makeAllSafeConditions(
  note: string,
  alts: string[] = ['glycerin', 'panthenol', 'squalane'],
): Record<ConditionSlug, ConditionEvaluation> {
  return {
    oily: makeCondition('Safe', note, alts),
    dry: makeCondition('Safe', note, alts),
    'acne-prone': makeCondition('Safe', note, alts),
    sensitive: makeCondition('Safe', note, alts),
    pregnancy: makeCondition('Safe', note, alts),
    'fungal-acne': makeCondition('Safe', note, alts),
  };
}

export type IngredientInput = Omit<IngredientRecord, 'lastReviewed'> & {
  lastReviewed?: string;
};

export function createIngredient(input: IngredientInput): IngredientRecord {
  return {
    ...input,
    lastReviewed: input.lastReviewed ?? 'Dec 2026',
  };
}
