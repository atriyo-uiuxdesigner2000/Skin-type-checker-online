import { CONDITION_LIST, CONDITION_MAP } from '../data/conditions';
import { ALL_INGREDIENTS, INGREDIENT_BY_SLUG } from '../data/ingredients';
import { AppRoute, ConditionSlug, IngredientRecord } from '../types/skincare';
import { buildCheckerPath } from './routing';

export interface PairFaqItem {
  question: string;
  answer: string;
}

export function getDynamicSeoHeadline(
  ingredient: IngredientRecord,
  conditionSlug: ConditionSlug,
): string {
  switch (conditionSlug) {
    case 'pregnancy':
      return `Is ${ingredient.displayName} Safe During Pregnancy?`;
    case 'acne-prone':
      return `Is ${ingredient.displayName} Safe for Acne-Prone Skin?`;
    case 'fungal-acne':
      return `Is ${ingredient.displayName} Safe for Fungal Acne (Malassezia)?`;
    case 'dry':
      return `Is ${ingredient.displayName} Safe or Bad for Dry Skin?`;
    case 'oily':
      return `Is ${ingredient.displayName} Good for Oily Skin?`;
    case 'sensitive':
      return `Is ${ingredient.displayName} Safe for Sensitive Skin?`;
  }
}

export function getPairFaqs(
  ingredient: IngredientRecord,
  conditionSlug: ConditionSlug,
): PairFaqItem[] {
  const evalData = ingredient.conditions[conditionSlug];
  const condLabel = CONDITION_MAP[conditionSlug].label;
  const altNames = evalData.saferAlternatives
    .map((slug) => INGREDIENT_BY_SLUG[slug]?.displayName)
    .filter((name): name is string => Boolean(name))
    .slice(0, 2);
  const altText = altNames.length > 0 ? altNames.join(' or ') : '';

  let firstAnswer: string;
  if (evalData.verdict === 'Safe') {
    firstAnswer = `Yes—safe for ${condLabel.toLowerCase()} within ${ingredient.safeConcentrationLimit}. Patch-test new formulas if your barrier is irritated.`;
  } else if (evalData.verdict === 'Caution (Dose-Dependent)') {
    firstAnswer = `Check labels for ${ingredient.safeConcentrationLimit} and start 2–3x weekly rather than stacking strong actives.`;
  } else if (evalData.verdict === 'Limit Use') {
    firstAnswer = `Keep exposure brief or localized within ${ingredient.safeConcentrationLimit}${
      altText ? `, or swap in ${altText}` : ''
    }.`;
  } else if (evalData.verdict === 'Avoid') {
    firstAnswer = `Skip "${ingredient.inciName}" on INCI labels for ${condLabel.toLowerCase()}${
      altText ? ` and choose ${altText} instead` : ''
    }.`;
  } else {
    firstAnswer = `Clinical trials for ${condLabel.toLowerCase()} are limited${
      altText ? `; swap in ${altText}` : ''
    } or ask your clinician.`;
  }

  return [
    {
      question: getDynamicSeoHeadline(ingredient, conditionSlug),
      answer: firstAnswer,
    },
    {
      question: `How does rinse-off vs. leave-on change ${ingredient.displayName} for ${condLabel}?`,
      answer: `Leave-on: ${evalData.leaveOnGuidance} Rinse-off: ${evalData.rinseOffGuidance}`,
    },
    {
      question: `Does ${ingredient.displayName} clog pores?`,
      answer:
        ingredient.comedogenicScore !== null
          ? `Rated ${ingredient.comedogenicScore}/5. ${ingredient.comedogenicStudyNote}`
          : `${ingredient.comedogenicStudyNote}`,
    },
    {
      question: `Does INCI list position change ${ingredient.displayName} risk?`,
      answer: `${evalData.concentrationGuidance} Safe limit: ${ingredient.safeConcentrationLimit}.`,
    },
  ];
}

