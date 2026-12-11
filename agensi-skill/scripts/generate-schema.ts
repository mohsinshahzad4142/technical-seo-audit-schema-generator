import * as fs from 'node:fs';
import * as path from 'node:path';

export type SupportedSchemaType = 'Article' | 'Product' | 'LocalBusiness' | 'FAQPage';

export interface ArticleInput {
  articleType?: 'Article' | 'BlogPosting' | 'NewsArticle';
  headline: string;
  description: string;
  url: string;
  image?: string;
  authorName: string;
  authorUrl?: string;
  publisherName: string;
  publisherLogo?: string;
  datePublished: string;
  dateModified?: string;
}

export interface ProductInput {
  name: string;
  description: string;
  image?: string;
  sku?: string;
  brandName?: string;
  url: string;
  price: string | number;
  priceCurrency?: string;
  availability?: 'InStock' | 'OutOfStock' | 'PreOrder' | 'BackOrder';
  ratingValue?: number;
  reviewCount?: number;
}

export interface LocalBusinessInput {
  businessType?: string;
  name: string;
  description?: string;
  url: string;
  telephone: string;
  priceRange?: string;
  image?: string;
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  addressCountry: string;
  latitude?: number;
  longitude?: number;
  openingHours?: Array<{
    dayOfWeek: string[];
    opens: string;
    closes: string;
  }>;
  sameAs?: string[];
}

export interface FaqItemInput {
  question: string;
  answer: string;
}

export interface FaqPageInput {
  url?: string;
  items: FaqItemInput[];
}

function cleanObject<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj
      .map((item) => cleanObject(item))
      .filter((item) => item !== undefined && item !== null && item !== '') as unknown as T;
  }
  if (obj && typeof obj === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      if (value === undefined || value === null || value === '') continue;
      const cleaned = cleanObject(value);
      if (
        cleaned !== undefined &&
        cleaned !== null &&
        cleaned !== '' &&
        !(Array.isArray(cleaned) && cleaned.length === 0)
      ) {
        result[key] = cleaned;
      }
    }
    return result as T;
  }
  return obj;
}

export function buildArticleSchema(input: ArticleInput): Record<string, unknown> {
  return cleanObject({
    '@context': 'https://schema.org',
    '@type': input.articleType || 'Article',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': input.url,
    },
    headline: input.headline,
    description: input.description,
    image: input.image ? [input.image] : undefined,
    author: {
      '@type': 'Person',
      name: input.authorName,
      url: input.authorUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: input.publisherName,
      logo: input.publisherLogo
        ? {
            '@type': 'ImageObject',
            url: input.publisherLogo,
          }
        : undefined,
    },
    datePublished: input.datePublished,
    dateModified: input.dateModified || input.datePublished,
  });
}

export function buildProductSchema(input: ProductInput): Record<string, unknown> {
  const hasRating =
    typeof input.ratingValue === 'number' &&
    input.ratingValue > 0 &&
    typeof input.reviewCount === 'number' &&
    input.reviewCount > 0;

  return cleanObject({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: input.name,
    description: input.description,
    image: input.image ? [input.image] : undefined,
    sku: input.sku,
    brand: input.brandName
      ? {
          '@type': 'Brand',
          name: input.brandName,
        }
      : undefined,
    offers: {
      '@type': 'Offer',
      url: input.url,
      priceCurrency: input.priceCurrency || 'USD',
      price: String(input.price),
      availability: `https://schema.org/${input.availability || 'InStock'}`,
      itemCondition: 'https://schema.org/NewCondition',
    },
    aggregateRating: hasRating
      ? {
          '@type': 'AggregateRating',
          ratingValue: String(input.ratingValue),
          reviewCount: String(input.reviewCount),
        }
      : undefined,
  });
}

