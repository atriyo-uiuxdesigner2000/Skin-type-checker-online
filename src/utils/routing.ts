import { VALID_CONDITION_SLUGS } from '../data/conditions';
import { findIngredientStrict, INGREDIENT_BY_SLUG } from '../data/ingredients';
import { AppRoute, ConditionSlug } from '../types/skincare';

export const DEFAULT_INGREDIENT_SLUG = 'salicylic-acid';
export const DEFAULT_CONDITION_SLUG: ConditionSlug = 'pregnancy';

export function buildCheckerPath(
  ingredientSlug: string,
  conditionSlug: ConditionSlug,
): string {
  return `/is-${ingredientSlug}-safe-for-${conditionSlug}`;
}

export function buildRoutePath(route: AppRoute): string {
  switch (route.type) {
    case 'checker':
      return buildCheckerPath(route.ingredientSlug, route.conditionSlug);
    case 'scanner':
      return '/scanner';
    case 'directory':
      return '/directory';
    case 'eeat':
      return `/${route.page}`;
  }
}

export function parseLocationPath(pathname: string): {
  route: AppRoute;
  canonicalNeeded: boolean;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/') {
    return {
      route: {
        type: 'checker',
        ingredientSlug: DEFAULT_INGREDIENT_SLUG,
        conditionSlug: DEFAULT_CONDITION_SLUG,
      },
      canonicalNeeded: false,
    };
  }

  if (clean === '/scanner') {
    return { route: { type: 'scanner' }, canonicalNeeded: false };
  }

  if (clean === '/directory') {
    return { route: { type: 'directory' }, canonicalNeeded: false };
  }

  if (
    clean === '/methodology' ||
    clean === '/disclaimer' ||
    clean === '/about' ||
    clean === '/privacy'
  ) {
    return {
      route: { type: 'eeat', page: clean.slice(1) as 'methodology' | 'disclaimer' | 'about' | 'privacy' },
      canonicalNeeded: false,
    };
  }

  // Match /is-[ingredient-slug]-safe-for-[condition-slug]
  const pseoMatch = clean.match(/^\/is-(.+)-safe-for-(oily|dry|acne-prone|sensitive|pregnancy|fungal-acne)$/);
  if (pseoMatch) {
    const rawIngredientSlug = pseoMatch[1];
    const condSlug = pseoMatch[2] as ConditionSlug;

    if (INGREDIENT_BY_SLUG[rawIngredientSlug] && VALID_CONDITION_SLUGS.has(condSlug)) {
      return {
        route: {
          type: 'checker',
          ingredientSlug: rawIngredientSlug,
          conditionSlug: condSlug,
        },
        canonicalNeeded: false,
      };
    }

    // Alias URL normalization (e.g. /is-ascorbic-acid-safe-for-sensitive -> /is-vitamin-c-safe-for-sensitive)
    const aliasMatch = findIngredientStrict(rawIngredientSlug.replace(/-/g, ' '));
    if (aliasMatch) {
      return {
        route: {
          type: 'checker',
          ingredientSlug: aliasMatch.slug,
          conditionSlug: condSlug,
        },
        canonicalNeeded: true,
      };
    }
  }

  return {
    route: {
      type: 'checker',
      ingredientSlug: DEFAULT_INGREDIENT_SLUG,
      conditionSlug: DEFAULT_CONDITION_SLUG,
    },
    canonicalNeeded: true,
  };
}
