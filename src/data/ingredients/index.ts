import { IngredientRecord } from '../../types/skincare';
import { OILS_AND_EMOLLIENTS } from './oilsAndEmollients';
import { ACTIVES_AND_ACIDS } from './activesAndAcids';
import { ALCOHOLS_AND_SOLVENTS } from './alcoholsAndSolvents';
import { HYDRATORS_AND_SOOTHERS } from './hydratorsAndSoothers';
import { PRESERVATIVES_AND_OTHERS } from './preservativesAndOthers';

export const ALL_INGREDIENTS: IngredientRecord[] = [
  ...OILS_AND_EMOLLIENTS,
  ...ACTIVES_AND_ACIDS,
  ...ALCOHOLS_AND_SOLVENTS,
  ...HYDRATORS_AND_SOOTHERS,
  ...PRESERVATIVES_AND_OTHERS,
].sort((a, b) => a.displayName.localeCompare(b.displayName));

export const INGREDIENT_BY_SLUG: Record<string, IngredientRecord> = ALL_INGREDIENTS.reduce(
  (acc, ing) => {
    acc[ing.slug] = ing;
    return acc;
  },
  {} as Record<string, IngredientRecord>,
);

/**
 * Strict exact-match lookup map for canonical slugs, normalized INCI names,
 * display names, and explicit verified aliases.
 * NEVER uses fuzzy substring matching so e.g. Squalane != Squalene and Cetyl Alcohol != Alcohol Denat.
 */
export function normalizeInciToken(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\([^)]*\)/g, (match) => {
      // Keep parenthetical common names only if needed, otherwise strip extra punctuation carefully
      return ' ' + match.slice(1, -1) + ' ';
    })
    .replace(/[™®*†‡]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const STRICT_ALIAS_MAP: Map<string, IngredientRecord> = new Map();

function registerStrictKey(key: string, record: IngredientRecord) {
  const cleaned = key.toLowerCase().replace(/[™®*†‡]/g, '').replace(/\s+/g, ' ').trim();
  if (cleaned && !STRICT_ALIAS_MAP.has(cleaned)) {
    STRICT_ALIAS_MAP.set(cleaned, record);
  }
}

for (const ing of ALL_INGREDIENTS) {
  registerStrictKey(ing.slug, ing);
  registerStrictKey(ing.slug.replace(/-/g, ' '), ing);
  registerStrictKey(ing.inciName, ing);
  registerStrictKey(ing.displayName, ing);
  for (const alias of ing.aliases) {
    registerStrictKey(alias, ing);
  }
}

export function findIngredientStrict(rawInput: string): IngredientRecord | null {
  const cleaned = rawInput
    .toLowerCase()
    .replace(/[™®*†‡]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return null;

  // 1. Exact direct match
  const direct = STRICT_ALIAS_MAP.get(cleaned);
  if (direct) return direct;

  // 2. Strip trailing percentage notes like "Salicylic Acid 2%" or "Niacinamide (5%)"
  const withoutPercent = cleaned
    .replace(/\(\s*\d+(\.\d+)?\s*%\s*\)/g, '')
    .replace(/\s+\d+(\.\d+)?\s*%$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (withoutPercent && STRICT_ALIAS_MAP.has(withoutPercent)) {
    return STRICT_ALIAS_MAP.get(withoutPercent)!;
  }

  // 3. Handle slugified URL input or alias slug normalization (e.g. "ascorbic-acid" -> vitamin-c)
  const deSlugged = withoutPercent.replace(/-/g, ' ');
  if (STRICT_ALIAS_MAP.has(deSlugged)) {
    return STRICT_ALIAS_MAP.get(deSlugged)!;
  }

  return null;
}

export const POPULAR_QUICK_CHECKS: {
  label: string;
  ingredientSlug: string;
  conditionSlug: 'oily' | 'dry' | 'acne-prone' | 'sensitive' | 'pregnancy' | 'fungal-acne';
}[] = [
  { label: 'Coconut Oil + Acne-Prone', ingredientSlug: 'coconut-oil', conditionSlug: 'acne-prone' },
  { label: 'Salicylic Acid + Pregnancy', ingredientSlug: 'salicylic-acid', conditionSlug: 'pregnancy' },
  { label: 'Alcohol Denat + Dry Skin', ingredientSlug: 'alcohol-denat', conditionSlug: 'dry' },
  { label: 'Retinol + Pregnancy', ingredientSlug: 'retinol', conditionSlug: 'pregnancy' },
  { label: 'Squalane + Fungal Acne', ingredientSlug: 'squalane', conditionSlug: 'fungal-acne' },
  { label: 'Phenoxyethanol + Sensitive', ingredientSlug: 'phenoxyethanol', conditionSlug: 'sensitive' },
];
