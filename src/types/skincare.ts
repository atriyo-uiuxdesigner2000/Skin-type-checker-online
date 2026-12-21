export type ConditionSlug =
  | 'oily'
  | 'dry'
  | 'acne-prone'
  | 'sensitive'
  | 'pregnancy'
  | 'fungal-acne';

export type VerdictLevel =
  | 'Safe'
  | 'Caution (Dose-Dependent)'
  | 'Limit Use'
  | 'Avoid'
  | 'Insufficient Evidence';

export type ApplicationType = 'leave-on' | 'rinse-off';

export type IngredientCategory =
  | 'Oils & Emollients'
  | 'Actives & Acids'
  | 'Alcohols & Solvents'
  | 'Hydrators & Soothers'
  | 'Preservatives & pH Adjusters'
  | 'Fragrance & Essential Oils'
  | 'UV Filters'
  | 'Surfactants & Clays';

export interface ConditionEvaluation {
  verdict: VerdictLevel;
  rinseOffVerdict?: VerdictLevel;
  takeaway: string;
  leaveOnGuidance: string;
  rinseOffGuidance: string;
  concentrationGuidance: string;
  saferAlternatives: string[];
}

export interface IngredientRecord {
  slug: string;
  inciName: string;
  displayName: string;
  aliases: string[];
  category: IngredientCategory;
  function: string;
  comedogenicScore: number | null;
  comedogenicStudyNote: string;
  safeConcentrationLimit: string;
  mechanismBullets: string[];
  studyLimitationNote: string;
  mythContextNote: string;
  evidenceSources: string[];
  lastReviewed: string;
  conditions: Record<ConditionSlug, ConditionEvaluation>;
}

export interface ConditionMeta {
  slug: ConditionSlug;
  label: string;
  shortLabel: string;
  headlineQuestionSubject: string;
  clinicalSummary: string;
  keyRiskFocus: string;
}

export type ConcentrationTier =
  | 'High % (Top 5)'
  | 'Mid-List'
  | 'Trace (<1% / pH)';

export interface ScannedIngredientMatch {
  rawToken: string;
  positionIndex: number;
  concentrationTier: ConcentrationTier;
  ingredient: IngredientRecord;
  effectiveVerdict: VerdictLevel;
  conditionBreakdown: {
    condition: ConditionSlug;
    verdict: VerdictLevel;
    takeaway: string;
  }[];
}

export interface ScanResult {
  totalTokens: number;
  avoidMatches: ScannedIngredientMatch[];
  limitMatches: ScannedIngredientMatch[];
  cautionMatches: ScannedIngredientMatch[];
  safeMatches: ScannedIngredientMatch[];
  unknownTokens: {
    rawToken: string;
    positionIndex: number;
    concentrationTier: ConcentrationTier;
  }[];
}

export type AppRoute =
  | { type: 'checker'; ingredientSlug: string; conditionSlug: ConditionSlug }
  | { type: 'scanner' }
  | { type: 'directory' }
  | { type: 'eeat'; page: 'methodology' | 'disclaimer' | 'about' | 'privacy' };
