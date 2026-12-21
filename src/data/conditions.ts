import { ConditionMeta, ConditionSlug } from '../types/skincare';

export const CONDITION_LIST: ConditionMeta[] = [
  {
    slug: 'oily',
    label: 'Oily Skin',
    shortLabel: 'Oily',
    headlineQuestionSubject: 'Oily Skin',
    clinicalSummary: 'Tracks sebum balance, finish weight, and pore-congesting lipids.',
    keyRiskFocus: 'Heavy occlusives, thick waxes, and stripping solvents.',
  },
  {
    slug: 'dry',
    label: 'Dry Skin',
    shortLabel: 'Dry',
    headlineQuestionSubject: 'Dry Skin',
    clinicalSummary: 'Tracks water loss (TEWL), barrier lipids, and dehydration risk.',
    keyRiskFocus: 'Volatile alcohols, harsh sulfates, and unbuffered acids.',
  },
  {
    slug: 'acne-prone',
    label: 'Acne-Prone Skin',
    shortLabel: 'Acne-Prone',
    headlineQuestionSubject: 'Acne-Prone Skin',
    clinicalSummary: 'Tracks pore occlusion and anti-acne evidence beyond rabbit-ear scores.',
    keyRiskFocus: 'High-% comedogenic oils/esters vs. proven keratolytics.',
  },
  {
    slug: 'sensitive',
    label: 'Sensitive Skin',
    shortLabel: 'Sensitive',
    headlineQuestionSubject: 'Sensitive Skin',
    clinicalSummary: 'Tracks contact dermatitis, neurosensory sting, and allergen risk.',
    keyRiskFocus: 'Fragrance allergens, essential oils, low-pH acids, strong retinoids.',
  },
  {
    slug: 'pregnancy',
    label: 'Pregnancy & Breastfeeding',
    shortLabel: 'Pregnancy',
    headlineQuestionSubject: 'Pregnancy',
    clinicalSummary: 'Tracks systemic absorption and ACOG/AAD obstetric safety guidance.',
    keyRiskFocus: 'Retinoids, hydroquinone, high-dose leave-on salicylates, older UV filters.',
  },
  {
    slug: 'fungal-acne',
    label: 'Fungal Acne (Malassezia-Safe)',
    shortLabel: 'Fungal Acne',
    headlineQuestionSubject: 'Fungal Acne',
    clinicalSummary: 'Checks for C11–C24 fatty acid chains metabolized by Malassezia yeast.',
    keyRiskFocus: 'Plant oils, C12–C18 fatty acids, esters, and polysorbates.',
  },
];

export const CONDITION_MAP: Record<ConditionSlug, ConditionMeta> = CONDITION_LIST.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<ConditionSlug, ConditionMeta>,
);

export const VALID_CONDITION_SLUGS = new Set<ConditionSlug>(
  CONDITION_LIST.map((c) => c.slug),
);