export function buildLocalBusinessSchema(input: LocalBusinessInput): Record<string, unknown> {
  const hasGeo = typeof input.latitude === 'number' && typeof input.longitude === 'number';
  return cleanObject({
    '@context': 'https://schema.org',
    '@type': input.businessType || 'LocalBusiness',
    name: input.name,
    description: input.description,
    url: input.url,
    telephone: input.telephone,
    priceRange: input.priceRange,
    image: input.image,
    address: {
      '@type': 'PostalAddress',
      streetAddress: input.streetAddress,
      addressLocality: input.addressLocality,
      addressRegion: input.addressRegion,
      postalCode: input.postalCode,
      addressCountry: input.addressCountry,
    },
    geo: hasGeo
      ? {
          '@type': 'GeoCoordinates',
          latitude: input.latitude,
          longitude: input.longitude,
        }
      : undefined,
    openingHoursSpecification: input.openingHours?.map((spec) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: spec.dayOfWeek,
      opens: spec.opens,
      closes: spec.closes,
    })),
    sameAs: input.sameAs,
  });
}

export function buildFaqPageSchema(input: FaqPageInput): Record<string, unknown> {
  return cleanObject({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url: input.url,
    mainEntity: input.items
      .filter((item) => item.question.trim() && item.answer.trim())
      .map((item) => ({
        '@type': 'Question',
        name: item.question.trim(),
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer.trim(),
        },
      })),
  });
}

export function generateSchema(type: SupportedSchemaType, payload: unknown, wrapInScriptTag = false): string {
  let schema: Record<string, unknown>;
  switch (type) {
    case 'Article':
      schema = buildArticleSchema(payload as ArticleInput);
      break;
    case 'Product':
      schema = buildProductSchema(payload as ProductInput);
      break;
    case 'LocalBusiness':
      schema = buildLocalBusinessSchema(payload as LocalBusinessInput);
      break;
    case 'FAQPage':
      schema = buildFaqPageSchema(payload as FaqPageInput);
      break;
    default:
      throw new Error(`Unsupported schema type: ${String(type)}`);
  }

  const formatted = JSON.stringify(schema, null, 2);
  if (wrapInScriptTag) {
    return `<script type="application/ld+json">\n${formatted}\n</script>`;
  }
  return formatted;
}

function getFlagValue(args: string[], flag: string): string | undefined {
  const index = args.indexOf(flag);
  if (index === -1 || index + 1 >= args.length) return undefined;
  return args[index + 1];
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log(`Usage:
  npx tsx scripts/generate-schema.ts --type <Article|Product|LocalBusiness|FAQPage> --input <payload.json> [--html] [--out <file>]
  npx tsx scripts/generate-schema.ts --type FAQPage --json '{"items":[{"question":"...","answer":"..."}]}' [--html]`);
    process.exit(0);
  }

  const type = getFlagValue(args, '--type') as SupportedSchemaType | undefined;
  if (!type || !['Article', 'Product', 'LocalBusiness', 'FAQPage'].includes(type)) {
    console.error('Error: --type must be one of Article, Product, LocalBusiness, FAQPage.');
    process.exit(1);
  }

  const inputFile = getFlagValue(args, '--input');
  const inlineJson = getFlagValue(args, '--json');
  const wrapHtml = args.includes('--html');
  const outFile = getFlagValue(args, '--out');

  let rawPayload = '';
  if (inlineJson) {
    rawPayload = inlineJson;
  } else if (inputFile) {
    const resolved = path.resolve(process.cwd(), inputFile);
    if (!fs.existsSync(resolved)) {
      console.error(`Error: Input file not found at ${resolved}`);
      process.exit(1);
    }
    rawPayload = fs.readFileSync(resolved, 'utf8');
  } else {
    console.error('Error: Provide --input <file.json> or --json <string>.');
    process.exit(1);
  }

  const payload = JSON.parse(rawPayload) as unknown;
  const output = generateSchema(type, payload, wrapHtml);

  if (outFile) {
    fs.writeFileSync(path.resolve(process.cwd(), outFile), output + '\n', 'utf8');
    console.log(`Wrote ${type} schema to ${outFile}`);
  } else {
    console.log(output);
  }
}

const isDirectExecution =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  path.resolve(process.argv[1]).endsWith('generate-schema.ts');

if (isDirectExecution) {
  runCli();
}