function setMetaTag(selector: string, attrName: string, attrValue: string, content: string) {
  let el = document.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function updateHeadSeo(route: AppRoute): void {
  const origin = window.location.origin;
  let title = 'SkinSafeCheck – Science-Backed Skincare Ingredient Safety Checker';
  let description =
    'Check skincare ingredient safety across oily, dry, acne-prone, sensitive, pregnancy, and fungal-acne skin. Rinse-off vs. leave-on guidance and full INCI scanner.';
  let canonicalPath = '/';
  let faqs: PairFaqItem[] = [];

  if (route.type === 'checker') {
    const ing = INGREDIENT_BY_SLUG[route.ingredientSlug];
    if (ing) {
      const cond = CONDITION_MAP[route.conditionSlug];
      const evalData = ing.conditions[route.conditionSlug];
      const headline = getDynamicSeoHeadline(ing, route.conditionSlug);
      title = `${headline} (${evalData.verdict}) | SkinSafeCheck`;
      description = `${evalData.verdict} for ${cond.label}: ${evalData.takeaway} Comedogenic score ${
        ing.comedogenicScore ?? 'N/A'
      }/5. Includes rinse-off vs. leave-on guidance.`;
      canonicalPath = buildCheckerPath(ing.slug, route.conditionSlug);
      faqs = getPairFaqs(ing, route.conditionSlug);
    }
  } else if (route.type === 'scanner') {
    title = 'Full Product INCI Ingredient Scanner | SkinSafeCheck';
    description =
      'Paste any skincare ingredient list for strict exact-match analysis across 6 skin conditions with position-aware concentration tags and unknown-ingredient transparency.';
    canonicalPath = '/scanner';
  } else if (route.type === 'directory') {
    title = `All ${ALL_INGREDIENTS.length} Skincare Ingredients & Conditions (A–Z) | SkinSafeCheck`;
    description = `Browse ${ALL_INGREDIENTS.length} evidence-reviewed cosmetic ingredients and ${
      ALL_INGREDIENTS.length * CONDITION_LIST.length
    } skin-condition safety pages.`;
    canonicalPath = '/directory';
  } else if (route.type === 'eeat') {
    const pageTitles = {
      methodology: 'Methodology & Evidence Standards | SkinSafeCheck',
      disclaimer: 'Medical & Pregnancy Disclaimer | SkinSafeCheck',
      about: 'About SkinSafeCheck | Clinical Skincare Editorial Tool',
      privacy: 'Privacy Policy | SkinSafeCheck',
    };
    title = pageTitles[route.page];
    canonicalPath = `/${route.page}`;
  }

  const canonicalUrl = `${origin}${canonicalPath}`;
  document.title = title;
  setMetaTag('meta[name="description"]', 'name', 'description', description);
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);

  let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', canonicalUrl);

  // Inject BOTH WebApplication and FAQPage schemas into <head>
  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'SkinSafeCheck',
    url: canonicalUrl,
    applicationCategory: 'HealthApplication',
    operatingSystem: 'All',
    description,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  const faqSchema =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'How does SkinSafeCheck evaluate skincare ingredient safety?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'SkinSafeCheck evaluates ingredients using cosmetic chemistry consensus (AAD, ACOG, CIR, SCCS, PubChem), accounting for concentration, INCI list position, and rinse-off vs. leave-on contact time.',
              },
            },
          ],
        };

  let scriptEl = document.getElementById('skinsafecheck-jsonld') as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'skinsafecheck-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify([webAppSchema, faqSchema]);
}

export function generateSitemapXml(baseUrl = 'https://skinsafecheck.com'): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const urls: string[] = [
    `${cleanBase}/`,
    `${cleanBase}/scanner`,
    `${cleanBase}/directory`,
    `${cleanBase}/methodology`,
    `${cleanBase}/disclaimer`,
    `${cleanBase}/about`,
    `${cleanBase}/privacy`,
  ];

  for (const ing of ALL_INGREDIENTS) {
    for (const cond of CONDITION_LIST) {
      urls.push(`${cleanBase}${buildCheckerPath(ing.slug, cond.slug)}`);
    }
  }

  const today = '2026-12-20';
  const urlNodes = urls
    .map(
      (loc) => `  <url>
    <loc>${loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlNodes}
</urlset>`;
}
